export const responseSchemas = {
  "User": {
    "type": "object",
    "required": [
      "id",
      "username",
      "name",
      "role"
    ],
    "additionalProperties": false,
    "properties": {
      "id": {
        "type": "string"
      },
      "username": {
        "type": "string"
      },
      "name": {
        "type": "string"
      },
      "role": {
        "type": "string",
        "enum": [
          "editor",
          "viewer"
        ]
      }
    }
  },
  "Session": {
    "type": "object",
    "required": [
      "token",
      "expiresAt",
      "user"
    ],
    "additionalProperties": false,
    "properties": {
      "token": {
        "type": "string",
        "pattern": "^[a-f0-9]{64}$"
      },
      "expiresAt": {
        "type": "integer",
        "description": "Expiry timestamp in Unix milliseconds."
      },
      "user": {
        "$ref": "#/components/schemas/User"
      }
    }
  },
  "Export": {
    "type": "object",
    "required": [
      "id",
      "state",
      "status"
    ],
    "additionalProperties": false,
    "properties": {
      "id": {
        "type": "string",
        "minLength": 1,
        "maxLength": 64,
        "pattern": "^[A-Za-z0-9][A-Za-z0-9-]*$"
      },
      "state": {
        "type": "string",
        "enum": [
          "queued",
          "running",
          "completed",
          "failed"
        ]
      },
      "status": {
        "type": "string",
        "enum": [
          "all",
          "open",
          "closed"
        ]
      },
      "downloadUrl": {
        "type": "string",
        "description": "Present only for completed; download requires a bearer header, not a plain link."
      },
      "errorCode": {
        "type": "string",
        "enum": [
          "GENERATION_FAILED"
        ],
        "description": "Present only for failed."
      }
    }
  },
  "Error": {
    "type": "object",
    "required": [
      "errorCode"
    ],
    "additionalProperties": false,
    "properties": {
      "errorCode": {
        "type": "string",
        "enum": [
          "INVALID_INPUT",
          "INVALID_CREDENTIALS",
          "UNAUTHENTICATED",
          "FORBIDDEN",
          "NOT_FOUND",
          "NOT_READY",
          "TEMPORARY_ERROR",
          "INTERNAL_ERROR",
          "UNSUPPORTED_MEDIA_TYPE"
        ]
      },
      "details": {
        "type": "array",
        "items": {
          "type": "object",
          "required": [
            "path",
            "code",
            "message"
          ],
          "additionalProperties": false,
          "properties": {
            "path": {
              "type": "string"
            },
            "code": {
              "type": "string"
            },
            "message": {
              "type": "string"
            }
          }
        }
      }
    }
  }
};
