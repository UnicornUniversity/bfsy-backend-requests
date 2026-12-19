import { validate } from '../../api/validation/validate.js';
import { updateRequestValidation } from '../../api/validation/update-request-validation.js';

export class UpdateRequestAbl {
  constructor(auth, requests, access) { Object.assign(this, { auth, requests, access }); }
  updateRequest({ token, id, body }) {
    this.access.requireEditor(token);
    this.access.getOwned(token, id);
    validate(updateRequestValidation.body, body);
    return this.requests.update(id, body);
  }
}
