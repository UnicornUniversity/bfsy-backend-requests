import { loadData } from './data-loader.js';
export function createUserDao() {
  const users = loadData('users');
  return {
    findByUsername(username) { return structuredClone(users.find(user => user.username === username)); },
    findById(id) { return structuredClone(users.find(user => user.id === id)); }
  };
}
