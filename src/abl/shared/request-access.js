import { ApplicationError } from '../../shared/application-error.js';
export class RequestAccess {
  constructor(auth, requests) { this.auth = auth; this.requests = requests; }
  requireEditor(token) {
    const user = this.auth.authenticate(token);
    if (user.role !== 'editor') throw new ApplicationError('FORBIDDEN');
    return user;
  }
  getOwned(token, id) {
    const user = this.auth.authenticate(token), row = this.requests.get(id);
    if (!row || row.ownerId !== user.id) throw new ApplicationError('NOT_FOUND');
    return row;
  }
}
