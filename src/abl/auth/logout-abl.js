export class LogoutAbl {
  constructor({ authenticate, sessions }) {
    Object.assign(this, { authenticate, sessions });
  }

  logout({ token }) {
    const { authenticate, sessions } = this;
    authenticate(token);
    sessions.remove(token);
  }
}
