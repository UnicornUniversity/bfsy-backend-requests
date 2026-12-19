import express from 'express';
import { handler } from '../endpoint-handler.js';
import { validateRequest, requireJson } from '../middleware/validation-middleware.js';
import { createRequestValidation } from '../validation/create-request-validation.js';

export class CreateRequestEndpoint {
  constructor(controller) { this.controller = controller; }
  register(router, auth) {
    router.post(
      '/requests',
      auth.requireAuthentication.bind(auth),
      auth.requireRoles('editor'),
      requireJson,
      express.json({ limit: '4kb', strict: false }),
      validateRequest(createRequestValidation),
      handler(input => this.controller.createRequest(input))
    );
  }
}
