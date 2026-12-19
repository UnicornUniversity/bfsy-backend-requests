export const deleteRequestValidation = {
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
  }
};
