import { ApplicationError } from '../../shared/application-error.js';

export class DownloadExportAbl {
  constructor({ getOwnedExport }) {
    Object.assign(this, { getOwnedExport });
  }

  downloadExport({ token, id }) {
    const { getOwnedExport } = this;
    const job = getOwnedExport(token, id);
    if (job.state !== 'completed') throw new ApplicationError('NOT_READY');
    return job.csv;
  }
}
