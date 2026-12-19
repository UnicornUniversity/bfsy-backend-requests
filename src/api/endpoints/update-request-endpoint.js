import express from 'express';
import { handler } from '../endpoint-handler.js';
import { validateRequest, requireJson } from '../middleware/validation-middleware.js';
import { updateRequestValidation } from '../validation/update-request-validation.js';

export class UpdateRequestEndpoint {
  constructor(controller) { this.controller = controller; }
  register(router, auth) {
    router.patch(
      '/requests/:id',
      auth.requireAuthentication.bind(auth),
      auth.requireRoles('editor'),
      requireJson,
      express.json({ limit: '4kb', strict: false }),
      validateRequest(updateRequestValidation),
      handler(input => this.controller.updateRequest(input))
    );
  }
}
