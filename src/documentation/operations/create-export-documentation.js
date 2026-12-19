import { createExportValidation } from '../../api/validation/create-export-validation.js';

export const createExportDocumentation = {
  "operationId": "createExport",
  "tags": [
    "Exports"
  ],
  "summary": "Create an export (editor only)",
  "description": "Viewer requests are rejected before body parsing. Identity and role come from the session. No ownerId or role fields are accepted.",
  "requestBody": {
    "required": true,
    "content": {
      "application/json": {
        "schema": {
          "$ref": "#/components/schemas/CreateExportBody"
        }
      }
    }
  },
  "parameters": [
    {
      "name": "X-Demo-Scenario",
      "in": "header",
      "required": false,
      "schema": { ...createExportValidation.scenario, default: 'success' },
      "description": "success: completes after ~4.5s; failed: generation failure; network: first detail read is HTTP 500; slow: detail responses take ~3.5s."
    }
  ],
  "responses": {
    "202": {
      "description": "Queued for background processing.",
      "content": {
        "application/json": {
          "schema": {
            "$ref": "#/components/schemas/Export"
          },
          "example": {
            "id": "123e4567-e89b-42d3-a456-426614174000",
            "state": "queued",
            "status": "open"
          }
        }
      }
    },
    "400": {
      "description": "Invalid body, path, query or scenario header; schema failures may include details. Unknown fields and query parameters are rejected.",
      "content": {
        "application/json": {
          "schema": {
            "$ref": "#/components/schemas/Error"
          },
          "example": {
            "errorCode": "INVALID_INPUT"
          }
        }
      }
    },
    "401": {
      "description": "Missing, invalid, expired or revoked session.",
      "content": {
        "application/json": {
          "schema": {
            "$ref": "#/components/schemas/Error"
          },
          "example": {
            "errorCode": "UNAUTHENTICATED"
          }
        }
      }
    },
    "403": {
      "description": "Viewer cannot create exports.",
      "content": {
        "application/json": {
          "schema": {
            "$ref": "#/components/schemas/Error"
          },
          "example": {
            "errorCode": "FORBIDDEN"
          }
        }
      }
    },
    "415": {
      "description": "The request body must have Content-Type: application/json.",
      "content": {
        "application/json": {
          "schema": {
            "$ref": "#/components/schemas/Error"
          },
          "example": {
            "errorCode": "UNSUPPORTED_MEDIA_TYPE"
          }
        }
      }
    },
    "500": {
      "description": "Unexpected backend error without internal details.",
      "content": {
        "application/json": {
          "schema": {
            "$ref": "#/components/schemas/Error"
          },
          "example": {
            "errorCode": "INTERNAL_ERROR"
          }
        }
      }
    }
  }
};
