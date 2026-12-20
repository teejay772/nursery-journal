// Tests for the video-call helpers in index.html (the code between the PURE markers).
// Run: node --test interview-practice/tests/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const a = html.indexOf('/* PURE:START */'), b = html.indexOf('/* PURE:END */');
if (a < 0 || b < 0) throw new Error('PURE markers not found in index.html');
const pure = new Function(html.slice(a, b) + '; return { gradeSpoken, callStars, callXp, ' +
  "CALLS: typeof CALLS === 'undefined' ? undefined : CALLS, speakTimeout: typeof speakTimeout === 'undefined' ? undefined : speakTimeout };")();
const { gradeSpoken, callStars, callXp } = pure;

test('silence is not an answer', () => {
  assert.equal(gradeSpoken('', ['baker']).empty, true);
  assert.equal(gradeSpoken('   ', ['baker']).empty, true);
});

test('a full answer with key words is good', () => {
  assert.equal(gradeSpoken('I work as a baker', ['baker', 'bread']).good, true);
  assert.equal(gradeSpoken('I am fine thanks a lot', ['fine', 'thank you']).good, true);
});

test('a misheard key word still counts by its stem', () => {
  assert.deepEqual(gradeSpoken('I work in a bakery every day', ['baker']).used, ['baker']);
});

test('too short an answer is weak', () => {
  assert.equal(gradeSpoken('yes', ['fine', 'thank you']).good, false);
});

test('a multi-word key needs most of its words', () => {
  assert.deepEqual(gradeSpoken('I will call the parents now', ['call the parents']).used, ['call the parents']);
  assert.equal(gradeSpoken('I will call them now', ['call the parents']).good, false);
});

test('stars follow the share of good turns', () => {
  assert.equal(callStars(4, 4), 5);
  assert.equal(callStars(0, 5), 0);
  assert.equal(callStars(3, 5), 3);
  assert.equal(callStars(2, 6), 2);
});

test('a perfect call earns a bonus', () => {
  assert.equal(callXp(5), 20);
  assert.equal(callXp(4), 15);
  assert.equal(callXp(0), 15);
});
