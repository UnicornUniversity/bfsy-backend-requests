import { ApplicationError } from '../shared/application-error.js';
const codes = { INVALID_INPUT: 400, INVALID_CREDENTIALS: 401, UNAUTHENTICATED: 401, FORBIDDEN: 403, NOT_FOUND: 404, NOT_READY: 409, TEMPORARY_ERROR: 500, UNSUPPORTED_MEDIA_TYPE: 415 };
export const json = (body, status = 200) => ({ status, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
export const failure = error => {
  const code = error instanceof ApplicationError && codes[error.code] ? error.code : 'INTERNAL_ERROR';
  return json({ errorCode: code, ...(code === 'INVALID_INPUT' && error.details ? { details: error.details } : {}) }, codes[code] ?? 500);
};
export const execute = async action => { try { return await action(); } catch (error) { return failure(error); } };
