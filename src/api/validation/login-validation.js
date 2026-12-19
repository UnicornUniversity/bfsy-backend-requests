export const loginValidation = {
  body: {
    type: 'object',
    additionalProperties: false,
    required: ['username', 'password'],
    properties: {
      username: { type: 'string', minLength: 1, maxLength: 64, pattern: '^[A-Za-z0-9._-]+$' },
      password: { type: 'string', minLength: 1, maxLength: 256 }
    }
  },
  query: { type: 'object', properties: {}, additionalProperties: false }
};
