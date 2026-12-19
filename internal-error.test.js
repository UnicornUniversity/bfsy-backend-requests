import { test } from 'node:test';
import assert from 'node:assert/strict';
import Ajv from 'ajv';
import { createServer } from './server.js';
import { GetHealthAbl } from './src/abl/get-health-abl.js';
import { SessionGuard } from './src/abl/shared/session-guard.js';

test('unexpected controller and authentication errors match the documented 500 response', async () => {
  const originalHealth = GetHealthAbl.prototype.getHealth;
  const originalAuth = SessionGuard.prototype.authenticate;
  const failure = () => { throw Object.assign(new Error('simulated private storage failure'), { code: 'EIO' }); };
  GetHealthAbl.prototype.getHealth = failure;
  SessionGuard.prototype.authenticate = failure;
  const server = createServer();
  try {
    await new Promise((resolve, reject) => server.listen(0, '127.0.0.1', resolve).once('error', reject));
    const base = `http://127.0.0.1:${server.address().port}`;
    const spec = await (await fetch(base + '/openapi.json')).json();
    for (const path of ['/health', '/auth/me']) {
      const response = await fetch(base + path, { headers: { Authorization: `Bearer ${'a'.repeat(64)}` } });
      const body = await response.json();
      assert.equal(response.status, 500);
      assert.deepEqual(body, { errorCode: 'INTERNAL_ERROR' });
      let schema = spec.paths[path].get.responses['500'].content['application/json'].schema;
      if (schema.$ref) schema = spec.components.schemas[schema.$ref.split('/').at(-1)];
      assert.ok(new Ajv({ strict: false }).validate(schema, body), `500 schema for ${path}`);
    }
  } finally {
    GetHealthAbl.prototype.getHealth = originalHealth;
    SessionGuard.prototype.authenticate = originalAuth;
    if (server.listening) await new Promise(resolve => server.close(resolve));
  }
});
