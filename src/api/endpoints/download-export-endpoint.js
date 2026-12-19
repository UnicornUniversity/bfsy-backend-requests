import { handler } from '../endpoint-handler.js';
import { validateRequest } from '../middleware/validation-middleware.js';
import { downloadExportValidation } from '../validation/download-export-validation.js';

export class DownloadExportEndpoint {
  constructor(controller) { this.controller = controller; }

  register(router, authMiddleware) {
    router.get(
      '/exports/:id/file',
      authMiddleware.requireAuthentication.bind(authMiddleware),
      validateRequest(downloadExportValidation),
      handler(input => this.controller.downloadExport(input))
    );
  }
}
