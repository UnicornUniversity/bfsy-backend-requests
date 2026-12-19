
export class DeleteRequestAbl {
  constructor(auth, requests, access) { Object.assign(this, { auth, requests, access }); }
  deleteRequest({ token, id, body }) {
    this.access.requireEditor(token);
    this.access.getOwned(token, id);
    this.requests.remove(id);
  }
}
