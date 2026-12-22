// Tests for the course model and lesson builders. Run: node --test "english/tests/*.test.mjs"
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pure } from './load.mjs';

const { LESSONS, SIZES, units, lessonId, lessonIds, nextLesson, findLesson, lessonLabel, checkCourse, wordItems, storyItems, sceneItems } =
  pure(['LESSONS', 'SIZES', 'units', 'lessonId', 'lessonIds', 'nextLesson', 'findLesson', 'lessonLabel', 'checkCourse', 'wordItems', 'storyItems', 'sceneItems']);

const L = (who, en, si) => ({ who, en, si });
const Q = (after, q, a, no) => ({ after, q, qs: 'ප්‍රශ්නය', a, as: 'පිළිතුර', no });
const U = {
  id: 'hello', t: 'Hello and goodbye', ts: 'ආයුබෝවන් සහ ගිහින් එන්නම්', tip: ['Smile and say hello.', 'හිනාවෙලා හෙලෝ කියන්න.'],
  w: [['hello', 'හෙලෝ', 'ආයුබෝවන්'], ['goodbye', 'ගුඩ්බායි', 'ගිහින් එන්නම්'], ['name', 'නේම්', 'නම'], ['friend', 'ෆ්‍රෙන්ඩ්', 'යාළුවා'],
      ['morning', 'මෝනිං', 'උදේ'], ['night', 'නයිට්', 'රෑ'], ['nice', 'නයිස්', 'හොඳ'], ['meet', 'මීට්', 'හමුවෙනවා'],
      ['see you', 'සී යූ', 'පස්සේ හමුවෙමු'], ['how are you', 'හව් ආර් යූ', 'ඔබට කොහොමද']],
  story: { t: 'A new friend', ts: 'අලුත් යාළුවෙක්', lines: [
    L('mia', 'Good morning! I am Mia.', 'සුබ උදෑසනක්! මම මියා.'), L('tom', 'Hello Mia. My name is Tom.', 'හෙලෝ මියා. මගේ නම ටොම්.'),
    L('mia', 'Nice to meet you, Tom.', 'ඔබව හමුවීම සතුටක්, ටොම්.'), L('tom', 'Nice to meet you too.', 'ඔබව හමුවීමත් සතුටක්.'),
    L('mia', 'I have to go now.', 'මට දැන් යන්න ඕන.'), L('tom', 'Goodbye, Mia! See you!', 'ගිහින් එන්න, මියා! පස්සේ හමුවෙමු!')],
    qs: [Q(1, 'What is his name?', 'Tom', ['Mia', 'Sam']), Q(3, 'Are they happy to meet?', 'Yes', ['No', 'Not sure']), Q(5, 'What does Tom say at the end?', 'Goodbye', ['Hello', 'Thank you'])] },
  scene: { t: 'At the door', ts: 'දොර ළඟ', hear: 1, lines: [
    L('tom', 'Hi! How are you?', 'හායි! ඔබට කොහොමද?'), L('mia', 'I am fine, thank you.', 'මම හොඳින්, ස්තූතියි.'),
    L('tom', 'This is my friend Sam.', 'මේ මගේ යාළුවා සෑම්.'), L('mia', 'Hello Sam, nice to meet you.', 'හෙලෝ සෑම්, ඔබව හමුවීම සතුටක්.')],
    qs: [Q(0, 'How is Mia?', 'Fine', ['Sad', 'Tired']), Q(0, 'Who is Sam?', "Tom's friend", ["Mia's brother", 'A teacher']), Q(0, 'Where are they?', 'At the door', ['At school', 'In a shop'])] },
  call: { who: 'mia', tip: ['Say hello and your name.', 'හෙලෝ කියලා ඔබේ නම කියන්න.'], hi: ['Hi! I am Mia.', 'හායි! මම මියා.'], bye: ['Bye! See you soon.', 'බායි! ඉක්මනින් හමුවෙමු.'], turns: [
    { q: 'Hello! How are you?', qs: 'හෙලෝ! ඔබට කොහොමද?', a: 'I am fine, thank you.', as: 'මම හොඳින්, ස්තූතියි.', k: ['fine', 'thank you'], good: ['Great!', 'නියමයි!'], more: ['Say it in a full sentence.', 'සම්පූර්ණ වාක්‍යයකින් කියන්න.'] },
    { q: 'What is your name?', qs: 'ඔබේ නම මොකක්ද?', a: 'My name is Anna.', as: 'මගේ නම ඇනා.', k: ['my name is'], good: ['Nice name!', 'ලස්සන නමක්!'], more: ['Say: my name is...', 'කියන්න: මගේ නම...'] },
    { q: 'Nice to meet you!', qs: 'ඔබව හමුවීම සතුටක්!', a: 'Nice to meet you too.', as: 'ඔබව හමුවීමත් සතුටක්.', k: ['nice', 'meet'], good: ['Thank you!', 'ස්තූතියි!'], more: ['Say: nice to meet you too.', 'කියන්න: nice to meet you too.'] }] },
  write: { q: 'Write hello to a new friend.', qs: 'අලුත් යාළුවෙකුට හෙලෝ ලියන්න.', a: 'Hello! Nice to meet you.', as: 'හෙලෝ! ඔබව හමුවීම සතුටක්.', k: ['hello', 'meet'] }
};
const F = {
  id: 'beginner', code: 'b', t: 'Beginner', ts: 'ආරම්භක', for: ['New to English', 'ඉංග්‍රීසි අලුත් අයට'], si: 'always', min: 3, rate: 0.8,
  cast: { mia: { n: 'Mia', r: 'Cafe worker', bg: '#ffd6e7', sk: '#f2c9a8', h: '#7a4528', st: 'long', sh: '#ff4fa3', p: 1 },
          tom: { n: 'Tom', r: 'Classmate', bg: '#d6e4ff', sk: '#dca57a', h: '#2b2b2b', st: 'short', sh: '#2f80ff', p: 0.7 } },
  sections: [
    { t: 'Getting started', ts: 'පටන් ගමු', sub: 'Order at a cafe', subs: 'කැෆේ එකක ඇණවුම් කරන්න', lv: 1, units: [U] },
    { t: 'Talk about yourself', ts: 'ඔබ ගැන කතා කරන්න', sub: 'Home and people', subs: 'ගෙදර සහ මිනිස්සු', lv: 2, units: [{ ...U, id: 'clothes', t: 'Find clothing items', lv: 3 }] }]
};
const clone = x => structuredClone(x);

test('four lessons per unit', () => assert.deepEqual(LESSONS.map(x => x[0]), ['Words', 'Story', 'Listen', 'Talk']));
test('sizes per level', () => {
  assert.deepEqual(SIZES.beginner, { story: [6, 8], qs: 3, scene: [4, 6], turns: [3, 4], min: 3 });
  assert.equal(SIZES.intermediate.min, 12); assert.equal(SIZES.advanced.min, 30); assert.deepEqual(SIZES.advanced.story, [14, 18]);
});
test('units come in course order with their level', () => {
  assert.deepEqual(units(F).map(x => [x.s, x.u, x.unit.id, x.lv]), [[0, 0, 'hello', 1], [1, 0, 'clothes', 3]]);
});
test('ids use the unit slug, so adding a unit keeps old ids', () => {
  assert.equal(lessonId(F, U, 2), 'b.hello.2');
  const before = lessonIds(F), F2 = clone(F); F2.sections[0].units.unshift({ ...clone(U), id: 'new' });
  assert.equal(before.length, 8);
  assert.ok(before.every(id => lessonIds(F2).includes(id)));
});
test('next lesson walks in order and is null when all done', () => {
  assert.equal(nextLesson(F, []), 'b.hello.0'); assert.equal(nextLesson(F, ['b.hello.0']), 'b.hello.1');
  assert.equal(nextLesson(F, ['b.hello.0', 'b.hello.1', 'b.hello.2', 'b.hello.3']), 'b.clothes.0');
  assert.equal(nextLesson(F, lessonIds(F)), null);
});
test('find a lesson by id', () => {
  const f = findLesson(F, 'b.clothes.3'); assert.equal(f.unit.id, 'clothes'); assert.equal(f.l, 3); assert.equal(f.s, 1); assert.equal(f.lv, 3);
  assert.equal(findLesson(F, 'b.nope.0'), null); assert.equal(findLesson(F, 'i.hello.0'), null);
});
test('label for the sheet', () => {
  assert.equal(lessonLabel(F, 'b.hello.1'), 'General · Beginner · S1 U1 Hello and goodbye · Story');
  assert.equal(lessonLabel(F, 'b.hello.3', 'Write'), 'General · Beginner · S1 U1 Hello and goodbye · Write');
  assert.equal(lessonLabel(F, 'b.clothes.2'), 'General · Beginner · S2 U1 Find clothing items · Listen');
});
test('words lesson: 8 items of the nanny app kinds', () => {
  const it = wordItems(U); assert.equal(it.length, 8);
  assert.ok(it.every(x => ['meaning', 'listen', 'pairs'].includes(x.t)));
  for (const x of it.filter(x => x.opts)) assert.ok(x.opts.includes(x.ans));
});
test('story: every line, with each question after its line', () => {
  const it = storyItems(U);
  assert.equal(it.filter(x => x.t === 'line').length, 6); assert.equal(it.filter(x => x.t === 'pick').length, 3);
  assert.equal(it[U.story.qs[0].after + 1].t, 'pick');
  assert.equal(it[it.length - 1].t, 'pick'); /* the last question follows the last line */
  const p = it.find(x => x.t === 'pick'); assert.equal(p.ans, 'Tom'); assert.deepEqual([...p.opts].sort(), ['Mia', 'Sam', 'Tom']);
});
test('scene: the scene, its questions, then a heard sentence to build', () => {
  const it = sceneItems(U, true);
  assert.equal(it[0].t, 'scene'); assert.equal(it[0].play, true); assert.equal(it[0].lines.length, 4);
  assert.equal(it.filter(x => x.t === 'pick').length, 3);
  const hb = it.find(x => x.t === 'hearbuild');
  assert.deepEqual(hb.tg, ['I', 'am', 'fine', 'thank', 'you']); assert.equal(hb.who, 'mia');
  assert.ok(hb.tiles.length >= hb.tg.length); assert.deepEqual(hb.b, []);
});
test('without speech the scene shows its text and drops the heard build', () => {
  const it = sceneItems(U, false); assert.equal(it[0].play, false); assert.ok(!it.some(x => x.t === 'hearbuild'));
});
test('checkCourse passes a valid course', () => assert.deepEqual(checkCourse(F), []));
test('checkCourse names a missing Sinhala line', () => {
  const bad = clone(F); bad.sections[0].units[0].story.lines[0].si = '';
  assert.ok(checkCourse(bad).some(p => /hello/.test(p) && /Sinhala/.test(p)));
});
test('checkCourse catches wrong sizes, unknown speakers, bad keys and duplicate ids', () => {
  const c = clone(F); const u = c.sections[0].units[0];
  u.story.lines.pop(); u.story.lines.pop();          /* 4 lines: too few for Beginner */
  u.scene.lines[0].who = 'zed';                       /* not in the cast */
  u.write.k = ['Hello', 'three'];                     /* capital letter, number word */
  u.w.pop();                                          /* 9 words */
  c.sections[1].units[0].id = 'hello';                /* duplicate id */
  const p = checkCourse(c).join('\n');
  for (const re of [/story/, /zed/, /key/i, /words/, /duplicate/i]) assert.match(p, re);
});
test('checkCourse checks that example answers pass their own graders', () => {
  const c = clone(F); c.sections[0].units[0].write.a = 'Hi.';
  c.sections[0].units[0].call.turns[0].a = 'Yes.';
  const p = checkCourse(c).join('\n'); assert.match(p, /write/); assert.match(p, /turn 1/);
});
test('checkCourse: a right answer is never also a wrong option, and questions sit inside the story', () => {
  const c = clone(F); const u = c.sections[0].units[0];
  u.story.qs[0].no = ['Tom', 'Sam']; u.story.qs[1].after = 9; u.scene.hear = 7;
  const p = checkCourse(c).join('\n'); assert.match(p, /also a wrong/); assert.match(p, /after/); assert.match(p, /hear/);
});

test('wordItems without speech: no "tap what you hear" items, still 8 items', () => {
  const quiet = wordItems(U, false), loud = wordItems(U, true);
  assert.equal(quiet.length, 8);
  assert.equal(quiet.filter(x => x.t === 'listen').length, 0);
  assert.equal(quiet.filter(x => x.t === 'meaning').length, 7);
  assert.equal(loud.filter(x => x.t === 'listen').length, 3);
});
