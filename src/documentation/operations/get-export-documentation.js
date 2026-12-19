import { getExportValidation } from '../../api/validation/get-export-validation.js';

export const getExportDocumentation = {
  "operationId": "getExport",
  "tags": [
    "Exports"
  ],
  "summary": "Read the state of an own export",
  "parameters": [
    {
      "name": "id",
      "in": "path",
      "required": true,
      "schema": getExportValidation.params.properties.id,
      "example": "alice-sample"
    }
  ],
  "responses": {
    "200": {
      "description": "Current export state.",
      "content": {
        "application/json": {
          "schema": {
            "$ref": "#/components/schemas/Export"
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
    "404": {
      "description": "Foreign and nonexistent exports have the same response.",
      "content": {
        "application/json": {
          "schema": {
            "$ref": "#/components/schemas/Error"
          },
          "example": {
            "errorCode": "NOT_FOUND"
          }
        }
      }
    },
    "500": {
      "description": "First read for network scenario, or an unexpected error.",
      "content": {
        "application/json": {
          "schema": {
            "$ref": "#/components/schemas/Error"
          },
          "example": {
            "errorCode": "TEMPORARY_ERROR"
          }
        }
      }
    }
  }
};
