import { ApplicationError } from '../../shared/application-error.js';

export class AuthMiddleware {
  constructor(auth) { this.auth = auth; }

  requireAuthentication(req, res, next) {
    try {
      const token = req.get('Authorization')?.match(/^Bearer ([a-f0-9]{64})$/)?.[1];
      // The server session is the only source of request identity and role.
      req.auth = { token, user: this.auth.authenticate(token) };
      next();
    } catch (error) { next(error); }
  }

  requireRoles(...roles) {
    return (req, res, next) => {
      try {
        if (!req.auth?.user) throw new ApplicationError('UNAUTHENTICATED');
        if (!roles.includes(req.auth.user.role)) throw new ApplicationError('FORBIDDEN');
        next();
      } catch (error) { next(error); }
    };
  }
}
