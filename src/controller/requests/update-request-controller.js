import { execute, json } from '../response.js';
import { requestDto } from '../request-dto.js';

export class UpdateRequestController {
  constructor(abl) { this.abl = abl; }
  updateRequest(input) { return execute(() => { return json(requestDto(this.abl.updateRequest(input))); }); }
}
