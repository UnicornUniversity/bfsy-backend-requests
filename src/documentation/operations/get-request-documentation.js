import { error, result, record, common, id, body } from '../request-documentation-shared.js';

export const getRequestDocumentation = { operationId: 'getRequest', tags: ['Requests'], summary: 'Read an own request', parameters: [id], responses: { 200: result(record, 'Request'), ...common, 404: error('NOT_FOUND') } };
