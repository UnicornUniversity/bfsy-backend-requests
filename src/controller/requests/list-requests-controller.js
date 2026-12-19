import { execute, json } from '../response.js';
import { requestDto } from '../request-dto.js';

export class ListRequestsController {
  constructor(abl) { this.abl = abl; }
  listRequests(input) { return execute(() => { return json(this.abl.listRequests(input).map(requestDto)); }); }
}
