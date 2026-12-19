import { createExportValidation } from '../../api/validation/create-export-validation.js';
import { validate } from '../../api/validation/validate.js';
import { randomUUID } from 'node:crypto';
import { ApplicationError } from '../../shared/application-error.js';

export class CreateExportAbl {
  constructor({ auth, exports, worker }) {
    Object.assign(this, { auth, exports, worker });
  }

  createExport({ token, status, scenario = 'success' }) {
    const { auth, exports, worker } = this;
    const user = auth.authenticate(token);
    if (user.role !== 'editor') throw new ApplicationError('FORBIDDEN');
    validate(createExportValidation.body, { status });
    validate(createExportValidation.scenario, scenario, 'scenario');
    const job = { id: randomUUID(), ownerId: user.id, status, scenario, state: 'queued', reads: 0 };
    exports.insert(job);
    worker.enqueue(job.id);
    return job;
  }
}
