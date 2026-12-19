import { createRequestValidation } from '../api/validation/create-request-validation.js';
import { updateRequestValidation } from '../api/validation/update-request-validation.js';
import { getRequestValidation } from '../api/validation/get-request-validation.js';
export const error = code => ({ description: code, content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' }, example: { errorCode: code } } } });
export const result = (schema, description) => ({ description, content: { 'application/json': { schema } } });
export const record = { $ref: '#/components/schemas/Request' };
export const common = { 400: error('INVALID_INPUT'), 401: error('UNAUTHENTICATED'), 500: error('INTERNAL_ERROR') };
export const id = { name: 'id', in: 'path', required: true, schema: getRequestValidation.params.properties.id };
export const body = schema => ({ required: true, content: { 'application/json': { schema } } });
