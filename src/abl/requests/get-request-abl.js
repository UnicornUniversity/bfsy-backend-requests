
export class GetRequestAbl {
  constructor(auth, requests, access) { Object.assign(this, { auth, requests, access }); }
  getRequest({ token, id, body }) {
    return this.access.getOwned(token, id);
  }
}
