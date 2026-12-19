import { handler } from '../endpoint-handler.js';
import { validateRequest } from '../middleware/validation-middleware.js';
import { listRequestsValidation } from '../validation/list-requests-validation.js';

export class ListRequestsEndpoint {
  constructor(controller) { this.controller = controller; }
  register(router, auth) {
    router.get(
      '/requests',
      auth.requireAuthentication.bind(auth),
      validateRequest(listRequestsValidation),
      handler(input => this.controller.listRequests(input))
    );
  }
}
