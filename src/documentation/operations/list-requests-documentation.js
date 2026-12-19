import { error, result, record, common, id, body } from '../request-documentation-shared.js';

export const listRequestsDocumentation = { operationId: 'listRequests', tags: ['Requests'], summary: 'List own requests', responses: { 200: result({ type: 'array', items: record }, 'Own requests'), ...common } };
