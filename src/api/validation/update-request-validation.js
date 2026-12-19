export const updateRequestValidation = {
  "query": {
    "type": "object",
    "properties": {},
    "additionalProperties": false
  },
  "params": {
    "type": "object",
    "properties": {
      "id": {
        "type": "string",
        "minLength": 1,
        "maxLength": 64,
        "pattern": "^[A-Za-z0-9][A-Za-z0-9-]*$"
      }
    },
    "required": [
      "id"
    ],
    "additionalProperties": false
  },
  "body": {
    "type": "object",
    "properties": {
      "title": {
        "type": "string",
        "minLength": 1,
        "maxLength": 120,
        "pattern": "\\S"
      },
      "description": {
        "type": "string",
        "maxLength": 1000
      },
      "status": {
        "type": "string",
        "enum": [
          "open",
          "closed"
        ]
      }
    },
    "additionalProperties": false,
    "minProperties": 1
  }
};
