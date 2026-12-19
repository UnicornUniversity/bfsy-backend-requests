export function handler(action) {
  return async (req, res) => {
    const input = {
      token: req.auth?.token,
      body: req.body,
      id: req.params.id,
      scenario: req.get('X-Demo-Scenario'),
      baseUrl: `http://127.0.0.1:${req.socket.localPort}`
    };
    const response = await action(input);
    res.status(response.status).set(response.headers).send(response.body);
  };
}
