import express from 'express';
import { handler } from '../endpoint-handler.js';
import { validateRequest, requireJson } from '../middleware/validation-middleware.js';
import { createExportValidation } from '../validation/create-export-validation.js';

export class CreateExportEndpoint {
  constructor(controller) { this.controller = controller; }

  register(router, authMiddleware) {
    router.post(
      '/exports',
      authMiddleware.requireAuthentication.bind(authMiddleware),
      authMiddleware.requireRoles('editor'),
      requireJson,
      express.json({ limit: '4kb', strict: false }),
      validateRequest(createExportValidation),
      handler(input => this.controller.createExport(input))
    );
  }
}
