import { requestSchema } from './request-schema.js';
import { listRequestsDocumentation } from './operations/list-requests-documentation.js';
import { getRequestDocumentation } from './operations/get-request-documentation.js';
import { createRequestDocumentation } from './operations/create-request-documentation.js';
import { updateRequestDocumentation } from './operations/update-request-documentation.js';
import { deleteRequestDocumentation } from './operations/delete-request-documentation.js';
import { loginValidation } from '../api/validation/login-validation.js';
import { createExportValidation } from '../api/validation/create-export-validation.js';
import { getExportValidation } from '../api/validation/get-export-validation.js';
import { responseSchemas } from './response-schemas.js';
import { getHealthDocumentation } from './operations/get-health-documentation.js';
import { loginDocumentation } from './operations/login-documentation.js';
import { getCurrentUserDocumentation } from './operations/get-current-user-documentation.js';
import { logoutDocumentation } from './operations/logout-documentation.js';
import { listExportsDocumentation } from './operations/list-exports-documentation.js';
import { createExportDocumentation } from './operations/create-export-documentation.js';
import { getExportDocumentation } from './operations/get-export-documentation.js';
import { downloadExportDocumentation } from './operations/download-export-documentation.js';

export const openapi = {
  "openapi": "3.1.0",
  "info": {
    "title": "BFSY Workshop Request Manager API",
    "version": "1.0.0",
    "description": "Bundled local Express backend. Accounts alice/bob have editor role; viewer has viewer role. All use the public classroom password demo-pass. Login returns an opaque bearer token valid for 15 minutes. Use Authorize with the token alone. Owners can only access their own exports. New exports run independently of polling; in-memory state resets on restart. No query parameters are supported."
  },
  "servers": [
    {
      "url": "/",
      "description": "This local backend instance"
    }
  ],
  "security": [
    {
      "bearerAuth": []
    }
  ],
  "tags": [
    {
      "name": "Authentication"
    },
    {
      "name": "Exports"
    },
    {
      "name": "System"
    }
  ],
  components: {
    securitySchemes: {"bearerAuth": {"type": "http", "scheme": "bearer", "bearerFormat": "Opaque session token", "description": "Login token, not a JWT. Do not include Bearer in the Authorize field."}},
    schemas: { Request: requestSchema, ...responseSchemas, LoginBody: loginValidation.body, CreateExportBody: createExportValidation.body, ExportParams: getExportValidation.params, Scenario: createExportValidation.scenario }
  },
  paths: {
    '/requests': { get: listRequestsDocumentation, post: createRequestDocumentation },
    '/requests/{id}': { get: getRequestDocumentation, patch: updateRequestDocumentation, delete: deleteRequestDocumentation },
    '/health': { get: getHealthDocumentation },
    '/auth/login': { post: loginDocumentation },
    '/auth/me': { get: getCurrentUserDocumentation },
    '/auth/logout': { post: logoutDocumentation },
    '/exports': { get: listExportsDocumentation, post: createExportDocumentation },
    '/exports/{id}': { get: getExportDocumentation },
    '/exports/{id}/file': { get: downloadExportDocumentation },
  }
};
