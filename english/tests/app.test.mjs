// The app keeps its own storage and offline cache, apart from the nanny app. Run: node --test "english/tests/*.test.mjs"
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');

test('own storage and cache, nothing shared with the nanny app', () => {
  assert.match(html, /localStorage\.(get|set)Item\('es1\.'/); assert.doesNotMatch(html, /nip2\./);
  assert.match(sw, /const CACHE = "kiki-v\d+"/);
  /* deletes its own old copies, including those saved under the old name, and nothing else */
  assert.match(sw, /\(k\.startsWith\("kiki-"\) \|\| k\.startsWith\("english-steps-"\)\) && k !== CACHE/);
  assert.doesNotMatch(sw, /nanny-english-|nursery-journal-/);
});
test('every level file is loaded and cached', () => {
  for (const id of ['beginner', 'intermediate', 'advanced']) { assert.match(html, new RegExp(`src="levels/${id}\\.js"`)); assert.ok(sw.includes(`levels/${id}.js`)); }
});
test('the offline worker is registered outside the preview only', () => {
  assert.match(html, /serviceWorker\.register\('sw\.js'\)/);
  assert.match(html, /!window\.claude/);
});
