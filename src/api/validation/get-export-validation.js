import { exportIdSchema } from './fields.js';

export const getExportValidation = {
  params: { type: 'object', additionalProperties: false, required: ['id'], properties: { id: exportIdSchema } },
  query: { type: 'object', properties: {}, additionalProperties: false }
};
