import { createRequestValidation } from '../api/validation/create-request-validation.js';
import { getRequestValidation } from '../api/validation/get-request-validation.js';
export const requestSchema = { type: 'object', required: ['id', 'title', 'description', 'status'], additionalProperties: false, properties: { id: getRequestValidation.params.properties.id, ...createRequestValidation.body.properties } };
