import { readFileSync } from 'node:fs';

// Resolve fixture paths relative to this module, never to the caller's working directory.
export function loadData(name) {
  return JSON.parse(readFileSync(new URL(`../../data/${name}.json`, import.meta.url), 'utf8'));
}
