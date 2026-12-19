import { loadData } from './data-loader.js';
export function createExportDao() {
  const jobs = new Map(loadData('jobs').map(job => [job.id, job]));
  return {
    insert(job) { jobs.set(job.id, structuredClone(job)); },
    get(id) { return structuredClone(jobs.get(id)); },
    listByOwner(ownerId) { return [...jobs.values()].filter(job => job.ownerId === ownerId).reverse().map(job => structuredClone(job)); },
    update(id, changes) { const job = jobs.get(id); if (job) Object.assign(job, structuredClone(changes)); },
    incrementReads(id) { const job = jobs.get(id); job.reads++; return job.reads; }
  };
}
