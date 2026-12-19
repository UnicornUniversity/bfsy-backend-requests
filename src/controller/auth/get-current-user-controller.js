import { execute, json } from '../response.js';

export class GetCurrentUserController {
  constructor(abl) { this.abl = abl; }

  getCurrentUser(input) {
    return execute(() => {
      return json(this.abl.getCurrentUser({ token: input.token }));
    });
  }
}
