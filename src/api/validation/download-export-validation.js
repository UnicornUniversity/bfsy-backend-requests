import { exportIdSchema } from './fields.js';

export const downloadExportValidation = {
  params: { type: 'object', additionalProperties: false, required: ['id'], properties: { id: exportIdSchema } },
  query: { type: 'object', properties: {}, additionalProperties: false }
};
