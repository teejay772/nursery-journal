// Tests for the speaking and writing graders. Run: node --test "english/tests/*.test.mjs"
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pure } from './load.mjs';

const { gradeSpoken, gradeTurn, callStars, callXp, speakTimeout, buildSentence, normText, gradeWriting } =
  pure(['gradeSpoken', 'gradeTurn', 'callStars', 'callXp', 'speakTimeout', 'buildSentence', 'normText', 'gradeWriting']);

/* ---- copied from the nanny app (interview-practice/tests/calls.test.mjs, life.test.mjs) ---- */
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
test('normal word forms count for short key words', () => {
  assert.equal(gradeSpoken('I would be playing with them and reading books', ['play', 'read', 'food', 'park']).good, true);
  assert.equal(gradeSpoken('Yeah I can hear you', ['yes', 'hear', 'thank you']).good, true);
});
test('stars follow the share of good turns', () => {
  assert.equal(callStars(4, 4), 5); assert.equal(callStars(0, 5), 0); assert.equal(callStars(3, 5), 3); assert.equal(callStars(2, 6), 2);
});
test('a perfect call earns a bonus', () => { assert.equal(callXp(5), 20); assert.equal(callXp(4), 15); assert.equal(callXp(0), 15); });
test('the mic unlocks even if the voice never says it finished', () => {
  assert.equal(speakTimeout(''), 1000); assert.equal(speakTimeout('Hello!'), 1420);
});
test('any question counts on an "any questions?" turn', () => {
  const ask = { k: ['what time', 'start', 'children'], ask: true };
  assert.equal(gradeTurn('Yes what are the working hours', ask).good, true);
  assert.equal(gradeTurn('No I am fine', ask).good, false);
  assert.equal(gradeTurn('', ask).empty, true);
});
test('another good way of answering counts too', () => {
  const t = { k: ['cake', 'chocolate'], alt: [['tea', 'milk']] };
  assert.equal(gradeTurn('I would like tea with milk please', t).good, true);
  assert.equal(gradeTurn('I would like water please', t).good, false);
});
test('buildSentence keeps the lesson behavior', () => {
  assert.equal(buildSentence('Yes, thank you. It was easy to find.'), 'Yes, thank you.');
  assert.equal(buildSentence('Hi!'), '');
});

/* ---- new for English Steps ---- */
test('curly apostrophes become straight ones', () => {
  assert.equal(normText('I’m OK, Mia‘s ʼfine’!'), "i'm ok mia's 'fine'");
});
test('curly apostrophes count', () => {
  assert.equal(gradeWriting('I’m happy to meet you today', { k: ["i'm", 'meet'] }, 3).ok, true);
  assert.deepEqual(gradeSpoken('I don’t like coffee', ["don't", 'coffee']).used, ["don't", 'coffee']);
});
test('too short for the level', () => {
  const g = gradeWriting('I like football and music', { k: ['like'] }, 12);
  assert.equal(g.ok, false); assert.equal(g.words, 5); assert.match(g.en, /at least 12 words/); assert.ok(g.si);
});
test('long enough with key words', () => {
  assert.equal(gradeWriting('Hi Sam, this weekend I went to the beach with my sister and we swam.', { k: ['weekend', 'went'] }, 12).ok, true);
});
test('long enough but missing key words names them', () => {
  const g = gradeWriting('Hello my friend, I hope you are very well and happy today.', { k: ['weekend', 'went'] }, 12);
  assert.equal(g.ok, false); assert.match(g.en, /weekend, went/);
});
test('a good answer names the key words it could also use', () => {
  const g = gradeWriting('I went to the park.', { k: ['went', 'park', 'friend'] }, 3);
  assert.equal(g.ok, true); assert.match(g.en, /friend/);
});
test('empty writing is too short', () => assert.equal(gradeWriting('   ', { k: ['hi'] }, 3).ok, false));
