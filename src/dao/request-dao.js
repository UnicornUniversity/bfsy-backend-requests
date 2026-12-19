import { existsSync, readFileSync, mkdirSync, writeFileSync, renameSync } from 'node:fs';
import { dirname } from 'node:path';
import { loadData } from './data-loader.js';

export class RequestDao {
  constructor({ storagePath = null } = {}) {
    this.storagePath = storagePath;
    const rows = storagePath && existsSync(storagePath) ? JSON.parse(readFileSync(storagePath, 'utf8')) : loadData('requests');
    this.rows = new Map(rows.map(row => [row.id, { ...row, description: row.description ?? '' }]));
  }
  save(rows = this.rows) {
    if (!this.storagePath) return;
    mkdirSync(dirname(this.storagePath), { recursive: true });
    const temporary = this.storagePath + '.tmp';
    writeFileSync(temporary, JSON.stringify([...rows.values()], null, 2) + '\n');
    renameSync(temporary, this.storagePath);
  }
  listByOwner(ownerId) { return [...this.rows.values()].filter(row => row.ownerId === ownerId).map(row => structuredClone(row)); }
  get(id) { return structuredClone(this.rows.get(id)); }
  insert(row) { const next = new Map(this.rows); next.set(row.id, structuredClone(row)); this.save(next); this.rows = next; }
  update(id, changes) { const next = new Map(this.rows); next.set(id, { ...this.get(id), ...structuredClone(changes) }); this.save(next); this.rows = next; return this.get(id); }
  remove(id) { const next = new Map(this.rows); next.delete(id); this.save(next); this.rows = next; }
}
export function createRequestDao(options) { return new RequestDao(options); }
