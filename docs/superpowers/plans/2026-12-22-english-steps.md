# English Steps Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A new home-screen web app in `english/`: a level picker (Beginner / Intermediate / Advanced) → sections → units, with 2 sections × 5 units per level. Each unit has 4 lessons (Words, Story, Listen, Talk + Write) that cover reading, listening, speaking and writing, with Sinhala help, a level estimate up to B2, and rows sent to the family sheet.

**Architecture:** `english/index.html` holds the engine and UI. Its testable logic sits between `/* PURE:START */` and `/* PURE:END */`, copied from `interview-practice/index.html` where it is unchanged. Content lives in one script per level (`english/levels/{beginner,intermediate,advanced}.js`), each assigning one course object to `globalThis.STEPS[id]`. The page loads all three with plain `<script>` tags before the main script. Tests load PURE and the level files with `new Function`, as the nanny app's tests do.

**Tech Stack:** Plain HTML/CSS/JS, Web Speech API (speechSynthesis + SpeechRecognition), localStorage, service worker, Node 26 `node:test`.

**Spec:** `docs/superpowers/specs/2026-12-22-english-steps-design.md`

## Global Constraints

- Nothing under `interview-practice/` changes. `node --test "interview-practice/tests/*.test.mjs"` still passes untouched.
- New suite: `node --test "english/tests/*.test.mjs"` (Node 26 rejects a directory argument).
- localStorage prefix `es1.`. Service-worker cache `english-steps-v1`; `activate` deletes only keys starting `english-steps-` that aren't current.
- `TRACK_URL` is the nanny app's, copied verbatim. Rows have the same 12 fields as the nanny app's `report()` / `callRow()` rows: `time, name, lesson, result, correct, mistakes, xp, totalXp, streak, tricky, device, level`. `lesson` always starts `General · `.
- Lesson label format: `General · <Level> · S<n> U<n> <unit title> · <Words|Story|Listen|Talk|Write>`; placement: `General · Placement check`.
- Every learner-facing English line has a Sinhala line. American English, short polite sentences, original characters only (no Duolingo names, owl, art or wording; Kiki may appear).
- Sinhala display per level: Beginner `si:'always'`, Intermediate `si:'shown'` (the existing toggle, default on), Advanced `si:'tap'` (hidden until the line is tapped).
- Per-level sizes: story lines 6–8 / 10–12 / 14–18; story and scene questions 3 / 4 / 5; scene lines 4–6 / 6–8 / 8–12; call turns 3–4 / 4–5 / 5–6; writing minimum words 3 / 12 / 30.
- Section `lv` tags: Beginner S1 1, S2 2; Intermediate S1 2, S2 3; Advanced S1 3, S2 4. A unit may override with its own `lv`.
- Levels: index 0 Pre-A1, 1 A1, 2 A2, 3 B1, 4 B2. B2 is the top. Card IELTS text: 0–1 "not on the IELTS scale yet", 2 "about IELTS 3–3.5", 3 "about IELTS 4–5", 4 "about IELTS 5.5–6.5". TOEFL only on the "What does my level mean?" panel: ≥4 "about TOEFL iBT 72–94", 3 "about TOEFL iBT 42–71", below "below the TOEFL range". Always "estimate" / "about".
- Shown level never goes down; the sheet gets the honest estimate.
- Hearts: 5 per lesson, not stored. A wrong graded choice (meaning, listen, pick, build, hearbuild) costs 1. Calls and writing never cost a heart.
- Key words `k`: 1–4 per item, lowercase, no number words.
- Commits end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. No push without the user's yes.
- Browser tests stub `fetch` for script.google.com and `speechSynthesis.speak`.

## Review Focus

1. **Curly apostrophes from phone keyboards** ("I’m", "don’t") in writing and typed call answers must count like "I'm". The test goes in Task 2.
2. **No speech synthesis** (some in-app browsers): a Listen lesson must still be doable. Show the transcript with a note instead of a Play button, and score its questions normally. The test (`sceneItems(unit, false)`) goes in Task 3.
3. **A level with every lesson done:** Continue must not crash or loop. `nextLesson` returns null and the course page says the level is complete. The test goes in Task 3.
4. **Adding a unit later** must not shift the ids of finished lessons. Ids come from the unit's `id` slug, not its position. The test goes in Task 3.
5. **Same phone as the nanny app:** no shared keys or caches. A test reads `sw.js` and `index.html` and checks the `es1.` prefix, the `english-steps-` cache filter, and that every level file is in the cache list. It goes in Task 9.

---

### Task 1: Shared test loader and the level engine to B2

**Files:**
- Create: `english/index.html` (minimal skeleton: `<!DOCTYPE html>`, `<div id="app">`, one `<script>` holding only the PURE block for now)
- Create: `english/tests/load.mjs`, `english/tests/level.test.mjs`

**Interfaces:**
- Produces `tests/load.mjs`:
  - `pure(names: string[]) -> object`: evaluates the PURE block of `english/index.html` and returns those names (undefined if missing)
  - `course(id: 'beginner'|'intermediate'|'advanced') -> object`: runs `english/levels/<id>.js` with a fresh `globalThis`-like object (`new Function('globalThis', src)(g)`) and returns `g.STEPS[id]`
  - `levelPath(id) -> URL` of that level file (tests use it with `existsSync` to skip levels not written yet)
- Produces (PURE): `LEVELS = ['Pre-A1','A1','A2','B1','B2']`, `TOP = 4`, plus the nanny app's `levelKnown, levelOf, levelProgress, shownLevel, afterPlacement, placementLevel, itemLevel, ieltsText, toeflText` with every `3` that means "top level" replaced by `TOP`, and `WINDOW = 60, MIN_N = 8, PASS = 0.7` unchanged.
- Produces `suggestCourse(level: number) -> 'beginner'|'intermediate'|'advanced'`: ≤1 → beginner, 2 → intermediate, ≥3 → advanced.
- Produces `scoreOf(item: {t, again?}, ok, lv) -> {lv, ok}|null`: null for `t` in `speak, pairs, line, scene` or `again`.

- [ ] **Step 1: Write the failing tests.** Copy every test in `interview-practice/tests/level.test.mjs` that has no B1-is-top assumption. Then add:

```js
test('five levels, B2 on top', () => assert.deepEqual(LEVELS, ['Pre-A1','A1','A2','B1','B2']));
test('B2 practice passes B2', () => assert.equal(levelOf([...A(3, true, 8), ...A(4, true, 8)], null), 4));
test('weak B2 practice caps a B2 placement at B1', () => assert.equal(levelOf([...A(3, true, 8), ...A(4, false, 8)], 4), 3));
test('progress is full at B2', () => assert.equal(levelProgress([], 4), 1));
test('placement reaches B2', () => assert.equal(placementLevel([1,2,3,4].flatMap(lv => A(lv, true, 3))), 4));
test('placement stops at the first weak level', () => assert.equal(placementLevel([...A(1,true,3), ...A(2,false,3), ...A(3,true,3)]), 1));
test('IELTS and TOEFL text for B2', () => { assert.equal(ieltsText(4), 'about IELTS 5.5–6.5'); assert.equal(toeflText(4), 'about TOEFL iBT 72–94'); assert.equal(toeflText(3), 'about TOEFL iBT 42–71'); assert.equal(toeflText(2), 'below the TOEFL range'); });
test('suggested course', () => { assert.deepEqual([0,1,2,3,4].map(suggestCourse), ['beginner','beginner','intermediate','advanced','advanced']); });
test('story lines and scenes do not count', () => { assert.equal(scoreOf({t:'line'}, true, 2), null); assert.equal(scoreOf({t:'scene'}, true, 2), null); assert.deepEqual(scoreOf({t:'pick'}, false, 2), {lv:2, ok:false}); });
```

- [ ] **Step 2:** Run `node --test "english/tests/*.test.mjs"`. Expected: FAIL (PURE markers or names missing).
- [ ] **Step 3:** Write the PURE block in `english/index.html` with the names above. Copy the logic from `interview-practice/index.html` lines 536–579 and generalize the top level to `TOP`.
- [ ] **Step 4:** Run the suite. Expected: PASS.
- [ ] **Step 5:** Commit `english/index.html english/tests/load.mjs english/tests/level.test.mjs` with "English Steps: level engine to B2".

### Task 2: Graders for speaking and writing

**Files:**
- Modify: `english/index.html` (PURE)
- Create: `english/tests/grade.test.mjs`

**Interfaces:**
- Produces (copied unchanged from the nanny app's PURE): `gradeSpoken(text, k)`, `gradeTurn(text, turn)`, `SAME`, `QWORDS`, `FILLERS`, `callStars(good, turns)`, `callXp(stars)`, `speakTimeout(text)`, `buildSentence(a)`.
- Produces `normText(s: string) -> string`: lowercases, turns `’ ‘ ʼ` into `'`, and replaces other non `[a-z0-9' ]` characters with spaces. `gradeSpoken` and `gradeWriting` both use it.
- Produces `gradeWriting(text: string, task: {k: string[]}, min: number) -> {ok: boolean, words: number, en: string, si: string}`:
  - fewer than `min` words → not ok, en `"A bit longer, please: write at least ${min} words."` (with Sinhala);
  - else at least `max(1, ceil(k.length/2))` key words used (word-boundary match, as `feedbackFor`) → ok, naming any missed words as "You could also use: …";
  - else not ok, "Nice try! Try to use: …".

- [ ] **Step 1: Write the failing tests.** Copy the grader tests from `interview-practice/tests/calls.test.mjs` (point the loader at `pure([...])`). Then add:

```js
test('curly apostrophes count', () => {
  assert.equal(gradeWriting('I’m happy to meet you today', { k: ["i'm", 'meet'] }, 3).ok, true);
  assert.deepEqual(gradeSpoken('I don’t like coffee', ["don't", 'coffee']).used, ["don't", 'coffee']);
});
test('too short for the level', () => {
  const g = gradeWriting('I like football and music', { k: ['like'] }, 12);
  assert.equal(g.ok, false); assert.equal(g.words, 5); assert.match(g.en, /at least 12 words/);
});
test('long enough with key words', () => assert.equal(gradeWriting('Hi Sam, this weekend I went to the beach with my sister and we swam.', { k: ['weekend', 'went'] }, 12).ok, true));
test('long enough but missing key words names them', () => {
  const g = gradeWriting('Hello my friend, I hope you are very well and happy today.', { k: ['weekend', 'went'] }, 12);
  assert.equal(g.ok, false); assert.match(g.en, /weekend, went/);
});
```

- [ ] **Step 2:** Run the suite. Expected: FAIL.
- [ ] **Step 3:** Copy the graders into PURE and add `normText` and `gradeWriting`. Before writing the length rule (what counts as a word, and whether one long sentence is enough at Advanced), the executor asks the user to fill in that part (a Learn-by-Doing TODO(human)).
- [ ] **Step 4:** Run the suite. Expected: PASS.
- [ ] **Step 5:** Commit with "English Steps: speaking and writing graders".

### Task 3: Course model and lesson builders

**Files:**
- Modify: `english/index.html` (PURE)
- Create: `english/tests/course.test.mjs` (holds its own small two-section fixture course written in the schema below)

**Content schema** (every level file follows it; `checkCourse` enforces it):

```js
(globalThis.STEPS = globalThis.STEPS || {}).beginner = {
  id: 'beginner', code: 'b', t: 'Beginner', ts: 'ආරම්භක', for: [en, si], si: 'always', min: 3, rate: 0.8,
  cast: { mia: { n, r, bg, sk, h, st, sh, p, glasses?, beard?, cap? } },      // same fields as the nanny app's CAST
  sections: [{ t, ts, sub, subs, lv, units: [{
    id: 'hello', t, ts, lv?, tip: [en, si],
    w: [[en, sound, si], …10],
    story: { t, ts, lines: [{ who, en, si }], qs: [{ after, q, qs, a, as, no: [wrong, wrong] }] },
    scene: { t, ts, lines: [{ who, en, si }], qs: [{ q, qs, a, as, no: [wrong, wrong] }], hear: lineIndex },
    call:  { who, tip, hi: [en, si], bye: [en, si], turns: [{ q, qs, a, as, k, good: [en, si], more: [en, si], alt?, ask? }] },
    write: { q, qs, a, as, k }
  }] }]
};
```

`after` is the story line index the question follows. `who` must be a key of `cast`. Speakers' names never appear in `k`.

**Interfaces:**
- Produces `LESSONS = [['Words','වචන'],['Story','කතාව'],['Listen','අහන්න'],['Talk','කතා කරන්න']]`
- Produces `SIZES = { beginner: {story:[6,8], qs:3, scene:[4,6], turns:[3,4], min:3}, intermediate: {story:[10,12], qs:4, scene:[6,8], turns:[4,5], min:12}, advanced: {story:[14,18], qs:5, scene:[8,12], turns:[5,6], min:30} }`
- Produces `units(course) -> {s: number, u: number, sec, unit, lv: number}[]` in course order; `lv = unit.lv ?? sec.lv`
- Produces `lessonId(course, unit, l) -> string` = `${course.code}.${unit.id}.${l}` (e.g. `b.hello.2`)
- Produces `lessonIds(course) -> string[]`, `nextLesson(course, done: string[]) -> string|null`, `findLesson(course, id) -> {s, u, sec, unit, lv, l}|null`
- Produces `lessonLabel(course, id, part?: 'Write') -> string`, e.g. `General · Beginner · S1 U3 Order a drink · Story`; with `part` the last segment is `Write`
- Produces `checkCourse(course) -> string[]`: problems as readable strings, empty when valid. It checks: the SIZES ranges for the course id; 10 words per unit; unique unit ids; every `who` in `cast`; every `en`/`q`/`a` has a non-empty Sinhala partner; `k` 1–4 lowercase items with no number words (`one…twenty`); `after` within the lines; `hear` within the scene; `a` not in `no`.
- Produces `wordItems(unit)`, `storyItems(unit)`, `sceneItems(unit, canSpeak: boolean)`:
  - `wordItems`: the nanny app's lesson 0 mix (`mk.meaning/listen/pairs`, copied into PURE with `shuffle`/`pick`)
  - `storyItems`: `{t:'line', who, en, si}` for each line, with `{t:'pick', who?, q, qs, ans: a, as, opts: shuffled [a, ...no]}` placed after line `after`
  - `sceneItems`: `[{t:'scene', lines, play: canSpeak}, ...qs as 'pick', {t:'hearbuild', en: lines[hear].en, who, tiles}]`. When `canSpeak` is false, the `hearbuild` is dropped and `scene.play` is false (the UI shows the transcript).

- [ ] **Step 1: Write the failing tests**, including:

```js
test('ids use the unit slug, so adding a unit keeps old ids', () => {
  const before = lessonIds(F); const F2 = structuredClone(F); F2.sections[0].units.unshift({ ...F.sections[0].units[0], id: 'new' });
  assert.ok(before.every(id => lessonIds(F2).includes(id)));
});
test('next lesson walks in order and is null when all done', () => {
  assert.equal(nextLesson(F, []), 'b.hello.0'); assert.equal(nextLesson(F, ['b.hello.0']), 'b.hello.1');
  assert.equal(nextLesson(F, lessonIds(F)), null);
});
test('label for the sheet', () => {
  assert.equal(lessonLabel(F, 'b.hello.1'), 'General · Beginner · S1 U1 Hello and goodbye · Story');
  assert.equal(lessonLabel(F, 'b.hello.3', 'Write'), 'General · Beginner · S1 U1 Hello and goodbye · Write');
});
test('story questions follow their line', () => { const it = storyItems(U); assert.equal(it[U.story.qs[0].after + 1].t, 'pick'); });
test('without speech the scene shows its text and drops the heard build', () => {
  const it = sceneItems(U, false); assert.equal(it[0].play, false); assert.ok(!it.some(x => x.t === 'hearbuild'));
});
test('checkCourse passes the fixture and names a missing Sinhala line', () => {
  assert.deepEqual(checkCourse(F), []); const bad = structuredClone(F); bad.sections[0].units[0].story.lines[0].si = '';
  assert.ok(checkCourse(bad).some(p => /Sinhala/.test(p)));
});
```

- [ ] **Step 2:** Run the suite. Expected: FAIL.
- [ ] **Step 3:** Implement the interfaces above in PURE.
- [ ] **Step 4:** Run the suite. Expected: PASS.
- [ ] **Step 5:** Commit with "English Steps: course model and lesson builders".

### Task 4: App shell, level picker, course page, Words lesson

**Files:**
- Modify: `english/index.html` (CSS, markup and the non-PURE script; `<script src="levels/…">` tags)
- Create: `english/levels/beginner.js` holding **one** valid unit (Beginner S1 U1 "Hello and goodbye"), so the shell has something to draw. Task 6 fills in the rest.
- Create: `english/manifest.webmanifest` (name "English Steps", short_name "English Steps", start_url and scope `./`, the nanny app's colors), icons `icon-180.png icon-192.png icon-512.png` (the nanny icons recolored or redrawn so the two are easy to tell apart)

**Interfaces:**
- Consumes everything from Tasks 1–3.
- Produces state `P` (stored with `es1.`): `name, course ('beginner'|'intermediate'|'advanced'|null), done: string[], xp, streak, best, last, day, ans: {lv, ok}[], place: number|null, lvShown, tricky, si: boolean`. Plus `es1.outbox` and `es1.dev`.
- Produces `track(row)` / `flush()` copied from the nanny app (adds `level`), `report(result)` building the 12-field row with `lessonLabel`.
- Produces views `welcome → pick → course → lesson`, and `S.les` with the same shape as the nanny app's.

- [ ] **Step 1:** Copy from the nanny app, outside PURE: speech (`pickVoice`, `speak` reading pitch from the current course's `cast`), `listen`, `ding`, `face`, `kiki`, the lesson screen (`renderLesson, exBody, footer, check, cont, finish, award, pairTap`) and the store, with prefix `es1.`. Drop everything nanny-specific (SRC, MOCK, LIFE, EMERGENCY, Parts tabs, `{name}` answers).
- [ ] **Step 2:** Level picker: three buttons, each with its `t`/`ts` and `for` line, plus "Not sure? 5-minute check" (it shows "Coming soon" until Task 7). The course page has a level chip (it reopens the picker), the level card, the Continue button (`nextLesson`, or "Level complete! · …" when null), and a section card per section with 4 nodes per unit. Finished sections fold away.
- [ ] **Step 3:** Words lesson = `wordItems(unit)` on the copied lesson screen. Finishing sends one row and marks `lessonId(...)` done. Story, Listen and Talk nodes show "Coming soon" until Tasks 5 and 6.
- [ ] **Step 4: Browser check.** Add `english` to `.claude/launch.json` (a static server on a free port, serving the repo root). Open `/english/`. Stub with `javascript_tool` before any lesson: `window.fetch = async () => new Response('')`, `speechSynthesis.speak = () => {}`. Expected: welcome → name → picker → Beginner course page with 1 unit. Words lesson plays through to the end. `localStorage` has `es1.done` = `["b.hello.0"]` and `es1.outbox` has 1 row whose `lesson` is `General · Beginner · S1 U1 Hello and goodbye · Words`. No console errors.
- [ ] **Step 5:** Run both suites. Expected: PASS. Commit with "English Steps: app shell, level picker and Words lesson".

### Task 5: Story, Listen and Talk + Write lessons

**Files:**
- Modify: `english/index.html`

**Interfaces:**
- Consumes `storyItems`, `sceneItems`, `gradeTurn`, `gradeWriting`, `callStars`, `callXp`, `lessonLabel`.
- Produces new item kinds on the lesson screen:
  - `line`: face, bubble, tap to hear, slow; Sinhala per `course.si` (`tap` shows a "සිංහල" button that reveals it). Continue only; not scored.
  - `pick`: multiple choice with an optional speaker; scored with `scoreOf`; costs a heart.
  - `scene`: Play and Slow buttons that speak each line in turn with its speaker's pitch, and can be replayed. The transcript stays hidden until the lesson's last question is answered; with `play:false` the transcript and the note "Your phone can't play sound here, so read it instead." (with Sinhala) are shown.
  - `hearbuild`: like `build`, but the sentence is heard (a speaker button), not shown.
- Produces the Talk lesson: the nanny app's call screen (`startCall … renderCall`, `ringTone`, `micTap`, `gotAnswer`, typing fallback), copied and fed `unit.call`. When the call ends, a `write` screen follows: `unit.write`, graded by `gradeWriting(text, write, course.min)`. It shows the feedback and the example answer. Two rows: the call row (`lessonLabel(...)`, stars in `result`, `tricky` "She said: …") and the write row (`lessonLabel(..., 'Write')`, `result` ok/try again, her text in `tricky`). XP: call as `callXp`, write +5 if ok. The Talk node is done once both have been sent.
- Level answers: every scored `pick`, `meaning`, `listen`, `build` and `hearbuild` adds `scoreOf(item, ok, itemLevel(lv, l))`; each call turn adds `{lv, ok: good}`; the write adds `{lv, ok}`.

- [ ] **Step 1:** Implement the item kinds and the Talk flow.
- [ ] **Step 2: Browser check** (stubs as in Task 4, plus `window.SpeechRecognition = undefined` to force typing). Expected: Story shows lines one at a time with questions after the right lines. Listen hides the text until the end, then shows it. With `speechSynthesis` deleted before load, Listen shows the transcript note. The Talk call accepts typed answers, then Write rejects a 2-word answer at Beginner (`min 3`) and accepts "Hello, nice to meet you." The outbox gains the Story, Listen, Talk and Write rows with the right labels. No console errors.
- [ ] **Step 3:** Run both suites. Expected: PASS. Commit with "English Steps: story, listen, talk and write lessons".

### Task 6: Beginner content (10 units)

**Files:**
- Modify: `english/levels/beginner.js`
- Create: `english/tests/content.test.mjs`

- [ ] **Step 1: Write the failing test:**

```js
for (const id of ['beginner', 'intermediate', 'advanced']) test(`${id} is complete and valid`, { skip: !existsSync(levelPath(id)) }, () => {
  const c = course(id); assert.deepEqual(checkCourse(c), []);
  assert.equal(c.sections.length, 2); c.sections.forEach(s => assert.equal(s.units.length, 5));
});
```

- [ ] **Step 2:** Run it. Expected: FAIL (Beginner has 1 unit).
- [ ] **Step 3:** Write all 10 units. S1 *Getting started · order at a cafe* (lv 1): `hello` Hello and goodbye · `numbers` Numbers and prices · `drink` Order a drink · `food` Order food · `pay` Pay and say thank you. S2 *Talk about yourself* (lv 2): `clothes` Find clothing items · `guests` Greet guests at home · `classmates` Greet new classmates · `jobs` Describe people's jobs · `home` Describe where you live. Prices in dollars, café items generic, no brand names.
- [ ] **Step 4:** Run both suites. Expected: PASS. Commit with "English Steps: Beginner content".

### Task 7: Placement check and level card

**Files:**
- Modify: `english/index.html` (PURE `PLACE`, the UI)
- Modify: `english/tests/level.test.mjs`

**Interfaces:**
- Produces `PLACE`: 12 items, 3 at each `lv` 1–4, mixing `meaning`, `listen`, `pick` (a 2–3 line read with a question, plus Sinhala for the question) and `build`. Speakers come from a small placement cast in PURE (`PCAST`).
- Produces the level card (as in the nanny app's `levelCard`, 5 levels, `NEXT_LV` lines for each step up to B2, and "Ready for a real IELTS class or test" at B2) and the "What does my level mean?" panel with TOEFL.

- [ ] **Step 1: Write the failing test:** `PLACE` has 12 items, 3 per lv 1–4, each with a Sinhala partner for every question, and every `opts` contains `ans`.
- [ ] **Step 2:** Run it. Expected: FAIL. Then implement `PLACE`.
- [ ] **Step 3:** UI: "Not sure? 5-minute check" (picker) and "Retake the check" (level card) run `PLACE` as a lesson with no hearts. At the end: `P.place = placementLevel(res)`, `P.lvShown = afterPlacement(...)`, then a screen "We suggest: Intermediate" (`suggestCourse`) with buttons for all three levels, the suggested one first. One sheet row: `General · Placement check`, `result` = the level name. Quitting halfway changes nothing.
- [ ] **Step 4: Browser check:** the check runs, a quit leaves `es1.place` unset, and finishing all items right suggests Advanced and shows B2 on the card. Run both suites (PASS). Commit with "English Steps: placement check and level card".

### Task 8: Intermediate and Advanced content (10 units each)

These two levels are independent and can be written in parallel (one subagent each, each touching only its own file).

**Files:**
- Create: `english/levels/intermediate.js`, `english/levels/advanced.js`
- Modify: `english/index.html` (the two `<script src>` tags)

- [ ] **Step 1:** Intermediate (`code:'i'`, `si:'shown'`, `min:12`, `rate:0.9`). S1 *Handle travel situations* (lv 2): `airport` At the airport · `hotel` Hotel check-in · `directions` Ask for directions · `transport` Taxi and bus · `wrong` When plans go wrong. S2 *Keep a conversation going* (lv 3): `hobbies` Discuss hobbies and interests · `weekend` Your weekend · `plans` Make plans with a friend · `cooking` Food and cooking · `advice` Give a friend advice. At least one story question per unit needs reading between the lines.
- [ ] **Step 2:** Advanced (`code:'a'`, `si:'tap'`, `min:30`, `rate:1`). S1 *Communicate at work* (lv 3): `interview` Job interview · `manager` Talk with your manager · `phone` Phone calls and messages · `customer` Help an unhappy customer · `email` Write a work email. S2 *Opinions and life stories* (lv 4): `opinion` Give your opinion politely · `agree` Agree and disagree · `news` Talk about a news story · `countries` Compare two countries · `lifestory` Tell a story from your life.
- [ ] **Step 3:** Run both suites. Expected: PASS, with `content.test.mjs` now running all three levels. Browser check: pick each level and play one full unit. Commit with "English Steps: Intermediate and Advanced content".

### Task 9: Offline, Sinhala review page, README

**Files:**
- Create: `english/sw.js`, `english/review.html`, `english/README.md`, `english/tests/app.test.mjs`
- Modify: `english/index.html` (register `sw.js` as the nanny app does, skipped when `window.claude`)

**Interfaces:**
- `sw.js`: the nanny app's network-first worker with `CACHE = "english-steps-v1"`. `ASSETS` = `./, index.html, review.html, manifest.webmanifest, levels/beginner.js, levels/intermediate.js, levels/advanced.js, icon-180.png, icon-192.png, icon-512.png`. The `activate` filter is `k.startsWith("english-steps-") && k !== CACHE`.
- `review.html`: loads the three level files and the PURE-free renderer. For each level → section → unit, it shows a two-column table (English | Sinhala) of the tip, words, story lines and questions with answers and wrong options, scene lines and questions, call hi/turns (q, a, good, more)/bye, and the writing task and example. Then the placement items. It has a print stylesheet and a "Back to the app" link. It sends nothing.

- [ ] **Step 1: Write the failing test** `app.test.mjs`:

```js
test('own storage and cache, nothing shared with the nanny app', () => {
  assert.match(html, /localStorage\.(get|set)Item\('es1\.'/); assert.doesNotMatch(html, /nip2\./);
  assert.match(sw, /const CACHE = "english-steps-v\d+"/); assert.match(sw, /k\.startsWith\("english-steps-"\) && k !== CACHE/);
});
test('every level file is loaded and cached', () => {
  for (const id of ['beginner','intermediate','advanced']) { assert.match(html, new RegExp(`src="levels/${id}\\.js"`)); assert.ok(sw.includes(`levels/${id}.js`)); }
});
```

- [ ] **Step 2:** Run it. Expected: FAIL. Then create `sw.js` and the registration.
- [ ] **Step 3:** Create `review.html`. Browser check: every unit of all three levels is listed and no Sinhala cell is empty.
- [ ] **Step 4:** `README.md`: what the app is, the link, how to install on iPhone and Android, the 4 lessons and 4 skills, the level estimate (separate from the nanny app's, "about IELTS"), the sheet rows ("General · …", same script, nothing to redeploy), how to add a unit (copy a unit object, new `id`, run the tests, bump `CACHE`), and the review page.
- [ ] **Step 5:** Run both suites (PASS). `git diff --stat main -- interview-practice` is empty. Commit with "English Steps: offline, Sinhala review page and README".

### Task 10: Final review, then ask about the Sinhala review and the push

- [ ] **Step 1:** Whole-branch review by a fresh reviewer on the most capable model, against the spec and this plan's Review Focus. Fix what it finds and re-run both suites.
- [ ] **Step 2:** Final browser pass with the stubs: a fresh profile, Beginner from welcome to one finished unit (all 4 lessons, 5 outbox rows); switch to Advanced and back (Beginner progress kept); offline reload serves the cached app.
- [ ] **Step 3:** Check that nothing personal is committed (`git show --stat` for the branch: only `english/` and `docs/` paths, no "Sister" folder).
- [ ] **Step 4:** Send the user the review page so they and the sisters can read the Sinhala. Apply their fixes. Then ask for the push.
