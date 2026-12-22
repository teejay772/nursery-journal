// Tests for the Life in Dubai content in index.html (the code between the PURE markers).
// Run: node --test "interview-practice/tests/*.test.mjs"
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const a = html.indexOf('/* PURE:START */'), b = html.indexOf('/* PURE:END */');
if (a < 0 || b < 0) throw new Error('PURE markers not found in index.html');
const names = ['LIFE', 'CALLS', 'feedbackFor', 'gradeSpoken', 'buildSentence', 'isCall', 'EMERGENCY', 'PLACE'];
const pure = new Function(html.slice(a, b) + '; return {' + names.map(n => `${n}: typeof ${n} === 'undefined' ? undefined : ${n}`).join(',') + '};')();
const { LIFE, CALLS, feedbackFor, gradeSpoken, buildSentence, isCall } = pure;

const fill = s => s.split('{name}').join('Avishka');
const NUMBER_WORDS = /\b(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|twenty|thirty|hundred)\b/;

test('isCall knows two-digit calls', () => {
  assert.equal(isCall('c11'), true); assert.equal(isCall('c0'), true);
  assert.equal(isCall('c'), false); assert.equal(isCall('1-0'), false);
});
test('buildSentence keeps the lesson behavior', () => {
  assert.equal(buildSentence('Yes, thank you. It was easy to find.'), 'Yes, thank you.');
  assert.equal(buildSentence('Hi!'), '');
});
test('every Life topic is a full unit', () => {
  for (const s of LIFE) {
    assert.ok(s.t && s.ts && s.tip[0] && s.tip[1], s.t);
    assert.equal(s.topics.length, 3, s.t);
    for (const u of s.topics) {
      assert.ok(u.t && u.ts && u.tip[0] && u.tip[1] && [2, 3].includes(u.lv), u.t);
      assert.equal(u.qs.length, 6, u.t); assert.equal(u.w.length, 10, u.t);
      for (const q of u.qs) {
        assert.ok(q.who && q.q && q.qs && q.a && q.as, u.t + ': ' + q.q);
        assert.ok(q.k.length >= 1 && q.k.length <= 4, q.q);
        assert.ok(q.k.every(k => k === k.toLowerCase() && !NUMBER_WORDS.test(k)), q.q);
        assert.ok(feedbackFor(fill(q.a), q).ok, 'example answer passes: ' + q.a);
      }
      assert.ok(u.qs.filter(q => buildSentence(fill(q.a))).length >= 4, u.t + ' needs 4 buildable answers');
      assert.ok(u.w.every(w => w.length === 3 && w.every(Boolean)), u.t);
    }
  }
});
test('every Life section has its own call', () => {
  for (const s of LIFE) {
    const c = CALLS.find(c => c.id === s.call);
    assert.ok(c, s.t + ' call'); assert.ok([2, 3].includes(c.lv), c.id);
    assert.ok(c.turns.length >= 4 && c.turns.length <= 6, c.id);
    assert.ok(c.who && c.t && c.ts && c.hi[0] && c.hi[1] && c.bye[0] && c.bye[1] && c.tip[0] && c.tip[1], c.id);
    for (const t of c.turns) {
      assert.ok(t.q && t.qs && t.a && t.as && t.good[0] && t.good[1] && t.more[0] && t.more[1], c.id + ': ' + t.q);
      assert.ok(t.k.every(k => !NUMBER_WORDS.test(k)), c.id + ': ' + t.q);
      assert.ok(gradeSpoken(fill(t.a), t.k).good, c.id + ': ' + t.a);
    }
  }
});
test('the first five calls keep their order and gain a level', () => {
  assert.deepEqual(CALLS.slice(0, 5).map(c => [c.id, c.lv]), [['c0', 3], ['c1', 2], ['c2', 2], ['c3', 3], ['c4', 3]]);
});
test('Life sections so far', () => {
  assert.deepEqual(LIFE.map(s => s.t).slice(0, 5), ['Shopping', 'Getting around', 'Health', 'Money and phone', 'Living with the family']);
});

test('all seven sections', () => {
  assert.deepEqual(LIFE.map(s => s.t), ['Shopping', 'Getting around', 'Health', 'Money and phone', 'Living with the family', 'Papers and visa', 'Emergencies']);
  assert.deepEqual(LIFE.map(s => s.call), ['c5', 'c6', 'c7', 'c8', 'c9', 'c10', 'c11']);
});
test('emergency card has the UAE numbers and a fill-in address', () => {
  const { EMERGENCY } = pure;
  assert.deepEqual(EMERGENCY.nums.map(n => n[0]), ['999', '998', '997']);
  assert.ok(EMERGENCY.nums.every(n => n[1] && n[2]));
  assert.equal(EMERGENCY.lines.length, 4);
  assert.ok(EMERGENCY.lines.some(([en]) => en.includes('villa ___') && en.includes('street ___') && en.includes('area ___')));
  assert.ok(EMERGENCY.lines.every(([en, si]) => en && si));
});
test('placement check: ten items, 3 / 4 / 3 by level', () => {
  const { PLACE } = pure;
  assert.equal(PLACE.length, 10);
  assert.deepEqual([1, 2, 3].map(l => PLACE.filter(p => p.lv === l).length), [3, 4, 3]);
  for (const p of PLACE) {
    assert.ok(['meaning', 'listen', 'reply', 'qmean', 'write'].includes(p.t), p.t);
    if (p.t !== 'write') assert.ok(p.opts.includes(p.ans) && p.opts.length >= 3 && new Set(p.opts).size === p.opts.length, JSON.stringify(p));
  }
  const w = PLACE.filter(p => p.t === 'write');
  assert.equal(w.length, 1); assert.equal(w[0].lv, 3);
  assert.ok(w[0].q && w[0].qs && w[0].who && feedbackFor(w[0].item.a, w[0].item).ok);
});
test('papers and emergencies: no real numbers except 999 / 998 / 997', () => {
  const all = JSON.stringify(LIFE.slice(5)) + JSON.stringify(CALLS.filter(c => c.id === 'c10' || c.id === 'c11'));
  assert.ok(!/\b\d{3,}\b/.test(all.replace(/\b99[789]\b/g, '')));
});

test('emergency card does not name one injury, and gives words for what happened', () => {
  const { EMERGENCY } = pure;
  assert.ok(EMERGENCY.lines[1][0].includes('___') && EMERGENCY.lines[1][1].includes('___'));
  assert.ok(!EMERGENCY.lines.some(([en]) => /head/i.test(en)));
  assert.ok(EMERGENCY.what.length >= 4 && EMERGENCY.what.every(([en, si]) => en && si));
});
test('the PIN call teaches that a real office never asks for a PIN', () => {
  const last = CALLS.find(c => c.id === 'c8').turns.at(-1);
  assert.ok(!/test/i.test(last.good[0]) && /never/i.test(last.good[0]) && /hang up/i.test(last.good[0]), last.good[0]);
});
