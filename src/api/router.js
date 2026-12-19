import express from 'express';
import swaggerUi from 'swagger-ui-express';
import { openapi } from '../documentation/openapi.js';
import { ApplicationError } from '../shared/application-error.js';
import { failure } from '../controller/response.js';
import { createRoutes } from './routes.js';

export function createApi(dependencies) {
  const app = express();
  app.disable('x-powered-by');
  app.use((req, res, next) => {
    const origin = req.get('Origin');
    if (origin) {
      try {
        const parsed = new URL(origin);
        if (['http:', 'https:'].includes(parsed.protocol) && ['localhost', '127.0.0.1', '[::1]'].includes(parsed.hostname)) {
          res.set('Access-Control-Allow-Origin', origin);
          res.vary('Origin');
        }
      } catch {}
    }
    res.set('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS');
    res.set('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Demo-Scenario');
    res.set('Cache-Control', 'no-store');
    if (req.method === 'OPTIONS') { res.sendStatus(204); return; }
    next();
  });
  app.get('/openapi.json', (req, res) => res.json(openapi));
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(openapi, { customSiteTitle: 'BFSY API documentation', swaggerOptions: { validatorUrl: null, persistAuthorization: false } }));
  app.use(createRoutes(dependencies));
  // Express error middleware handles parsing and authentication failures consistently.
  app.use((error, req, res, next) => {
    if (res.headersSent) { next(error); return; }
    let mapped = error;
    if (['entity.parse.failed', 'entity.too.large', 'request.size.invalid'].includes(error.type) || error instanceof URIError) mapped = new ApplicationError('INVALID_INPUT');
    if (['charset.unsupported', 'encoding.unsupported'].includes(error.type)) mapped = new ApplicationError('UNSUPPORTED_MEDIA_TYPE');
    const response = failure(mapped);
    res.status(response.status).set(response.headers).send(response.body);
  });
  return app;
}
