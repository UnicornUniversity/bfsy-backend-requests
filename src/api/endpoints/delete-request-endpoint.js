import { handler } from '../endpoint-handler.js';
import { validateRequest } from '../middleware/validation-middleware.js';
import { deleteRequestValidation } from '../validation/delete-request-validation.js';

export class DeleteRequestEndpoint {
  constructor(controller) { this.controller = controller; }
  register(router, auth) {
    router.delete(
      '/requests/:id',
      auth.requireAuthentication.bind(auth),
      auth.requireRoles('editor'),
      validateRequest(deleteRequestValidation),
      handler(input => this.controller.deleteRequest(input))
    );
  }
}
