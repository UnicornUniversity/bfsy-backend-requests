const terminal = job => ['completed', 'failed'].includes(job.state);
const cell = value => /[",\r\n]/.test(String(value)) ? `"${String(value).replaceAll('"', '""')}"` : String(value);

// Internal worker operations are not HTTP endpoint operations.
export class ExportWorkerAbl {
  constructor({ exports, requests }) { Object.assign(this, { exports, requests }); }
  markRunning(id) {
    const { exports } = this;
    const job = exports.get(id);
    if (job && !terminal(job)) exports.update(id, { state: 'running' });
  }
  complete(id) {
    const { exports, requests } = this;
    const job = exports.get(id);
    if (!job || terminal(job)) return;
    try {
      if (job.scenario === 'failed') throw new Error('Simulated generation failure');
      const rows = requests.listByOwner(job.ownerId).filter(row => job.status === 'all' || row.status === job.status);
      const csv = 'id,status,title\n' + rows.map(row => [row.id, row.status, row.title].map(cell).join(',') + '\n').join('');
      exports.update(id, { state: 'completed', csv });
    } catch {
      exports.update(id, { state: 'failed', errorCode: 'GENERATION_FAILED' });
    }
  }
}
