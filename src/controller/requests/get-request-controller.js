import { execute, json } from '../response.js';
import { requestDto } from '../request-dto.js';

export class GetRequestController {
  constructor(abl) { this.abl = abl; }
  getRequest(input) { return execute(() => { return json(requestDto(this.abl.getRequest(input))); }); }
}
