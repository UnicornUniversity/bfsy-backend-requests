import { ApplicationError } from '../../shared/application-error.js';
export const userProfile = ({ id, username, name, role }) => ({ id, username, name, role });

export class SessionGuard {
  constructor({ users, sessions, now = Date.now }) {
    Object.assign(this, { users, sessions, now });
  }

  authenticate(token) {
    const { users, sessions, now } = this;
    const session = sessions.get(token);
    if (!session || session.expiresAt <= now()) {
      sessions.remove(token);
      throw new ApplicationError('UNAUTHENTICATED');
    }
    const user = users.findById(session.userId);
    if (!user) throw new ApplicationError('UNAUTHENTICATED');
    return userProfile(user);
  }
}
