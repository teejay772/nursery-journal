# Video Calls Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add five scripted video calls to Nanny English. In each call a character asks
questions out loud, Avishka answers by voice (or by typing), and the app grades each answer
and the whole call.

**Architecture:** Everything stays in the single-file app `interview-practice/index.html`,
following its patterns: data arrays, pure helpers, `render*` functions writing innerHTML,
and one delegated click handler with `data-act`. The pure grading and scoring helpers sit
between `/* PURE:START */` and `/* PURE:END */` markers, so a Node test can load them
without a browser.

**Tech Stack:** plain HTML/CSS/JS, Web Speech API (`speechSynthesis`,
`SpeechRecognition`/`webkitSpeechRecognition`), Node 18+ for tests (`node --test`).

**Spec:** `docs/superpowers/specs/2026-12-20-video-calls-design.md`

## Global Constraints
- No hearts are lost in calls. A weak answer gets a follow-up and one retry.
- There is always a way to answer: typing when recognition is missing, denied or fails.
- Nothing is recorded or stored except the transcript text in the sheet row.
- The Google Sheet columns stay unchanged: the transcript goes in the `tricky` field,
  prefixed `She said: `.
- XP per call is 15, or 20 with 5 stars. Stars = round(5 × good turns ÷ turns). Call ids
  are `c0`-`c4`.
- "Good" means 3 or more words and at least half the key words (minimum one), the same
  threshold as `feedbackFor`.
- Bump the `CACHE` in `interview-practice/sw.js` to `nanny-english-v5`.

## Review Focus
1. **Silence or an empty transcript:** the caller says "Sorry, I didn't hear you". The
   retry is not used up and the turn is not graded. Test: `gradeSpoken('')` returns
   `{empty: true}` (Task 1).
2. **Recognition missing or denied (`not-allowed`, `service-not-allowed`, `network`):** the
   typing box shows automatically and the call goes on (Task 4, browser check B).
3. **The caller's voice never fires `onend`** (a known iOS quirk): the mic still unlocks
   after a timeout of 1 s + 70 ms per character (Task 3 test).
4. **Hanging up mid-call:** no XP and the call is not marked done. A row with result
   "Ended early" and what she said so far goes to the sheet (Task 4, browser check C).
5. **Mishearing ("bakery" for "baker", "patience" for "patient"):** a key word still counts
   when a heard word starts with the key's stem (the first 5 letters, or the whole key if
   shorter). Test in Task 1.

---

### Task 1: Spoken-answer grading and call scoring

**Files:**
- Modify: `interview-practice/index.html` (add a PURE block right after `feedbackFor`)
- Create: `interview-practice/tests/calls.test.mjs`

**Interfaces:**
- Produces:
  - `gradeSpoken(text: string, k: string[]) -> {empty: true} | {good: boolean, used: string[], missed: string[], words: number}`
  - `callStars(goodTurns: number, turns: number) -> 0..5`
  - `callXp(stars: number) -> 15 | 20`

- [ ] **Step 1: Write the failing tests.** `calls.test.mjs` reads `index.html`, slices the
  text between the PURE markers and evaluates it with
  `new Function(src + '; return {gradeSpoken, callStars, callXp, CALLS}')`. Assertions:
  - `gradeSpoken('', ['baker']).empty === true`
  - `gradeSpoken('   ', ['baker']).empty === true`
  - `gradeSpoken('I work as a baker', ['baker','bread']).good === true`
  - `gradeSpoken('I work in a bakery every day', ['baker']).used` deep-equals `['baker']`
    (stem match)
  - `gradeSpoken('yes', ['fine','thank you']).good === false` (fewer than 3 words)
  - `gradeSpoken('I am fine thanks a lot', ['fine','thank you']).good === true`
  - `gradeSpoken('I will call the parents now', ['call the parents']).used` deep-equals
    `['call the parents']`
  - `gradeSpoken('I will call them now', ['call the parents']).good === false`
  - `callStars(4,4)===5`, `callStars(0,5)===0`, `callStars(3,5)===3`, `callStars(2,6)===2`
  - `callXp(5)===20`, `callXp(4)===15`, `callXp(0)===15`
- [ ] **Step 2:** Run `node --test interview-practice/tests/` and expect it to FAIL (no
  markers or functions yet).
- [ ] **Step 3: Implement.** In `gradeSpoken`:
  - Normalize the way `feedbackFor` does.
  - A single-word key matches a heard word that equals it or starts with its stem (the
    first 5 letters, or the whole key if shorter).
  - A multi-word key matches as a phrase, or when at least ⌈n·2/3⌉ of its words match the
    same way.
- [ ] **Step 4:** Run `node --test interview-practice/tests/` and expect PASS.
- [ ] **Step 5:** Commit: "Grade spoken answers and score calls".

### Task 2: The five call scripts

**Files:**
- Modify: `interview-practice/index.html` (define `CALLS` inside the PURE block so the test
  sees it)
- Modify: `interview-practice/tests/calls.test.mjs`

**Interfaces:**
- Produces: `CALLS: Array<{id:'c0'..'c4', who, t, ts, tip:[en,si], hi:[en,si], bye:[en,si], turns: Array<{q,qs,a,as,k:string[],good:[en,si],more:[en,si]}>}>`
  - `hi` is the caller's opening line and `bye` the closing line.
  - `good` is the reaction to a good answer.
  - `more` is the follow-up asked after a weak answer.
  - `{name}` works as in `SRC`.

- [ ] **Step 1: Write the failing test** `CALLS shape`:
  - `CALLS.length === 5` and the ids are `c0`-`c4` in order.
  - Every `who` is one of `sarah, lily, rivera, patel, david` (in that call order).
  - Every call has 4-6 turns.
  - Every turn has non-empty `q, qs, a, as, good[0], good[1], more[0], more[1]`.
  - `k.length` is between 1 and 4.
  - Every `k` entry graded against its own `a` gives `good === true`:
    `gradeSpoken(a.replace('{name}','Avishka'), k).good`.
- [ ] **Step 2:** Run the tests and expect FAIL.
- [ ] **Step 3: Write the scripts.** Simple American English with Sinhala for every line.
  Facts about her come only from the "About you" unit: 20, from Sri Lanka, studied pastry
  and baking, works as a baker, youngest of three sisters, sisters in Dubai, retired
  parents, lives with parents and grandparents, no nanny job yet.
  - c0 Interview with Sarah
  - c1 First day with Lily (Lily asks to play, wants a snack, doesn't want to nap)
  - c2 Phone call from school, Ms. Rivera (pick-up time changed, Lily forgot her lunch box)
  - c3 Max is sick, Dr. Patel (symptoms, temperature, allergies, medicine)
  - c4 End-of-day report to David (what they ate, nap, any problems, tomorrow)
- [ ] **Step 4:** Run the tests and expect PASS.
- [ ] **Step 5:** Commit: "Add five scripted video calls".

### Task 3: Speech in and out

**Files:**
- Modify: `interview-practice/index.html` (the Sound section)
- Modify: `interview-practice/tests/calls.test.mjs`

**Interfaces:**
- Produces:
  - `speak(text, rate, who, onDone?)`: `onDone` runs once on `onend`, `onerror`, or after
    `speakTimeout(text)` ms, whichever comes first, and also runs at once when speech is
    unavailable.
  - `speakTimeout(text: string) -> number`, inside PURE: `1000 + 70 * text.length`.
  - `listen({onWords(text), onDone(text), onFail(code)}) -> {stop()}`: one phrase, en-US,
    with `interimResults` on. `onFail('none')` fires when recognition is missing.
  - `canListen: boolean`.

- [ ] **Step 1: Write the failing test:** `speakTimeout('') === 1000`,
  `speakTimeout('Hello!') === 1420`.
- [ ] **Step 2:** Run the tests and expect FAIL.
- [ ] **Step 3: Implement.**
  - `speakTimeout`.
  - The `onDone` guard in `speak`, using a `done` flag so it runs exactly once.
  - `listen`, which wraps `SpeechRecognition || webkitSpeechRecognition`. It calls
    `onFail(event.error)` on error and `onDone(finalText)` on end.
  - Existing calls to `speak` keep working with three arguments.
- [ ] **Step 4:** Run the tests and expect PASS. Run `node --check` on the extracted script
  and expect no output.
- [ ] **Step 5:** Commit: "Let the caller finish speaking before the mic opens".

### Task 4: Call screen, flow, home path, progress and sheet row

**Files:**
- Modify: `interview-practice/index.html` (CSS block `/* call */`, `renderCall()`,
  `startCall(id)`, home Part 3, progress rows, the click handler, `report`)
- Modify: `interview-practice/sw.js` (`CACHE = "nanny-english-v5"`)
- Modify: `interview-practice/README.md` (one paragraph on the calls)

**Interfaces:**
- Consumes: `CALLS`, `gradeSpoken`, `callStars`, `callXp`, `speak(…, onDone)`, `listen`,
  `canListen`, `face(who)`, `kiki(mood)`, `track(row)`, and the streak and XP updates in
  `finish()`.
- Produces:
  - State `S.call = {id, i, phase, tries, heard, typed, good: boolean[], said: string[], typing: boolean}`.
  - `phase` is one of `'ring' | 'talk' | 'mine' | 'hear' | 'graded' | 'end'`.

**Behavior:**
- **ring:** the caller's face is big with a pulsing ring, "<Name> is calling…", and two
  buttons: green Answer and red Decline. Decline closes the call.
- **talk:** the caller says `hi` (first turn only), then `turns[i].q`. The subtitle shows
  the English line, plus the Sinhala line when Sinhala is on. When `onDone` fires, the
  phase becomes `mine`.
- **mine:** a big mic button, "Help me" (shows `a`/`as` under a "You can say" label), a
  "Type instead" toggle, and a hang-up button in the top corner.
  - When `typing` is on (or `!canListen`, or a failure code), a textarea and a Send button
    replace the mic.
- **hear:** live words show in a "You" bubble. When `onDone` fires:
  - If `gradeSpoken` returns `empty`, the caller says "Sorry, I didn't hear you. Can you
    say that again?" and the phase goes back to `mine`. `tries` does not change.
  - Otherwise the phase becomes `graded`.
- **graded:**
  - Good: a ding, Kiki happy, then the caller says `good[0]`.
  - Weak on the first try: Kiki looks, the hint names the missed key words, and the caller
    says `more[0]`. Then `tries = 1` and the phase goes back to `mine`.
  - Weak on the second try: Kiki looks, the example answer is shown, and the call moves on.
  - The "Next" button (or the end of the caller's speech) moves on: `i++`, then `talk`, or
    `end` after the last turn.
- **end:** the caller says `bye`. The screen shows stars (5 star icons, filled by
  `callStars`), +XP, and Kiki.
  - Apply XP, streak, daily goal and `done` the way `finish()` does. Refactor the shared
    part into `award(id, gain)` and use it in both places.
  - Send the sheet row:
    - `lesson: 'Call: ' + t`
    - `result: 'Complete'`
    - `correct: stars*20 + '%'`
    - `mistakes`: the number of weak turns
    - `tricky: 'She said: ' + said.map((s,n)=>(n+1)+') '+s).join(' | ')`
- **Hang-up before end:** send a row with `result: 'Ended early'` and what she said so far.
  No award.
- **Home:** "Part 3 · Video calls", with one card per call (the caller's face, the title,
  the tip) and a call button showing the stars earned so far.
  - Stars are saved in `P.calls` (`{c0: 4, …}`), a new store key `calls`, keeping the best
    result.
- **Progress page:** a "Video calls" heading with a row per call showing its best stars.
- Grading never touches hearts or `P.tricky`.

- [ ] **Step 1:** Implement the screens and flow described above.
- [ ] **Step 2: Browser check A (happy path).**
  - Serve `interview-practice/` on 127.0.0.1 and open it.
  - Stub `window.SpeechRecognition` with a fake that emits each turn's `a` as the final
    result.
  - Play `c0` to the end. Expect 5 stars, +20 XP, `c0` in `P.done`, and one outbox row
    whose `tricky` starts with `She said: 1)`.
- [ ] **Step 3: Browser check B (no recognition).** Delete both recognition constructors
  and reload. Expect the typing box on every turn. Type a weak answer and expect the
  follow-up text, with no heart icon anywhere.
- [ ] **Step 4: Browser check C (hang up and silence).**
  - Fake recognition returns `''`. Expect the "didn't hear you" line and `tries` still 0.
  - Then hang up. Expect an outbox row with `Ended early`, no XP change, and `c0` not done.
- [ ] **Step 5:** Run `node --test interview-practice/tests/` and expect PASS. Run
  `node --check` on the extracted script.
- [ ] **Step 6:** Commit: "Add the video call screen and Part 3 calls".
