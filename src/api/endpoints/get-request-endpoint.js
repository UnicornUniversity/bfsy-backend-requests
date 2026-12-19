import { handler } from '../endpoint-handler.js';
import { validateRequest } from '../middleware/validation-middleware.js';
import { getRequestValidation } from '../validation/get-request-validation.js';

export class GetRequestEndpoint {
  constructor(controller) { this.controller = controller; }
  register(router, auth) {
    router.get(
      '/requests/:id',
      auth.requireAuthentication.bind(auth),
      validateRequest(getRequestValidation),
      handler(input => this.controller.getRequest(input))
    );
  }
}
