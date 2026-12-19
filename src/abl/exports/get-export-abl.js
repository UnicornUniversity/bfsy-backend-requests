import { ApplicationError } from '../../shared/application-error.js';

export class GetExportAbl {
  constructor({ getOwnedExport, exports, wait, readDelayMs = 100, slowReadMs = 3500 }) {
    Object.assign(this, { getOwnedExport, exports, wait, readDelayMs, slowReadMs });
  }

  async getExport({ token, id }) {
    const { getOwnedExport, exports, wait, readDelayMs, slowReadMs } = this;
    const job = getOwnedExport(token, id);
    await wait(job.scenario === 'slow' ? slowReadMs : readDelayMs);
    // Recheck the session and ownership after a delayed response.
    const current = getOwnedExport(token, id);
    const reads = exports.incrementReads(id);
    if (current.scenario === 'network' && reads === 1) throw new ApplicationError('TEMPORARY_ERROR');
    return current;
  }
}
