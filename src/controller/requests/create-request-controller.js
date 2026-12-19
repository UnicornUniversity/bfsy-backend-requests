import { execute, json } from '../response.js';
import { requestDto } from '../request-dto.js';

export class CreateRequestController {
  constructor(abl) { this.abl = abl; }
  createRequest(input) { return execute(() => { return json(requestDto(this.abl.createRequest(input)), 201); }); }
}
