export class ListExportsAbl {
  constructor({ auth, exports }) {
    Object.assign(this, { auth, exports });
  }

  listExports({ token }) {
    const { auth, exports } = this;
    const user = auth.authenticate(token);
    return exports.listByOwner(user.id);
  }
}
