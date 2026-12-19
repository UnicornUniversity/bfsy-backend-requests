import http from 'node:http';
import { pathToFileURL } from 'node:url';
import { compose } from './src/composition.js';

export function createServer(options = {}) {
  const application = compose(options);
  const server = http.createServer(application.api);
  server.once('close', application.dispose);
  return server;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = Number(process.env.PORT ?? 3003);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('PORT must be an integer from 1 to 65535.');
  const server = createServer({ persistRequests: true });
  server.on('error', error => { console.error(`Could not start the backend: ${error.message}`); process.exitCode = 1; });
  server.listen(port, '127.0.0.1', () => {
    const baseUrl = `http://127.0.0.1:${port}`;
    console.log(`BFSY Request manager backend: ${baseUrl}`);
    console.log(`Swagger UI: ${baseUrl}/api-docs/`);
    console.log(`OpenAPI JSON: ${baseUrl}/openapi.json`);
    console.log('Stop with Ctrl+C.');
  });
}
