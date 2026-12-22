// Tests for the English level estimate (Pre-A1 to B2). Run: node --test "english/tests/*.test.mjs"
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pure } from './load.mjs';

const { LEVELS, levelKnown, levelOf, afterPlacement, levelProgress, shownLevel, placementLevel, itemLevel, scoreOf, ieltsText, toeflText, suggestCourse } =
  pure(['LEVELS', 'levelKnown', 'levelOf', 'afterPlacement', 'levelProgress', 'shownLevel', 'placementLevel', 'itemLevel', 'scoreOf', 'ieltsText', 'toeflText', 'suggestCourse']);

const A = (lv, ok, n) => Array.from({ length: n }, () => ({ lv, ok }));

test('five levels, B2 on top', () => assert.deepEqual(LEVELS, ['Pre-A1', 'A1', 'A2', 'B1', 'B2']));
test('no data and no placement gives no level', () => { assert.equal(levelOf([], null), null); });
test('placement alone sets the level', () => { assert.equal(levelOf([], 2), 2); assert.equal(levelOf([], 0), 0); assert.equal(levelOf([], 4), 4); });
test('enough good answers at a level pass it', () => {
  assert.equal(levelOf([...A(1, true, 8), ...A(2, true, 8)], null), 2);
});
test('enough weak answers at a level fail it, whatever the placement says', () => {
  assert.equal(levelOf([...A(1, true, 8), ...A(2, false, 8)], 3), 1);
});
test('good answers at a higher level count even with slips below it', () => {
  assert.equal(levelOf(A(3, true, 8), null), 3);
  assert.equal(levelOf([...A(2, true, 10), ...A(3, true, 10), ...A(1, true, 8), ...A(1, false, 4)], null), 3);
});
test('B2 practice passes B2', () => assert.equal(levelOf([...A(3, true, 8), ...A(4, true, 8)], null), 4));
test('weak B2 practice caps a B2 placement at B1', () => assert.equal(levelOf([...A(3, true, 8), ...A(4, false, 8)], 4), 3));
test('only the last 60 answers count', () => {
  assert.equal(levelOf([...A(1, false, 60), ...A(1, true, 60)], null), 1);
});
test('70 percent is a pass', () => {
  assert.equal(levelOf([...A(1, true, 7), ...A(1, false, 3)], null), 1);
  assert.equal(levelOf([...A(1, true, 6), ...A(1, false, 4)], null), 0);
});
test('progress grows with count and accuracy toward the next level', () => {
  assert.equal(levelProgress([], 1), 0);
  assert.equal(levelProgress(A(2, true, 4), 1), 0.5);
  assert.equal(levelProgress(A(2, true, 8), 1), 1);
  assert.equal(levelProgress(A(4, true, 4), 3), 0.5);
});
test('progress is full at B2', () => assert.equal(levelProgress([], 4), 1));
test('the shown level never drops', () => {
  assert.equal(shownLevel(2, 1), 2); assert.equal(shownLevel(1, 2), 2);
  assert.equal(shownLevel(null, null), null); assert.equal(shownLevel(2, null), 2);
});
test('placement needs two thirds at each level, in order', () => {
  const r = (a1, a2, b1) => [...A(1, true, a1), ...A(1, false, 3 - a1), ...A(2, true, a2), ...A(2, false, 4 - a2), ...A(3, true, b1), ...A(3, false, 3 - b1)];
  assert.equal(placementLevel(r(3, 4, 3)), 3);
  assert.equal(placementLevel(r(2, 3, 1)), 2);
  assert.equal(placementLevel(r(2, 2, 3)), 1);
  assert.equal(placementLevel(r(1, 4, 3)), 0);
});
test('placement reaches B2', () => assert.equal(placementLevel([1, 2, 3, 4].flatMap(lv => A(lv, true, 3))), 4));
test('placement stops at the first weak level', () => assert.equal(placementLevel([...A(1, true, 3), ...A(2, false, 3), ...A(3, true, 3)]), 1));
test('word lessons count one level lower', () => {
  assert.equal(itemLevel(2, 0), 1); assert.equal(itemLevel(1, 0), 1); assert.equal(itemLevel(3, 1), 3); assert.equal(itemLevel(4, 0), 3);
});
test('speak items, pairs and retries do not count', () => {
  assert.equal(scoreOf({ t: 'speak' }, true, 2), null);
  assert.equal(scoreOf({ t: 'pairs' }, true, 2), null);
  assert.equal(scoreOf({ t: 'reply', again: true }, false, 2), null);
  assert.deepEqual(scoreOf({ t: 'reply' }, 0, 2), { lv: 2, ok: false });
});
test('story lines and scenes do not count', () => {
  assert.equal(scoreOf({ t: 'line' }, true, 2), null); assert.equal(scoreOf({ t: 'scene' }, true, 2), null);
  assert.deepEqual(scoreOf({ t: 'pick' }, false, 2), { lv: 2, ok: false });
});
test('IELTS and TOEFL wording is always approximate', () => {
  assert.equal(ieltsText(0), 'not on the IELTS scale yet'); assert.equal(ieltsText(1), 'not on the IELTS scale yet');
  assert.equal(ieltsText(2), 'about IELTS 3–3.5'); assert.equal(ieltsText(3), 'about IELTS 4–5'); assert.equal(ieltsText(4), 'about IELTS 5.5–6.5');
  assert.equal(toeflText(4), 'about TOEFL iBT 72–94'); assert.equal(toeflText(3), 'about TOEFL iBT 42–71'); assert.equal(toeflText(2), 'below the TOEFL range');
});
test('suggested course from a level', () => {
  assert.deepEqual([0, 1, 2, 3, 4].map(suggestCourse), ['beginner', 'beginner', 'intermediate', 'advanced', 'advanced']);
});
test('the level is known after the placement check, a passed level, or 8 A1 answers', () => {
  assert.equal(levelKnown([], null), false);
  assert.equal(levelKnown(A(2, true, 12), null), true);
  assert.equal(levelKnown(A(4, true, 12), null), true);
  assert.equal(levelKnown(A(2, false, 12), null), false);
  assert.equal(levelKnown(A(1, true, 7), null), false);
  assert.equal(levelKnown(A(1, false, 8), null), true);
  assert.equal(levelKnown([], 0), true);
});
test('after the placement check the shown level is at least the result, and never drops', () => {
  assert.equal(afterPlacement(null, 0, 4), 4);
  assert.equal(afterPlacement(3, 0, 0), 3);
  assert.equal(afterPlacement(1, 2, 1), 2);
  assert.equal(afterPlacement(null, null, 0), 0);
});

test('PLACE: 12 items, 3 at each level from A1 to B2, every question has Sinhala and every answer is an option', () => {
  const { PLACE, PCAST } = pure(['PLACE', 'PCAST']);
  assert.equal(PLACE.length, 12);
  for (const l of [1, 2, 3, 4]) assert.equal(PLACE.filter(p => p.lv === l).length, 3, `lv ${l}`);
  for (const p of PLACE) {
    assert.ok(['meaning', 'listen', 'pick', 'build'].includes(p.t), p.t);
    if (p.q) assert.ok(p.qs, `Sinhala for ${p.q}`);
    if (p.opts) { assert.ok(p.opts.includes(p.ans), `${p.ans} in options`); assert.equal(new Set(p.opts).size, p.opts.length); }
    if (p.t === 'build') assert.ok(p.en && p.si, 'build has en and si');
    if (p.who) assert.ok(PCAST[p.who], `speaker ${p.who}`);
    for (const ln of p.lines || []) { assert.ok(PCAST[ln.who] && ln.en && ln.si, 'read lines'); }
  }
  assert.ok(new Set(PLACE.map(p => p.t)).size >= 4, 'mixes all four kinds');
});

test('placeList without speech swaps each listen item for a quiet one at the same level', () => {
  const { PLACE, placeList } = pure(['PLACE', 'placeList']);
  assert.equal(placeList(true), PLACE);
  const q = placeList(false);
  assert.equal(q.length, 12);
  assert.equal(q.filter(p => p.t === 'listen').length, 0);
  for (const l of [1, 2, 3, 4]) assert.equal(q.filter(p => p.lv === l).length, 3, `lv ${l}`);
  for (const p of q) { if (p.opts) assert.ok(p.opts.includes(p.ans)); if (p.q) assert.ok(p.qs); }
});
