import { validate } from '../validation/validate.js';
import { ApplicationError } from '../../shared/application-error.js';

export function requireJson(req, res, next) {
  if (req.get('Content-Type')?.split(';')[0].trim().toLowerCase() !== 'application/json') { next(new ApplicationError('UNSUPPORTED_MEDIA_TYPE')); return; }
  next();
}
export function validateRequest({ body, params, query, scenario }) {
  return (req, res, next) => {
    try {
      validate(query, req.query, 'query');
      if (params) validate(params, req.params, 'params');
      if (body) validate(body, req.body, 'body');
      else if (Number(req.get('Content-Length') ?? 0) > 0 || req.get('Transfer-Encoding')) throw new ApplicationError('INVALID_INPUT');
      if (scenario) validate(scenario, req.get('X-Demo-Scenario') ?? 'success', 'headers.X-Demo-Scenario');
      next();
    } catch (error) { next(error); }
  };
}
