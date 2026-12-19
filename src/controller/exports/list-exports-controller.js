import { execute, json } from '../response.js';
import { exportDto } from '../export-dto.js';

export class ListExportsController {
  constructor(abl) { this.abl = abl; }

  listExports(input) {
    return execute(() => {
      return json(this.abl.listExports({ token: input.token }).map(job => exportDto(job, input.baseUrl)));
    });
  }
}
