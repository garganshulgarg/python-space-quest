// The offline copy must include every file the app needs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';

const root = new URL('..', import.meta.url);
const worker = readFileSync(new URL('sw.js', root), 'utf8');

function cachedFiles() {
  const list = worker.slice(worker.indexOf('const FILES = ['), worker.indexOf('\n];'));
  const plain = [...list.matchAll(/'([^'`]+\.[a-z]+)'/g)].map((m) => m[1]);
  const grouped = [...list.matchAll(/\.\.\.\[([^\]]+)\]\.map\(\(n\) => `([^`]+)`\)/g)]
    .flatMap(([, names, pattern]) => [...names.matchAll(/'([^']+)'/g)].map((n) => pattern.replace('${n}', n[1])));
  return new Set([...plain, ...grouped]);
}

test('every cached file exists', () => {
  for (const file of cachedFiles()) assert.ok(existsSync(new URL(file, root)), file);
});

test('every source file is cached for offline play', () => {
  const cached = cachedFiles();
  const sources = readdirSync(new URL('src', root), { recursive: true }).filter((f) => /\.(js|css)$/.test(f));
  for (const file of sources) assert.ok(cached.has(`src/${file}`), `src/${file} is missing from sw.js`);
});
