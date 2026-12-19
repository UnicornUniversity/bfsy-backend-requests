import { execute, json } from '../response.js';
import { exportDto } from '../export-dto.js';

export class GetExportController {
  constructor(abl) { this.abl = abl; }

  getExport(input) {
    return execute(async () => {
      const job = await this.abl.getExport({ token: input.token, id: input.id });
      return json(exportDto(job, input.baseUrl));
    });
  }
}
