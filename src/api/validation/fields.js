export const exportIdSchema = {
  "type": "string",
  "minLength": 1,
  "maxLength": 64,
  "pattern": "^[A-Za-z0-9][A-Za-z0-9-]*$"
};
export const exportStatusSchema = {
  "type": "string",
  "enum": [
    "all",
    "open",
    "closed"
  ]
};
export const scenarioSchema = {
  "type": "string",
  "enum": [
    "success",
    "failed",
    "network",
    "slow"
  ]
};
