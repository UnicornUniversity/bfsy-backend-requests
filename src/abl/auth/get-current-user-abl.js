export class GetCurrentUserAbl {
  constructor({ authenticate }) {
    Object.assign(this, { authenticate });
  }

  getCurrentUser({ token }) {
    const { authenticate } = this;
    return authenticate(token);
  }
}
