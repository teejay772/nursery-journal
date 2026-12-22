// Tests for the video-call helpers in index.html (the code between the PURE markers).
// Run: node --test "interview-practice/tests/*.test.mjs"
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const a = html.indexOf('/* PURE:START */'), b = html.indexOf('/* PURE:END */');
if (a < 0 || b < 0) throw new Error('PURE markers not found in index.html');
const pure = new Function(html.slice(a, b) + '; return { gradeSpoken, callStars, callXp, gradeTurn: typeof gradeTurn === "undefined" ? undefined : gradeTurn, ' +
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

test('CALLS shape: Part 3 is five calls, right callers, complete turns, answerable', () => {
  assert.ok(Array.isArray(pure.CALLS), 'CALLS is defined');
  const CALLS = pure.CALLS.slice(0, 5); /* the Life in Dubai calls come after these (tests/life.test.mjs) */
  assert.deepEqual(CALLS.map(c => c.id), ['c0', 'c1', 'c2', 'c3', 'c4']);
  assert.deepEqual(CALLS.map(c => c.who), ['sarah', 'lily', 'rivera', 'patel', 'david']);
  for (const c of CALLS) {
    for (const f of ['t', 'ts']) assert.ok(c[f], `${c.id} ${f}`);
    for (const f of ['tip', 'hi', 'bye']) assert.ok(c[f]?.[0] && c[f]?.[1], `${c.id} ${f}`);
    assert.ok(c.turns.length >= 4 && c.turns.length <= 6, `${c.id} has 4-6 turns`);
    c.turns.forEach((t, n) => {
      const at = `${c.id} turn ${n + 1}`;
      for (const f of ['q', 'qs', 'a', 'as']) assert.ok(t[f], `${at} ${f}`);
      assert.ok(t.good?.[0] && t.good?.[1] && t.more?.[0] && t.more?.[1], `${at} good/more`);
      assert.ok(t.k.length >= 1 && t.k.length <= 4, `${at} has 1-4 key words`);
      assert.equal(gradeSpoken(t.a.split('{name}').join('Avishka'), t.k).good, true, `${at}: the example answer passes its own grading`);
    });
  }
});

test('the mic unlocks even if the voice never says it finished', () => {
  const { speakTimeout } = pure;
  assert.equal(typeof speakTimeout, 'function', 'speakTimeout is defined');
  assert.equal(speakTimeout(''), 1000);
  assert.equal(speakTimeout('Hello!'), 1420);
});

/* ---- final review fixes ---- */
test('normal word forms count for short key words', () => {
  assert.equal(gradeSpoken('I would be playing with them and reading books', ['play', 'read', 'food', 'park']).good, true);
  assert.equal(gradeSpoken('I will hug her and talking with her', ['thank you', 'hug', 'talk']).good, true);
  assert.equal(gradeSpoken('Yeah I can hear you', ['yes', 'hear', 'thank you']).good, true);
  assert.deepEqual(gradeSpoken('I will call them now', ['call the parents']).used, []); // "them" is still not "the"
});

test('any question counts on an "any questions?" turn', () => {
  const { gradeTurn } = pure;
  assert.equal(typeof gradeTurn, 'function', 'gradeTurn is defined');
  const ask = { k: ['what time', 'start', 'children'], ask: true };
  assert.equal(gradeTurn('Yes what are the working hours', ask).good, true);
  assert.equal(gradeTurn('Yes how old are the children', ask).good, true);
  assert.equal(gradeTurn('No I am fine', ask).good, false);
  assert.equal(gradeTurn('', ask).empty, true);
});

test('another good way of answering counts too', () => {
  const { gradeTurn, CALLS } = pure;
  const problems = CALLS[4].turns[3], candy = CALLS[1].turns[2];
  assert.equal(gradeTurn('No problems, everything was fine', problems).good, true);
  assert.equal(gradeTurn('Lily fell down but I cleaned her knee and she is fine', problems).good, true);
  assert.equal(gradeTurn('No candy, Lily. You can have an apple.', candy).good, true);
  assert.equal(gradeTurn('Yes here is some candy', candy).good, false);
});
