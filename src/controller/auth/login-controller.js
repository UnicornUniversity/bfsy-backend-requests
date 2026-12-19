import { execute, json } from '../response.js';

export class LoginController {
  constructor(abl) { this.abl = abl; }

  login(input) {
    return execute(() => {
      return json(this.abl.login({ username: input.body?.username, password: input.body?.password }));
    });
  }
}
