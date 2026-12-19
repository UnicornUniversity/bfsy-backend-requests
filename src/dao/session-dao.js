export function createSessionDao() {
  const sessions = new Map();
  return {
    insert(token, session) { sessions.set(token, structuredClone(session)); },
    get(token) { return structuredClone(sessions.get(token)); },
    remove(token) { sessions.delete(token); },
    removeExpired(at) { for (const [token, session] of sessions) if (session.expiresAt <= at) sessions.delete(token); }
  };
}
