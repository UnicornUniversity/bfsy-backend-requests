import { execute, json } from '../response.js';

export class LogoutController {
  constructor(abl) { this.abl = abl; }

  logout(input) {
    return execute(() => {
      this.abl.logout({ token: input.token });
      return { status: 204, headers: {}, body: '' };
    });
  }
}
