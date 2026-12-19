import { error, result, record, common, id, body } from '../request-documentation-shared.js';

export const deleteRequestDocumentation = { operationId: 'deleteRequest', tags: ['Requests'], summary: 'Delete own request (editor)', parameters: [id], responses: { 204: { description: 'Deleted; no body' }, ...common, 403: error('FORBIDDEN'), 404: error('NOT_FOUND') } };
