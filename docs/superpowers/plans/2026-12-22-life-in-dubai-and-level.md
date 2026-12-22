# Life in Dubai + English level Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add Part 4 · Life in Dubai (7 sections × 3 topics + 7 calls), an estimated English level (placement check + accuracy) with a home card and a sheet column, Part tabs, and an emergency card.

**Architecture:** Everything stays in the single file `interview-practice/index.html`. New pure logic and new content go between the `/* PURE:START */` and `/* PURE:END */` markers so `node --test` can load them; the app wiring (rendering, storage, click handling) stays outside. Part 4 topics are ordinary units appended to `SRC`, grouped by a `LIFE` section list; section calls are ordinary entries in `CALLS`.

**Tech Stack:** Plain HTML/CSS/JS, Web Speech API, localStorage, Google Apps Script (`progress-sheet.gs`), Node 26 `node:test`.

**Spec:** `docs/superpowers/specs/2026-12-22-life-in-dubai-and-level-design.md`

## Global Constraints

- Test command (whole suite): `node --test "interview-practice/tests/*.test.mjs"` (Node 26 rejects a directory argument).
- Every learner-facing English line has a Sinhala line. American English, short polite sentences, `{name}` for her name.
- Key words `k`: 1–4 per line, lowercase, no number words (the phone writes digits).
- Never claim an official score: level text always says "estimate" / "about". Card IELTS text: Pre-A1 and A1 → "not on the IELTS scale yet"; A2 → "about IELTS 3–3.5"; B1 → "about IELTS 4–5". TOEFL only on the "What does my level mean?" panel: B1 → "about TOEFL iBT 42–71", below B1 → "below the TOEFL range".
- Levels: index 0 Pre-A1, 1 A1, 2 A2, 3 B1. B1 is the top.
- Shown level never goes down; the sheet gets the honest current estimate.
- Dubai facts (checked on u.ae / rta.ae): 999 police, 998 ambulance, 997 fire; Nol card — tap in and tap out, top up at a machine or ticket office; residence visa needs a medical fitness test, then Emirates ID fingerprints and photo at a typing center. Prices in dirhams (AED). No brand names of private businesses.
- Emergency address is a fill-in template only: "The address is villa ___, street ___, area ___." No real address stored anywhere. Practice dialogues use made-up details.
- Parts 1–3 content unchanged (adding an `lv` field to calls c0–c4 is allowed).
- Nothing personal beyond what the app already sends goes to the sheet.

## Review Focus

1. A brand-new user (no answers, no placement): the card offers "Find your level", rows send an empty Level, nothing crashes.
2. Retried items ("again" copies), self-graded Speak items and pairs never count toward the level.
3. Quitting the placement check halfway changes nothing; retaking it lower never lowers the shown level.
4. An existing user upgrading: old `done` ids still count, the sheet that already has an 11-column header gets the Level header, old outbox rows without `level` still send.
5. Call ids past `c9` (`c10`, `c11`) are recognized everywhere (start, names, ordering).

---

### Task 1: Level engine

**Files:**
- Modify: `interview-practice/index.html` (inside PURE, after `speakTimeout`)
- Create: `interview-practice/tests/level.test.mjs`

**Interfaces:**
- Produces (all pure):
  - `LEVELS = ['Pre-A1','A1','A2','B1']`
  - `levelOf(ans: {lv:1|2|3, ok:boolean}[], place: number|null) -> number|null`
  - `levelProgress(ans, level: number) -> number` (0..1, toward `level+1`; 1 at B1)
  - `shownLevel(prev: number|null, est: number|null) -> number|null`
  - `placementLevel(res: {lv, ok}[]) -> number`
  - `itemLevel(unitLv: number, lessonIdx: number) -> number`
  - `scoreOf(item: {t, again?}, ok: boolean, lv: number) -> {lv, ok}|null`
  - `ieltsText(level) -> string`, `toeflText(level) -> string`

- [ ] **Step 1: Write the failing tests** in `tests/level.test.mjs`. Load PURE the same way `calls.test.mjs` does (copy its loader, return the names above).

```js
const A = (lv, ok, n) => Array.from({ length: n }, () => ({ lv, ok }));
test('no data and no placement gives no level', () => { assert.equal(levelOf([], null), null); });
test('placement alone sets the level', () => { assert.equal(levelOf([], 2), 2); assert.equal(levelOf([], 0), 0); });
test('enough good answers at a level pass it', () => {
  assert.equal(levelOf([...A(1, true, 8), ...A(2, true, 8)], null), 2);
});
test('enough weak answers at a level fail it, whatever the placement says', () => {
  assert.equal(levelOf([...A(1, true, 8), ...A(2, false, 8)], 3), 1);
});
test('a level needs every level below it', () => { assert.equal(levelOf(A(3, true, 8), null), 0); });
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
  assert.equal(levelProgress(A(3, true, 1), 3), 1);
});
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
test('word lessons count one level lower', () => {
  assert.equal(itemLevel(2, 0), 1); assert.equal(itemLevel(1, 0), 1); assert.equal(itemLevel(3, 1), 3); assert.equal(itemLevel(3, 2), 3);
});
test('speak items, pairs and retries do not count', () => {
  assert.equal(scoreOf({ t: 'speak' }, true, 2), null);
  assert.equal(scoreOf({ t: 'pairs' }, true, 2), null);
  assert.equal(scoreOf({ t: 'reply', again: true }, false, 2), null);
  assert.deepEqual(scoreOf({ t: 'reply' }, 0, 2), { lv: 2, ok: false });
});
test('IELTS and TOEFL wording is always approximate', () => {
  assert.equal(ieltsText(0), 'not on the IELTS scale yet'); assert.equal(ieltsText(1), 'not on the IELTS scale yet');
  assert.equal(ieltsText(2), 'about IELTS 3–3.5'); assert.equal(ieltsText(3), 'about IELTS 4–5');
  assert.equal(toeflText(3), 'about TOEFL iBT 42–71'); assert.equal(toeflText(2), 'below the TOEFL range');
});
```

- [ ] **Step 2: Run, expect FAIL** — `node --test "interview-practice/tests/*.test.mjs"` → level tests fail with "levelOf is not a function" (or undefined); the 12 existing tests pass.

- [ ] **Step 3: Implement** in PURE. Constants `WINDOW = 60, MIN_N = 8, PASS = 0.7`. `levelOf`: `null` when `ans` is empty and `place == null`; take the last `WINDOW` answers; `passed(L)` = (count at L ≥ `MIN_N`) ? (accuracy at L ≥ `PASS`) : (`place != null && place >= L`); result is the highest `L` in 1..3 with `passed(1..L)` all true, else 0. `levelProgress(ans, level)`: `level >= 3` → 1; else over the last `WINDOW` answers at `level+1`: `n === 0` → 0, else `Math.min(1, n / MIN_N) * Math.min(1, acc / PASS)` rounded to 2 decimals. `placementLevel`: highest `L` with accuracy ≥ 2/3 at every level 1..L (a level with no items fails). `itemLevel`: lesson 0 → `max(1, unitLv - 1)`, else `unitLv`. `scoreOf`: `null` for `t` of `speak` or `pairs` or `again`, else `{ lv, ok: !!ok }`.

- [ ] **Step 4: Run, expect PASS** — whole suite green (12 + 13).

- [ ] **Step 5: Commit** — `git add -- interview-practice/index.html interview-practice/tests/level.test.mjs && git commit -m "Estimate an English level from her answers"`

---

### Task 2: Part 4 structure, shared helpers, sections 1–2

**Files:**
- Modify: `interview-practice/index.html`
- Create: `interview-practice/tests/life.test.mjs`

**Interfaces:**
- Consumes: `gradeSpoken`, `CALLS` (existing code).
- Produces (pure, inside PURE):
  - Move the `/* PURE:START */` marker (and its comment line) up so `feedbackFor` is inside PURE (it uses nothing outside).
  - `buildSentence(a: string) -> string` — the sentence `mk.build` uses (the existing `clip` logic: first sentence without `_` that is 3–12 words, or a comma-cut start of 4+ words; `''` if none). `mk.build` calls it instead of its inline logic; behavior unchanged.
  - `isCall = id => /^c\d+$/.test(id)` moved into PURE (fixes c10+).
  - `LIFE: {t, ts, tip:[en,si], call: callId, topics: Unit[]}[]` — a Unit is the SRC unit shape plus `lv: 2|3`.
  - `CALLS` entries gain `lv`: c0 3, c1 2, c2 2, c3 3, c4 3. New calls carry `lv` too.
  - New `CAST` entries (outside PURE, face fields like the existing ones), added as each task needs them: `imran` Taxi driver, `hana` Ticket office, `noor` Pharmacist, `joseph` Exchange clerk, `ali` Building guard, `rosa` Nurse, `maya` Typing center, `amb` "998" Ambulance line, `pol` "999" Police.

- [ ] **Step 1: Write the failing tests** in `tests/life.test.mjs` (same loader; return `LIFE, CALLS, feedbackFor, gradeSpoken, buildSentence, isCall`). The shape tests loop over whatever sections exist, so Tasks 3–4 add content without new tests.

```js
const fill = s => s.split('{name}').join('Avishka');
const NUMBER_WORDS = /\b(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|twenty|thirty|hundred)\b/;
test('isCall knows two-digit calls', () => { assert.equal(isCall('c11'), true); assert.equal(isCall('c'), false); assert.equal(isCall('1-0'), false); });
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
    for (const t of c.turns) assert.ok(gradeSpoken(fill(t.a), t.k).good, c.id + ': ' + t.a);
  }
});
test('the first five calls keep their order and gain a level', () => {
  assert.deepEqual(CALLS.slice(0, 5).map(c => [c.id, c.lv]), [['c0', 3], ['c1', 2], ['c2', 2], ['c3', 3], ['c4', 3]]);
});
test('Life sections so far', () => {
  assert.deepEqual(LIFE.map(s => s.t).slice(0, 2), ['Shopping', 'Getting around']);
});
```

- [ ] **Step 2: Run, expect FAIL** — `LIFE`/`buildSentence`/`isCall` undefined.

- [ ] **Step 3: Implement** the helpers above, `lv` on c0–c4, and sections 1–2 with their calls. Content (lines of 6, words of 10 per topic; who from CAST):
  - **Shopping** — call `c5` "At the supermarket" (who `sam`, lv 2).
    - Supermarket (lv 2): asking where something is, do you have…, a bag, is it fresh, finding the size, thank you.
    - Prices and paying (lv 2): how much, cash or card, the change, the receipt, too expensive, a cheaper one.
    - Returning something (lv 3): it is broken, the wrong size, I have the receipt, an exchange, a refund, asking for the manager.
  - **Getting around** — call `c6` "Taxi ride" (who `imran`, lv 2).
    - Taxi (lv 2, `imran`): where to, the address with a landmark, which way, stop here, how much, keep the change.
    - Metro and bus (lv 2, `hana`, `joe`): buying a Nol card, topping it up, which line, which stop, tap in and tap out, the card does not work.
    - Directions and being late (lv 3): excuse me, where is…, how far, I am lost, I am late because of traffic, telling Sarah she will be late.

- [ ] **Step 4: Run, expect PASS** — whole suite green.

- [ ] **Step 5: Commit** — `git commit -m "Add Life in Dubai: shopping and getting around"`

---

### Task 3: Sections 3–5

**Files:** Modify `interview-practice/index.html` (LIFE, CALLS, CAST). Tests: Task 2's shape tests; update `Life sections so far` to the first 5 titles.

**Interfaces:** Consumes `LIFE`, `CALLS`, `CAST` shapes from Task 2. Produces sections 3–5 and calls `c7`–`c9`.

- [ ] **Step 1: Update the test** — `assert.deepEqual(LIFE.map(s => s.t).slice(0, 5), ['Shopping','Getting around','Health','Money and phone','Living with the family'])`.
- [ ] **Step 2: Run, expect FAIL** on that test.
- [ ] **Step 3: Write the content:**
  - **Health** — call `c7` "At the pharmacy" (`noor`, lv 2).
    - Pharmacy (lv 2, `noor`): something for a cold, a headache, how often to take it, before or after food, allergies, thank you.
    - Seeing a doctor (lv 3, `patel`): booking a time, where it hurts, since when, fever, what to do, coming back.
    - Telling the family I am sick (lv 2, `sarah`): I don't feel well, I have a fever, can I see a doctor, I will rest, I can work tomorrow, sorry.
  - **Money and phone** — call `c8` "Sending money home" (`joseph`, lv 3).
    - Phone and data (lv 2, `sam`): a SIM card, top-up, data, my passport, it does not work, how much.
    - Sending money home (lv 3, `joseph`): to Sri Lanka, how much in dirhams, the fee, the rate, the name of the person, the receipt. No real numbers.
    - Bank and ATM (lv 3, `joseph`): my salary, check the balance, the card is stuck, the PIN is secret, a new card, opening hours.
  - **Living with the family** — call `c9` "Asking about my day off" (`sarah`, lv 3).
    - My room and what I need (lv 2, `sarah`): my room, towels, a problem with the AC, can I have…, thank you, where to put things.
    - Day off and time (lv 3, `sarah`/`david`): which day is my day off, what time I finish, can I visit my sisters, coming back time, calling home, asking politely.
    - The building guard and neighbors (lv 2, `ali`): good morning, the lift, a delivery, my name and the family's flat, the park, thank you.
- [ ] **Step 4: Run, expect PASS.**
- [ ] **Step 5: Commit** — `git commit -m "Add Life in Dubai: health, money and phone, living with the family"`

---

### Task 4: Sections 6–7, emergency card text, placement items

**Files:** Modify `interview-practice/index.html` (LIFE, CALLS, CAST, new `EMERGENCY` and `PLACE` in PURE). Tests: `tests/life.test.mjs`.

**Interfaces:**
- Produces:
  - Sections 6–7 and calls `c10`, `c11`.
  - `EMERGENCY = { nums: [['999','Police','පොලීසිය'],['998','Ambulance','ගිලන් රථය'],['997','Fire','ගිනි නිවීම']], lines: [[en, si] × 4] }` — what happened, the address template, a child is hurt, please come quickly.
  - `PLACE`: 10 lesson items in the lesson-item shape (`meaning`/`listen`/`reply`/`qmean`/`write`), each with `lv`: 3 at lv 1, 4 at lv 2, 3 at lv 3. Choice items carry `ans` and `opts` (ans in opts, 3–4 opts). Exactly one `write` item (lv 3) with `item: {a, k}`. Words and lines new, not copied from units.
  - Plan decision against the spec: the spec's "one spoken answer" becomes this typed `write` item, because spoken answers in lessons are self-graded (always correct) and could not move the level. Ledger it as a ruling.

- [ ] **Step 1: Write the failing tests** (add `EMERGENCY, PLACE` to the loader):

```js
test('all seven sections', () => {
  assert.deepEqual(LIFE.map(s => s.t), ['Shopping','Getting around','Health','Money and phone','Living with the family','Papers and visa','Emergencies']);
  assert.deepEqual(LIFE.map(s => s.call), ['c5','c6','c7','c8','c9','c10','c11']);
});
test('emergency card has the UAE numbers and a fill-in address', () => {
  assert.deepEqual(EMERGENCY.nums.map(n => n[0]), ['999', '998', '997']);
  assert.equal(EMERGENCY.lines.length, 4);
  assert.ok(EMERGENCY.lines.some(([en]) => en.includes('villa ___') && en.includes('street ___') && en.includes('area ___')));
  assert.ok(EMERGENCY.lines.every(([en, si]) => en && si));
});
test('placement check: ten items, 3 / 4 / 3 by level', () => {
  assert.equal(PLACE.length, 10);
  assert.deepEqual([1, 2, 3].map(l => PLACE.filter(p => p.lv === l).length), [3, 4, 3]);
  for (const p of PLACE) if (p.opts) assert.ok(p.opts.includes(p.ans) && p.opts.length >= 3, JSON.stringify(p));
  const w = PLACE.filter(p => p.t === 'write');
  assert.equal(w.length, 1); assert.equal(w[0].lv, 3); assert.ok(feedbackFor(w[0].item.a, w[0].item).ok);
});
test('no real address anywhere in Life content', () => {
  const all = JSON.stringify(LIFE.slice(5)) + JSON.stringify(CALLS.filter(c => c.id === 'c10' || c.id === 'c11'));
  assert.ok(!/\b\d{3,}\b/.test(all.replace(/\b99[789]\b/g, '')), 'papers and emergencies: no long numbers except 999/998/997');
});
```

- [ ] **Step 2: Run, expect FAIL.**
- [ ] **Step 3: Write the content:**
  - **Papers and visa** — call `c10` "At the typing center" (`maya`, lv 3).
    - The medical test (lv 2, `rosa`): my appointment, my passport and visa paper, waiting, the blood test, the X-ray, when are the results.
    - Emirates ID fingerprints and photo (lv 2, `maya`): I am here for my Emirates ID, fingerprints, look at the camera, sign here, how long, thank you.
    - Forms at the typing center (lv 3, `maya`): spelling her name letter by letter, the passport copy (no passport number in the text), the sponsor's name, checking the form, signing, paying.
  - **Emergencies** — call `c11` "Calling 998" (`amb`, lv 3).
    - Calling for help (lv 3, `amb`): what happened, the address (template, made-up details), is he breathing, stay with him, the door, please come quickly.
    - A lost child or lost phone (lv 3, `pol`, `ali`): I can't find the child, what he is wearing, where I saw him last, my phone is lost, please help, call the parents.
    - A small accident at home (lv 2, `sarah`, `max`): he fell, a small cut, I washed it, a plaster, he is okay now, I will tell you everything.
- [ ] **Step 4: Run, expect PASS.**
- [ ] **Step 5: Commit** — `git commit -m "Add Life in Dubai: papers, emergencies, emergency card and placement check"`

---

### Task 5: Level wiring — answers, placement run, level card, sheet column

**Files:**
- Modify: `interview-practice/index.html`, `interview-practice/progress-sheet.gs`
- Test: browser checks (wiring is DOM/storage), plus the existing suite.

**Interfaces:**
- Consumes: Task 1 functions; `PLACE`; `CALLS[].lv`; `LIFE[].topics[].lv`.
- Produces:
  - `P.ans` (`store 'ans'`, last 200 `{lv, ok}`), `P.place` (`number|null`), `P.lvShown` (`number|null`).
  - `unitLv(u)`: units 0–4 → 1, 5–9 → 2, mock (u < 0) → 2, Life units → their `lv`.
  - `estimate()` = `levelOf(P.ans, P.place)`; `refreshLevel()` sets `P.lvShown = shownLevel(P.lvShown, estimate())` and saves.
  - Every `track()` row carries `level: estimate() == null ? '' : LEVELS[estimate()]`.

- [ ] **Step 1: Record answers.** In `check()`, after `ok` is known and not for placement: `const sc = scoreOf(e, ok, itemLevel(unitLv(s.u), s.l))`; push when not null. In `gotAnswer`, when a turn is graded (good, or weak on the last try): push `{ lv: callOf().lv, ok: good }`. Call `refreshLevel()` in `finish()` and `endCall()` before the row is sent.
- [ ] **Step 2: Placement run.** `startLesson('p')` builds `S.les` from `withName(PLACE)` (shuffled order within the 3 level groups kept A1 → A2 → B1), `hearts: Infinity`; hearts hidden in the top bar; no "again" copies for `'p'`; each answer kept in `s.res` as `{lv, ok}`. `finish()` for `'p'`: `P.place = placementLevel(s.res)`, `refreshLevel()`, no XP and no `done` entry; row `lesson: 'Placement check'`, `result: 'Placement: ' + LEVELS[P.place]`; end screen shows "Your level: X" with `ieltsText`. Quitting midway changes nothing. `report()`/`nodeName` handle `'p'`.
- [ ] **Step 3: Level card** at the top of home (under the hero): `P.place == null` → "Find your level · 5 minutes" button (`data-act="start" data-v="p"`), Sinhala line. Otherwise: "Your English level: {LEVELS[P.lvShown]} · {ieltsText} (estimate)", bar = `levelProgress(P.ans, P.lvShown)`, a plain line of what the next level means (A1 "simple words and phrases", A2 "short everyday talks", B1 "most daily situations and work talk") with Sinhala, at B1 "Ready for a real English class or test", plus "What does my level mean?" (toggles a panel listing the 4 levels with `ieltsText`/`toeflText` and the line "This is an estimate from your practice, not an official score") and "Check again" (`data-v="p"`).
- [ ] **Step 4: Sheet script.** `HEADERS` gains `'Level'`; rows map `r.level || ''`; on each post, if the sheet already has rows and cell (1, 12) is not `'Level'`, write `HEADERS` into row 1.
- [ ] **Step 5: Browser checks** (local server; first stub `fetch` to the Apps Script URL and `speechSynthesis.speak`, as in the call checks):
  - New user → card shows "Find your level"; finish Unit 1 · Words (7 countable items, under 8) → its row has `level: ''`.
  - Run the placement answering all correctly → "Your level: B1", row "Placement: B1", no XP change, `p` not in done.
  - Quit the placement halfway → `P.place` unchanged.
  - Retake answering all wrong → `P.place` 0, card still shows B1.
  - A retried wrong item and a Speak item add nothing to `P.ans`.
  - Run the suite: green.
- [ ] **Step 6: Commit** — `git commit -m "Show her estimated English level and send it to the sheet"`

---

### Task 6: Navigation, Part 4 screens, emergency card, release

**Files:** Modify `interview-practice/index.html`, `interview-practice/sw.js` (`nanny-english-v6`), `interview-practice/README.md`.

**Interfaces:**
- Consumes: `LIFE`, `EMERGENCY`, `isCall`, Task 5 card.
- Produces:
  - After PURE: `LIFE_U0 = SRC.length; SRC.push(...LIFE.flatMap(s => s.topics))` (before `applyName`); `secOf(u)` → section index or −1; `SC` section colors (7 pairs, in the app palette); `colorOf(u)` uses `SC` for Life units; `renderBook` uses `colorOf(u)` instead of `UC[u]`.
  - `ORDER = [...part1 units, 'm', ...part2 units, 'c0'…'c4', ...LIFE.flatMap(s => [...its unit nodes, s.call])]`; `NODES = ORDER.filter(id => !isCall(id))`; `nextNode = () => ORDER.find(id => !P.done.includes(id)) || 'm'`.
  - `unitTitle(u)`: Parts 1–2 "Unit n · t"; Life "Section · Topic"; used by the unit header, `nodeName`, `report()`, progress and phrasebook.
  - `S.tab` ∈ `job | work | calls | life`, default = the tab holding `nextNode()`; `S.open` = open Life section (default: the one holding `nextNode()`).

- [ ] **Step 1: Tabs.** Home shows hero, level card, then a tab bar (Get the job · On the job · Calls · Life in Dubai, each with Sinhala when on) and only the chosen Part. `data-act="tab"` switches; the hero "Continue" still starts `nextNode()`.
- [ ] **Step 2: Life in Dubai tab.** One card per section: section title + Sinhala, faces of its cast, "n / 10 done" (9 lesson nodes + call), a check when all done. Tapping toggles `S.open`; the open card shows its 3 topics (unit header with `unitTitle` + the 3 nodes, as Parts 1–2) and its call card (same markup as Part 3). Finished sections are folded unless opened.
- [ ] **Step 3: Part 3 list** shows only `CL.slice(0, 5)`. Progress page: a "My English level" line (or "Not checked yet"), Life sections in the Units list with their dots, all 12 calls in the calls list.
- [ ] **Step 4: Emergency card** at the top of the Phrasebook: the three numbers (big, `tel:` links), the four lines with speaker buttons and Sinhala. Then the units, now including Life topics under their section names.
- [ ] **Step 5: Release bits.** `sw.js` cache `nanny-english-v6`; README: a "Life in Dubai and English level" section (what it is, the level is an estimate, the Level column needs the updated sheet script and a new deployment version).
- [ ] **Step 6: Browser checks** (stubs as in Task 5): tabs switch and open on the right Part; open a Life section, play one topic lesson and one Life call to the end; `c11` starts and names correctly; Continue walks into Part 4 once Parts 1–3 are done (set `P.done` accordingly); emergency card shows `tel:999`; mobile 375×812 screenshot of the Life tab and the level card; an old user's `done` list from before still shows Parts 1–3 as done. Suite green.
- [ ] **Step 7: Commit** — `git commit -m "Add Part tabs, Life in Dubai screens and the emergency card"`
