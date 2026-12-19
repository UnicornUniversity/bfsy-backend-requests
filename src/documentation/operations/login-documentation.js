export const loginDocumentation = {
  "operationId": "login",
  "tags": [
    "Authentication"
  ],
  "summary": "Create a session",
  "security": [],
  "requestBody": {
    "required": true,
    "content": {
      "application/json": {
        "schema": {
          "$ref": "#/components/schemas/LoginBody"
        }
      }
    }
  },
  "responses": {
    "200": {
      "description": "Session created.",
      "content": {
        "application/json": {
          "schema": {
            "$ref": "#/components/schemas/Session"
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
      "description": "Valid credentials shape, but wrong username or password.",
      "content": {
        "application/json": {
          "schema": {
            "$ref": "#/components/schemas/Error"
          },
          "example": {
            "errorCode": "INVALID_CREDENTIALS"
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
