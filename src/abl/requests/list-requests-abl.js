
export class ListRequestsAbl {
  constructor(auth, requests, access) { Object.assign(this, { auth, requests, access }); }
  listRequests({ token, id, body }) {
    return this.requests.listByOwner(this.auth.authenticate(token).id);
  }
}
