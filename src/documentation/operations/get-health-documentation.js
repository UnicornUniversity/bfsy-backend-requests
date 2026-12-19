export const getHealthDocumentation = {
  "operationId": "getHealth",
  "tags": [
    "System"
  ],
  "summary": "Check backend availability",
  "security": [],
  "responses": {
    "500": { "description": "Unexpected backend error.", "content": { "application/json": { "schema": { "$ref": "#/components/schemas/Error" }, "example": { "errorCode": "INTERNAL_ERROR" } } } },
    "200": {
      "description": "Backend is running.",
      "content": {
        "application/json": {
          "schema": {
            "type": "object",
            "required": [
              "ok"
            ],
            "properties": {
              "ok": {
                "type": "boolean",
                "const": true
              }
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
    }
  }
};
