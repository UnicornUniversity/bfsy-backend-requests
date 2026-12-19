import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from './server.js';

async function setup(t, options = {}) {
  const server = createServer({ jobStartMs: 10, jobDurationMs: 80, readDelayMs: 5, slowReadMs: 80, ...options });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => new Promise(resolve => server.close(resolve)));
  const base = `http://127.0.0.1:${server.address().port}`;
  const send = (path, token, options = {}) => fetch(base + path, { ...options, headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}), ...options.headers } });
  const login = async username => {
    const response = await send('/auth/login', null, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username, password: 'demo-pass' }) });
    assert.equal(response.status, 200); return response.json();
  };
  const create = (token, status = 'all', scenario = 'success', extra = {}) => send('/exports', token, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Demo-Scenario': scenario }, body: JSON.stringify({ status, ...extra }) });
  return { base, send, login, create };
}
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

test('login, current identity, logout and session expiry are enforced by the server', async t => {
  let now = 1000;
  const { send, login } = await setup(t, { now: () => now, sessionTtlMs: 1000 });
  assert.equal((await send('/auth/me')).status, 401);
  assert.equal((await send('/exports', 'forged')).status, 401);
  const bad = await send('/auth/login', null, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ username: 'alice', password: 'wrong' }) });
  assert.deepEqual(await bad.json(), { errorCode: 'INVALID_CREDENTIALS' });
  const session = await login('alice'); assert.equal(session.expiresAt, 2000);
  assert.deepEqual(await (await send('/auth/me', session.token)).json(), { id: 'alice', username: 'alice', name: 'Alice', role: 'editor' });
  assert.equal((await send('/auth/logout', session.token, { method: 'POST' })).status, 204);
  assert.equal((await send('/exports', session.token)).status, 401);
  const next = await login('alice'); now = 2000;
  assert.equal((await send('/exports', next.token)).status, 401);
});

test('history, detail and downloads are isolated by authenticated owner, including spoofed inputs', async t => {
  const { send, login, create } = await setup(t);
  const alice = await login('alice'), bob = await login('bob');
  assert.equal((await create(alice.token, 'all', 'success', { ownerId: 'bob', role: 'viewer' })).status, 400);
  const job = await (await create(alice.token)).json();
  assert.equal((await send(`/exports/${job.id}`, alice.token)).status, 200);
  for (const path of [`/exports/${job.id}`, `/exports/${job.id}/file`, '/exports/missing']) {
    const response = await send(path, bob.token); assert.equal(response.status, 404);
    assert.deepEqual(await response.json(), { errorCode: 'NOT_FOUND' });
  }
  assert.equal((await send('/exports?ownerId=alice', bob.token)).status, 400);
  const bobList = await (await send('/exports', bob.token)).json();
  assert.deepEqual(bobList.map(row => row.id), ['bob-sample']);
  const download = await send('/exports/alice-sample/file', alice.token);
  assert.equal(download.status, 200); const csv = await download.text();
  assert.match(csv, /a1,open/); assert.match(csv, /a2,closed/); assert.doesNotMatch(csv, /b1|v1/);
});

test('viewer role can read and download its exports but cannot create one directly', async t => {
  const { send, login, create } = await setup(t); const viewer = await login('viewer');
  assert.equal(viewer.user.role, 'viewer');
  const denied = await create(viewer.token, 'all', 'success', { role: 'editor' });
  assert.equal(denied.status, 403); assert.deepEqual(await denied.json(), { errorCode: 'FORBIDDEN' });
  assert.equal((await send('/exports/viewer-sample', viewer.token)).status, 200);
  assert.equal((await send('/exports/viewer-sample/file', viewer.token)).status, 200);
  assert.equal((await send('/exports/alice-sample', viewer.token)).status, 404);
});

test('jobs progress in the background without polling and produce filtered CSV', async t => {
  const { send, login, create } = await setup(t); const alice = await login('alice');
  const accepted = await create(alice.token, 'open'); assert.equal(accepted.status, 202);
  const job = await accepted.json(); assert.equal(job.state, 'queued');
  assert.equal((await send(`/exports/${job.id}/file`, alice.token)).status, 409);
  await delay(100);
  const list = await (await send('/exports', alice.token)).json();
  const completed = list.find(row => row.id === job.id); assert.equal(completed.state, 'completed');
  const response = await fetch(completed.downloadUrl, { headers: { Authorization: `Bearer ${alice.token}` } });
  const csv = await response.text();
  const ownRequests = await (await send('/requests', alice.token)).json();
  const exportedIds = csv.trim().split('\n').slice(1).map(line => line.split(',')[0]).sort();
  assert.deepEqual(exportedIds, ownRequests.filter(row => row.status === 'open').map(row => row.id).sort());
  assert.doesNotMatch(csv, /b1|v1/);
  assert.equal((await fetch(completed.downloadUrl)).status, 401);
});

test('input errors, failure, transient network error and delayed reads keep the documented contract', async t => {
  const { send, login, create } = await setup(t); const alice = await login('alice');
  assert.equal((await create(alice.token, 'invalid')).status, 400);
  assert.equal((await create(alice.token, 'all', 'unknown')).status, 400);
  assert.equal((await send('/exports', alice.token, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{' })).status, 400);
  assert.equal((await send('/auth/login', null, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: 'null' })).status, 400);
  const failed = await (await create(alice.token, 'closed', 'failed')).json();
  const network = await (await create(alice.token, 'all', 'network')).json();
  const transientResponse = await send(`/exports/${network.id}`, alice.token);
  assert.equal(transientResponse.status, 500);
  assert.deepEqual(await transientResponse.json(), { errorCode: 'TEMPORARY_ERROR' });
  const specification = await (await send('/openapi.json')).json();
  assert.equal(specification.paths['/exports/{id}'].get.responses['500'].content['application/json'].example.errorCode, 'TEMPORARY_ERROR');
  assert.equal((await send(`/exports/${network.id}`, alice.token)).status, 200);
  await delay(100);
  const final = await (await send(`/exports/${failed.id}`, alice.token)).json();
  assert.equal(final.state, 'failed'); assert.equal(final.errorCode, 'GENERATION_FAILED');
  const slow = await (await create(alice.token, 'all', 'slow')).json(); const started = Date.now();
  assert.equal((await send(`/exports/${slow.id}`, alice.token)).status, 200);
  assert.ok(Date.now() - started >= 70);
});

test('logout invalidates an in-flight read before it can disclose private data', async t => {
  const { send, login, create } = await setup(t); const alice = await login('alice');
  const job = await (await create(alice.token, 'all', 'slow')).json();
  const pending = send(`/exports/${job.id}`, alice.token);
  await delay(20);
  await send('/auth/logout', alice.token, { method: 'POST' });
  const response = await pending; assert.equal(response.status, 401);
  assert.deepEqual(await response.json(), { errorCode: 'UNAUTHENTICATED' });
});

test('CORS permits local frontend origins and Authorization without exposing remote origins', async t => {
  const { send } = await setup(t);
  const options = await send('/exports', null, { method: 'OPTIONS', headers: { Origin: 'http://localhost:5173', 'Access-Control-Request-Headers': 'authorization' } });
  assert.equal(options.status, 204); assert.equal(options.headers.get('access-control-allow-origin'), 'http://localhost:5173');
  assert.match(options.headers.get('access-control-allow-headers'), /Authorization/);
  const remote = await send('/health', null, { headers: { Origin: 'https://example.org' } });
  assert.equal(remote.headers.get('access-control-allow-origin'), null);
});

test('ABL enforces ownership and role even when invoked without an HTTP controller', async () => {
  const { LoginAbl } = await import('./src/abl/auth/login-abl.js');
  const { CreateExportAbl } = await import('./src/abl/exports/create-export-abl.js');
  const { GetExportAbl } = await import('./src/abl/exports/get-export-abl.js');
  const { DownloadExportAbl } = await import('./src/abl/exports/download-export-abl.js');
  const { ListExportsAbl } = await import('./src/abl/exports/list-exports-abl.js');
  const { SessionGuard } = await import('./src/abl/shared/session-guard.js');
  const { ExportAccess } = await import('./src/abl/shared/export-access.js');
  const { createUserDao } = await import('./src/dao/user-dao.js');
  const { createSessionDao } = await import('./src/dao/session-dao.js');
  const { createExportDao } = await import('./src/dao/export-dao.js');
  const users = createUserDao(), sessions = createSessionDao(), exports = createExportDao();
  const login = new LoginAbl({ users, sessions });
  const auth = new SessionGuard({ users, sessions });
  const access = new ExportAccess({ auth, exports });
  const getOwnedExport = (token, id) => access.getOwnedExport(token, id);
  const create = new CreateExportAbl({ auth, exports, worker: { enqueue() {} } });
  const download = new DownloadExportAbl({ getOwnedExport });
  const read = new GetExportAbl({ getOwnedExport, exports, wait: async () => {} });
  const list = new ListExportsAbl({ auth, exports });
  const bob = login.login({ username: 'bob', password: 'demo-pass' });
  const viewer = login.login({ username: 'viewer', password: 'demo-pass' });
  assert.throws(() => create.createExport({ token: viewer.token, status: 'all' }), { code: 'FORBIDDEN' });
  assert.throws(() => download.downloadExport({ token: bob.token, id: 'alice-sample' }), { code: 'NOT_FOUND' });
  await assert.rejects(read.getExport({ token: bob.token, id: 'alice-sample' }), { code: 'NOT_FOUND' });
  assert.throws(() => list.listExports({ token: 'forged' }), { code: 'UNAUTHENTICATED' });
});

test('DAO returns independent records so callers cannot mutate stored ownership or sessions', async () => {
  const { createExportDao } = await import('./src/dao/export-dao.js');
  const { createSessionDao } = await import('./src/dao/session-dao.js');
  const exports = createExportDao(), sessions = createSessionDao();
  const copy = exports.get('alice-sample'); copy.ownerId = 'bob';
  assert.equal(exports.get('alice-sample').ownerId, 'alice');
  const input = { userId: 'alice', expiresAt: 100 }; sessions.insert('token', input); input.userId = 'bob';
  const session = sessions.get('token'); session.userId = 'viewer';
  assert.equal(sessions.get('token').userId, 'alice');
});

test('all protected routes require a session before parsing bodies or invoking their controllers', async t => {
  const { send } = await setup(t);
  for (const [method, path] of [['GET', '/auth/me'], ['POST', '/auth/logout'], ['GET', '/exports'], ['POST', '/exports'], ['GET', '/exports/alice-sample'], ['GET', '/exports/alice-sample/file']]) {
    const response = await send(path, null, { method, ...(method === 'POST' ? { body: '{invalid-json' } : {}) });
    assert.equal(response.status, 401, `${method} ${path}`);
    assert.deepEqual(await response.json(), { errorCode: 'UNAUTHENTICATED' });
  }
  assert.equal((await send('/health')).status, 200);
});

test('route role middleware denies a viewer before parsing a create-export payload', async t => {
  const { send, login } = await setup(t); const viewer = await login('viewer');
  const response = await send('/exports', viewer.token, { method: 'POST', body: '{invalid-json' });
  assert.equal(response.status, 403);
  assert.deepEqual(await response.json(), { errorCode: 'FORBIDDEN' });
  assert.equal((await send('/auth/me', viewer.token)).status, 200);
});

test('Express JSON parsing returns stable errors for malformed and oversized authenticated payloads', async t => {
  const { send, login } = await setup(t);
  const invalidLogin = await send('/auth/login', null, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{invalid' });
  assert.equal(invalidLogin.status, 400);
  assert.deepEqual(await invalidLogin.json(), { errorCode: 'INVALID_INPUT' });
  const alice = await login('alice');
  const oversized = await send('/exports', alice.token, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: 'all', extra: 'x'.repeat(5000) }) });
  assert.equal(oversized.status, 400);
  assert.deepEqual(await oversized.json(), { errorCode: 'INVALID_INPUT' });
  assert.equal((await send('/auth/me', alice.token)).status, 200);
});

test('request schemas reject missing fields, wrong types, lengths, unknown properties and unsupported media', async t => {
  const { send, login, create } = await setup(t);
  for (const body of [null, [], {}, { username: 42, password: 'demo-pass' }, { username: ' alice ', password: 'demo-pass' }, { username: 'alice', password: '' }, { username: 'alice', password: 'x'.repeat(257) }, { username: 'alice', password: 'demo-pass', role: 'editor' }]) {
    const response = await send('/auth/login', null, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    assert.equal(response.status, 400); const error = await response.json();
    assert.equal(error.errorCode, 'INVALID_INPUT'); assert.ok(error.details.length);
    assert.doesNotMatch(JSON.stringify(error), /demo-pass|xxxx/);
  }
  const unsupported = await send('/auth/login', null, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: 'alice' });
  assert.equal(unsupported.status, 415);
  const empty = await send('/auth/login', null, { method: 'POST', headers: { 'Content-Type': 'application/json' } });
  assert.equal(empty.status, 400);
  const charset = await send('/auth/login', null, { method: 'POST', headers: { 'Content-Type': 'application/json; charset=iso-8859-1' }, body: '{}' });
  assert.equal(charset.status, 415);
  const alice = await login('alice');
  for (const status of [null, 1, [], 'OPEN', '']) assert.equal((await create(alice.token, status)).status, 400);
  assert.equal((await create(alice.token, 'all', 'unknown')).status, 400);
  assert.equal((await send('/exports/alice_sample', alice.token)).status, 400);
  assert.equal((await send('/exports/' + 'a'.repeat(65), alice.token)).status, 400);
  assert.equal((await send('/exports/alice-sample?extra=1', alice.token)).status, 400);
  const bodyLogout = await send('/auth/logout', alice.token, { method: 'POST', body: '{}' });
  assert.equal(bodyLogout.status, 400); assert.equal((await send('/auth/me', alice.token)).status, 200);
});

test('Swagger is public and its request and response schemas match the running API', async t => {
  const { send, login } = await setup(t);
  const specResponse = await send('/openapi.json'); assert.equal(specResponse.status, 200);
  const spec = await specResponse.json(); assert.equal(spec.openapi, '3.1.0');
  const operations = Object.values(spec.paths).flatMap(path => Object.values(path));
  assert.equal(operations.length, 13); assert.equal(new Set(operations.map(op => op.operationId)).size, 13);
  assert.equal(spec.components.securitySchemes.bearerAuth.scheme, 'bearer');
  assert.deepEqual(spec.paths['/auth/login'].post.security, []);
  assert.ok(spec.paths['/exports'].post.responses['403']);
  const { loginValidation } = await import('./src/api/validation/login-validation.js');
  assert.deepEqual(spec.components.schemas.LoginBody, loginValidation.body);
  const { default: Ajv } = await import('ajv');
  const validator = new Ajv({ strict: false }).compile({ $ref: '#/components/schemas/Session', components: spec.components });
  assert.equal(validator(await login('alice')), true, JSON.stringify(validator.errors));
  const ui = await send('/api-docs/'); assert.equal(ui.status, 200);
  assert.match(await ui.text(), /swagger-ui/);
  const bundle = await send('/api-docs/swagger-ui-bundle.js');
  assert.equal(bundle.status, 200);
  await bundle.arrayBuffer();
});

test('complete request CRUD updates and deletes the actual record without exposing it to another owner', async t => {
  const { send, login } = await setup(t); const alice = await login('alice'), bob = await login('bob'), viewer = await login('viewer');
  const mutation = (path, method, token, body) => send(path, token, { method, ...(body ? { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {}) });
  const created = await mutation('/requests', 'POST', alice.token, { title: 'New task' });
  assert.equal(created.status, 201); const row = await created.json(); assert.equal(row.status, 'open');
  const detail = '/requests/' + row.id;
  assert.equal((await send(detail, bob.token)).status, 404);
  assert.equal((await mutation(detail, 'PATCH', bob.token, { title: 'Stolen' })).status, 404);
  assert.equal((await mutation(detail, 'DELETE', bob.token)).status, 404);
  assert.equal((await mutation('/requests', 'POST', viewer.token, { title: 'Forbidden' })).status, 403);
  assert.equal((await mutation('/requests/v1', 'PATCH', viewer.token, { status: 'open' })).status, 403);
  assert.equal((await mutation('/requests/v1', 'DELETE', viewer.token)).status, 403);
  const updated = await mutation(detail, 'PATCH', alice.token, { description: 'Details', status: 'closed' });
  assert.equal(updated.status, 200); assert.equal((await updated.json()).title, 'New task');
  const list = await (await send('/requests', alice.token)).json(); assert.equal(list.find(item => item.id === row.id).description, 'Details');
  assert.equal((await mutation(detail, 'DELETE', alice.token)).status, 204);
  assert.equal((await send(detail, alice.token)).status, 404);
});

test('CRUD rejects invalid and empty updates without modifying existing data', async t => {
  const { send, login } = await setup(t); const alice = await login('alice');
  const patch = body => send('/requests/a1', alice.token, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  for (const body of [{}, { title: '   ' }, { title: 'x'.repeat(121) }, { description: 10 }, { status: 'unknown' }, { ownerId: 'bob' }]) assert.equal((await patch(body)).status, 400);
  assert.equal((await (await send('/requests/a1', alice.token)).json()).title, 'Prepare report');
});

test('file DAO persists CRUD and reloads data from an isolated directory', async t => {
  const { mkdtempSync, rmSync } = await import('node:fs'); const { tmpdir } = await import('node:os'); const { join } = await import('node:path');
  const { RequestDao } = await import('./src/dao/request-dao.js');
  const directory = mkdtempSync(join(tmpdir(), 'bfsy-crud-')); t.after(() => rmSync(directory, { recursive: true, force: true }));
  const storagePath = join(directory, 'requests.json'); const first = new RequestDao({ storagePath });
  first.insert({ id: 'new', ownerId: 'alice', title: 'Saved', description: '', status: 'open' }); first.update('new', { status: 'closed' });
  const second = new RequestDao({ storagePath }); assert.equal(second.get('new').status, 'closed'); second.remove('new');
  assert.equal(new RequestDao({ storagePath }).get('new'), undefined);
});

test('request ABL enforces editor and ownership independently of HTTP', async () => {
  const { CreateRequestAbl } = await import('./src/abl/requests/create-request-abl.js');
  const { UpdateRequestAbl } = await import('./src/abl/requests/update-request-abl.js');
  const { RequestAccess } = await import('./src/abl/shared/request-access.js');
  const { RequestDao } = await import('./src/dao/request-dao.js');
  const requests = new RequestDao(); const auth = { authenticate: token => ({ id: token, role: token === 'viewer' ? 'viewer' : 'editor' }) }; const access = new RequestAccess(auth, requests);
  const create = new CreateRequestAbl(auth, requests, access), update = new UpdateRequestAbl(auth, requests, access);
  assert.throws(() => create.createRequest({ token: 'viewer', body: { title: 'Denied' } }), { code: 'FORBIDDEN' });
  assert.throws(() => update.updateRequest({ token: 'bob', id: 'a1', body: { title: 'Denied' } }), { code: 'NOT_FOUND' });
  const row = create.createRequest({ token: 'alice', body: { title: 'Allowed' } });
  assert.equal(update.updateRequest({ token: 'alice', id: row.id, body: { status: 'closed' } }).status, 'closed');
});

test('file write failure does not pretend a CRUD mutation was committed', async t => {
  const { mkdtempSync, writeFileSync, rmSync } = await import('node:fs'); const { tmpdir } = await import('node:os'); const { join } = await import('node:path');
  const { RequestDao } = await import('./src/dao/request-dao.js');
  const directory = mkdtempSync(join(tmpdir(), 'bfsy-write-failure-')); t.after(() => rmSync(directory, { recursive: true, force: true }));
  const blocked = join(directory, 'blocked'); writeFileSync(blocked, 'not a directory');
  const dao = new RequestDao({ storagePath: join(blocked, 'requests.json') });
  assert.throws(() => dao.insert({ id: 'not-saved', ownerId: 'alice', title: 'New', description: '', status: 'open' }));
  assert.equal(dao.get('not-saved'), undefined);
  assert.throws(() => dao.update('a1', { title: 'Not saved' })); assert.equal(dao.get('a1').title, 'Prepare report');
  assert.throws(() => dao.remove('a1')); assert.ok(dao.get('a1'));
});
