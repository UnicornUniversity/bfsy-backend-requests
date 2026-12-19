export function createExportWorker({ jobStartMs = 300, jobDurationMs = 4500 } = {}) {
  const timers = new Set();
  let operations;
  const schedule = (callback, ms) => {
    const timer = setTimeout(() => { timers.delete(timer); callback(); }, ms);
    timers.add(timer);
  };
  return {
    connect(abl) { operations = abl; },
    enqueue(id) {
      schedule(() => operations.markRunning(id), jobStartMs);
      schedule(() => operations.complete(id), Math.max(jobStartMs + 1, jobDurationMs));
    },
    dispose() { for (const timer of timers) clearTimeout(timer); timers.clear(); }
  };
}
