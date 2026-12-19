import { execute, json } from '../response.js';
import { requestDto } from '../request-dto.js';

export class DeleteRequestController {
  constructor(abl) { this.abl = abl; }
  deleteRequest(input) { return execute(() => { this.abl.deleteRequest(input); return { status: 204, headers: {}, body: '' }; }); }
}
