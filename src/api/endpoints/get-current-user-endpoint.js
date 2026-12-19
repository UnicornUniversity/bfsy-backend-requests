import { handler } from '../endpoint-handler.js';
import { validateRequest } from '../middleware/validation-middleware.js';
import { getCurrentUserValidation } from '../validation/get-current-user-validation.js';

export class GetCurrentUserEndpoint {
  constructor(controller) { this.controller = controller; }

  register(router, authMiddleware) {
    router.get(
      '/auth/me',
      authMiddleware.requireAuthentication.bind(authMiddleware),
      validateRequest(getCurrentUserValidation),
      handler(input => this.controller.getCurrentUser(input))
    );
  }
}
