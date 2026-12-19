import { exportStatusSchema, scenarioSchema } from './fields.js';

export const createExportValidation = {
  body: {
    type: 'object',
    additionalProperties: false,
    required: ['status'],
    properties: { status: exportStatusSchema }
  },
  scenario: scenarioSchema,
  query: { type: 'object', properties: {}, additionalProperties: false }
};
