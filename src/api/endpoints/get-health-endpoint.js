import { handler } from '../endpoint-handler.js';
import { validateRequest } from '../middleware/validation-middleware.js';
import { getHealthValidation } from '../validation/get-health-validation.js';

export class GetHealthEndpoint {
  constructor(controller) { this.controller = controller; }

  register(router) {
    router.get(
      '/health',
      validateRequest(getHealthValidation),
      handler(input => this.controller.getHealth(input))
    );
  }
}
