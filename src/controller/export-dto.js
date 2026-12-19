export function exportDto(job, baseUrl) {
  const value = { id: job.id, state: job.state, status: job.status };
  if (job.state === 'completed') value.downloadUrl = `${baseUrl}/exports/${job.id}/file`;
  if (job.state === 'failed') value.errorCode = 'GENERATION_FAILED';
  return value;
}
