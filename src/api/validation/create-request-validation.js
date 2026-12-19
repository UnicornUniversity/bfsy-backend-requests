export const createRequestValidation = {
  "query": {
    "type": "object",
    "properties": {},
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
    "required": [
      "title"
    ]
  }
};
