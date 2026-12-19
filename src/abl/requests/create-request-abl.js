import { randomUUID } from 'node:crypto';
import { validate } from '../../api/validation/validate.js';
import { createRequestValidation } from '../../api/validation/create-request-validation.js';

export class CreateRequestAbl {
  constructor(auth, requests, access) { Object.assign(this, { auth, requests, access }); }
  createRequest({ token, id, body }) {
    const user = this.access.requireEditor(token);
    validate(createRequestValidation.body, body);
    const row = { id: randomUUID(), ownerId: user.id, title: body.title, description: body.description ?? '', status: body.status ?? 'open' };
    this.requests.insert(row);
    return row;
  }
}
