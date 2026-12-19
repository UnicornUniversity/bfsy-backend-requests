import { execute, json } from './response.js';

export class GetHealthController {
  constructor(abl) { this.abl = abl; }
  getHealth() { return execute(() => json(this.abl.getHealth())); }
}
