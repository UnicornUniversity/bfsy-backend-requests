import { downloadExportValidation } from '../../api/validation/download-export-validation.js';

export const downloadExportDocumentation = {
  "operationId": "downloadExport",
  "tags": [
    "Exports"
  ],
  "summary": "Download an own completed export",
  "description": "Fetch with bearer Authorization, check response.ok and download the Blob. A plain anchor does not attach the token.",
  "parameters": [
    {
      "name": "id",
      "in": "path",
      "required": true,
      "schema": downloadExportValidation.params.properties.id,
      "example": "alice-sample"
    }
  ],
  "responses": {
    "200": {
      "description": "Filtered CSV for the current owner.",
      "headers": {
        "Content-Disposition": {
          "schema": {
            "type": "string"
          },
          "example": "attachment; filename=\"export.csv\""
        }
      },
      "content": {
        "text/csv": {
          "schema": {
            "type": "string"
          },
          "example": "id,status,title\na1,open,Prepare report\n"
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
    "409": {
      "description": "An own export is not completed yet.",
      "content": {
        "application/json": {
          "schema": {
            "$ref": "#/components/schemas/Error"
          },
          "example": {
            "errorCode": "NOT_READY"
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
