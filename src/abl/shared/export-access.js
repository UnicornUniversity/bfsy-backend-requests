import { exportIdSchema } from '../../api/validation/fields.js';
import { validate } from '../../api/validation/validate.js';
import { ApplicationError } from '../../shared/application-error.js';
export class ExportAccess {
  constructor({ auth, exports }) {
    Object.assign(this, { auth, exports });
  }

  getOwnedExport(token, id) {
    const { auth, exports } = this;
    const user = auth.authenticate(token);
    validate(exportIdSchema, id, 'params.id');
    const job = exports.get(id);
    if (!job || job.ownerId !== user.id) throw new ApplicationError('NOT_FOUND');
    return job;
  }
}
