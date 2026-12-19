import { error, result, record, common, id, body } from '../request-documentation-shared.js';
import { updateRequestValidation } from '../../api/validation/update-request-validation.js';

export const updateRequestDocumentation = { operationId: 'updateRequest', tags: ['Requests'], summary: 'Update own request (editor)', parameters: [id], requestBody: body(updateRequestValidation.body), responses: { 200: result(record, 'Updated'), ...common, 403: error('FORBIDDEN'), 404: error('NOT_FOUND'), 415: error('UNSUPPORTED_MEDIA_TYPE') } };
