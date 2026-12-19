import { handler } from '../endpoint-handler.js';
import { validateRequest } from '../middleware/validation-middleware.js';
import { getExportValidation } from '../validation/get-export-validation.js';

export class GetExportEndpoint {
  constructor(controller) { this.controller = controller; }

  register(router, authMiddleware) {
    router.get(
      '/exports/:id',
      authMiddleware.requireAuthentication.bind(authMiddleware),
      validateRequest(getExportValidation),
      handler(input => this.controller.getExport(input))
    );
  }
}
