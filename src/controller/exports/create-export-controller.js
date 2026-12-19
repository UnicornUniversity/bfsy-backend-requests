import { execute, json } from '../response.js';
import { exportDto } from '../export-dto.js';

export class CreateExportController {
  constructor(abl) { this.abl = abl; }

  createExport(input) {
    return execute(() => {
      const job = this.abl.createExport({ token: input.token, status: input.body?.status, scenario: input.scenario });
      return json(exportDto(job, input.baseUrl), 202);
    });
  }
}
