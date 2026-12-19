import { error, result, record, common, id, body } from '../request-documentation-shared.js';
import { createRequestValidation } from '../../api/validation/create-request-validation.js';

export const createRequestDocumentation = { operationId: 'createRequest', tags: ['Requests'], summary: 'Create request (editor)', requestBody: body(createRequestValidation.body), responses: { 201: result(record, 'Created'), ...common, 403: error('FORBIDDEN'), 415: error('UNSUPPORTED_MEDIA_TYPE') } };
