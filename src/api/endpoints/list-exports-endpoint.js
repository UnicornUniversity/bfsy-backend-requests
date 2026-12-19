import { handler } from '../endpoint-handler.js';
import { validateRequest } from '../middleware/validation-middleware.js';
import { listExportsValidation } from '../validation/list-exports-validation.js';

export class ListExportsEndpoint {
  constructor(controller) { this.controller = controller; }

  register(router, authMiddleware) {
    router.get(
      '/exports',
      authMiddleware.requireAuthentication.bind(authMiddleware),
      validateRequest(listExportsValidation),
      handler(input => this.controller.listExports(input))
    );
  }
}
