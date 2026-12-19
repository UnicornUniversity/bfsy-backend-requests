import Ajv from 'ajv';
import { ApplicationError } from '../../shared/application-error.js';
const ajv = new Ajv({ allErrors: true, coerceTypes: false, removeAdditional: false });
const validators = new WeakMap();

export function validate(schema, value, location = 'body') {
  if (!validators.has(schema)) validators.set(schema, ajv.compile(schema));
  const validator = validators.get(schema);
  if (validator(value)) return value;
  // Include schema failures, never input values (especially passwords or tokens).
  const details = validator.errors.map(error => ({ path: `${location}${error.instancePath}`, code: error.keyword, message: error.message }));
  throw new ApplicationError('INVALID_INPUT', details);
}
