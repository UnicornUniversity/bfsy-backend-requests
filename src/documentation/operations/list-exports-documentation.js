export const listExportsDocumentation = {
  "operationId": "listExports",
  "tags": [
    "Exports"
  ],
  "summary": "List only the current user exports",
  "responses": {
    "200": {
      "description": "Newest first; includes the user initial sample export.",
      "content": {
        "application/json": {
          "schema": {
            "type": "array",
            "items": {
              "$ref": "#/components/schemas/Export"
            }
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
