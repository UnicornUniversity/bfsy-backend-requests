import { execute } from '../response.js';

export class DownloadExportController {
  constructor(abl) { this.abl = abl; }

  downloadExport(input) {
    return execute(() => {
      return {
        status: 200,
        headers: { 'Content-Type': 'text/csv', 'Content-Disposition': 'attachment; filename="export.csv"' },
        body: this.abl.downloadExport({ token: input.token, id: input.id })
      };
    });
  }
}
