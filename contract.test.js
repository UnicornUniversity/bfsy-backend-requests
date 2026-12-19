import { test } from 'node:test';
import assert from 'node:assert/strict';
import { openapi } from './src/documentation/openapi.js';
import { loginValidation } from './src/api/validation/login-validation.js';
import { createExportValidation } from './src/api/validation/create-export-validation.js';
test('OpenAPI shares validation schemas and documents common errors', () => {
  assert.deepEqual(openapi.components.schemas.LoginBody, loginValidation.body);
  assert.deepEqual(openapi.components.schemas.CreateExportBody, createExportValidation.body);
  for (const [path, methods] of Object.entries(openapi.paths)) for (const op of Object.values(methods)) {
    assert.ok(op.responses['400'], path); assert.ok(op.responses['500'], path);
    if (op.requestBody) assert.ok(op.responses['415'], path);
  }
});
