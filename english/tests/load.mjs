// Loads the parts of English Steps that the tests check, without a browser.
// pure(names): the code between /* PURE:START */ and /* PURE:END */ in index.html.
// course(id): one level file (levels/<id>.js), run against a fresh global object.
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
export const levelPath = id => new URL(`../levels/${id}.js`, import.meta.url);

export function pure(names) {
  const a = html.indexOf('/* PURE:START */'), b = html.indexOf('/* PURE:END */');
  if (a < 0 || b < 0) throw new Error('PURE markers not found in english/index.html');
  return new Function(html.slice(a, b) + '; return {' + names.map(n => `${n}: typeof ${n} === 'undefined' ? undefined : ${n}`).join(',') + '};')();
}

export function course(id) {
  const g = {};
  new Function('globalThis', readFileSync(levelPath(id), 'utf8'))(g);
  return g.STEPS?.[id];
}
