import { loginValidation } from '../../api/validation/login-validation.js';
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { ApplicationError } from '../../shared/application-error.js';
import { validate } from '../../api/validation/validate.js';
import { userProfile } from '../shared/session-guard.js';

export class LoginAbl {
  constructor({ users, sessions, now = Date.now, sessionTtlMs = 15 * 60 * 1000 }) {
    Object.assign(this, { users, sessions, now, sessionTtlMs });
  }

  login(input) {
    const { username, password } = validate(loginValidation.body, input);
    const { users, sessions, now, sessionTtlMs } = this;
    const user = users.findByUsername(username);
    const candidate = scryptSync(password, user?.salt ?? 'classroom-unknown', 32);
    if (!user || !timingSafeEqual(candidate, Buffer.from(user.passwordHash, 'hex'))) {
      throw new ApplicationError('INVALID_CREDENTIALS');
    }
    const token = randomBytes(32).toString('hex');
    const expiresAt = now() + sessionTtlMs;
    sessions.removeExpired(now());
    sessions.insert(token, { userId: user.id, expiresAt });
    return { token, expiresAt, user: userProfile(user) };
  }
}
