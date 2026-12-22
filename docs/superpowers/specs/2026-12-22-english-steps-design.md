# English Steps — design

Date: 2026-12-22 · New app: `english/` in `teejay772/nursery-journal`
(live at `https://teejay772.github.io/nursery-journal/english/` once pushed)

## Why

The user's two sisters are learning English. Both speak and read Sinhala. One is a beginner and the
other is intermediate. The youngest already has the nanny app (`interview-practice/`), which is
built around her job, her name and a nanny storyline. The user wants a **general** English course in
the same style (Duolingo-like, playful, purple and pink, Sinhala help) that both sisters can use:
pick a level, work through sections and units, and practise all four IELTS skills: reading,
listening, writing and speaking.

Success: each sister opens the app, picks her level (or takes a short check that suggests one), and
always knows what to do next. Every unit makes her read, listen, write and speak. The family sees
each finished lesson in the same Google Sheet as the nanny app, with the sister's name and an
estimated level.

## Goals

- A new home-screen web app, **English Steps**, separate from the nanny app.
- On first open: her name, then a **level picker** with Beginner / Intermediate / Advanced, plus
  "Not sure? 5-minute check" that suggests a level.
- Each level has **sections**. Each section has **units**. Build **2 sections per level, 5 units per
  section** now (30 units in all). The structure must take about 20 units per section and more
  sections later, with no engine change.
- Each unit has **4 lessons** that together cover the four skills:
  Words · Story (reading) · Listen (listening) · Talk (speaking, then writing).
- Sinhala help on every line, the same voice and look as the nanny app.
- The English-level estimate from the nanny app, extended to **B2**.
- Every finished lesson goes to the **same Google Sheet through the same Apps Script**, with no change
  to the script.

## Non-goals

- No change to the nanny app (`interview-practice/`), its content, storage or service worker.
- No real AI conversation. Calls stay scripted (the same engine as the nanny app's video calls).
- No video. A "TV scene" is a short dialogue played by the phone's voices.
- No official score. Never claim an IELTS or TOEFL result; always "estimated" / "about".
- No C1 or higher. The content does not test it.
- No accounts and no syncing between phones. Progress stays on her phone (and the sheet gets a copy).
- Sections 3 and later, and units 6–20, are not built now.

## Anti-goals (a failure even if it works)

- Anything that copies Duolingo itself: its name, owl, characters, art or wording. The genre and the
  lesson shapes are fine. The characters and mascot are our own. Kiki (the nanny app's own mascot)
  may return.
- Breaking or slowing the nanny app, or losing the youngest sister's progress there.
- A level that drops in front of her and discourages her.
- Sinhala that is wrong or confusing. Keep it short and plain, the way the nanny app does.
- A beginner left alone with English she can't read: Beginner always shows Sinhala.

## Constraints

- Same GitHub Pages origin as the nursery journal and the nanny app. So:
  - localStorage prefix **`es1.`** (the nanny app uses `nip2.`).
  - Service-worker cache names start with **`english-steps-`**. Its `activate` deletes only
    `english-steps-*` caches that aren't current. Scope is `english/`.
  - Known, pre-existing: the nursery journal's root `sw.js` deletes **every** cache that isn't its
    own. If the journal is ever opened on a sister's phone, the offline copies of both apps are wiped
    until the next online visit. No progress is lost (localStorage is untouched). This is not fixed
    here because it changes the journal; it is listed as a follow-up.
- Plain HTML/CSS/JS, no build step, no dependencies (like the nanny app).
- Speech recognition only exists in some browsers (Chrome on Android, Safari on iOS). Every spoken
  answer can also be typed, as in the nanny app's calls.
- Tests run with Node's built-in runner: `node --test "english/tests/*.test.mjs"`. Code between
  `/* PURE:START */` and `/* PURE:END */` must not touch the page.
- Browser tests stub `fetch` to script.google.com and `speechSynthesis.speak`, so no test row reaches
  the real sheet.
- The public repo never gets the private "Sister" CV folder or any personal data. The app stores
  only the name she types, on her phone.

## Approaches (how it is built)

The user chose a **separate app** over (2) adding a General course to the nanny app, or (3) turning
the nanny app into the general one. Reasons: the live app stays untouched, the intermediate sister
doesn't see nanny lessons, and the general course can grow without slowing the nanny app. Cost: an
engine fix has to be made in both apps.

For the files of the separate app (my call, since the user handed over the how):

1. **Engine in `index.html`, content in one file per level — chosen.** `english/levels/beginner.js`,
   `intermediate.js` and `advanced.js` each add one level's sections and units to a global. Only the
   chosen level's file is needed to draw it; the service worker caches all three for offline use.
   Adding units means editing one level file. Tests load each level file and check its shape.
2. One file holding everything, like the nanny app. Simplest, but at about 20 units × several
   sections × 3 levels with Sinhala it grows to megabytes, and every content fix re-downloads it all.
3. Content as JSON fetched at run time. Like 1, but no comments in content and an extra async
   loading path for no gain.

## What she sees

```
Welcome (name, once) → Level picker → Course page of that level
┌─────────────────────────────┐   ┌────────────────────────────────┐
│ Hi! Choose your level        │   │ [Beginner ▾]   🔥3   ⭐120 XP   │
│ [ Beginner     · ආරම්භක ]   │   │ Your level: A2 · about IELTS   │
│ [ Intermediate · මධ්‍යම ]    │   │ 3–3.5 (estimate)  ▓▓▓░░        │
│ [ Advanced     · උසස් ]     │   │ [ Continue: S1 U3 · Story ]     │
│ Not sure? 5-minute check →  │   │ ▸ Section 1 · Getting started   │
└─────────────────────────────┘   │    U1 ✓  U2 ✓  U3 ●  U4  U5     │
                                   │ ▸ Section 2 · Talk about…       │
                                   └────────────────────────────────┘
```

- **Level picker:** three big buttons with a line each on who it is for (English and Sinhala). It is
  reachable at any time from the level chip at the top of the course page. Each level keeps its own
  progress; switching never loses anything.
- **Placement check** ("Not sure?"): about 12 questions, 3 each at A1, A2, B1 and B2, mixing a short
  read, a heard sentence and a sentence to build. It suggests a level (estimate A1 or below → Beginner,
  A2 → Intermediate, B1 or above → Advanced) and sets the starting level estimate. She can still
  pick any level. She can retake it from the level card.
- **Course page:** like the nanny app's Learn page. A level card on top, a "Continue" button to her
  next unfinished lesson, then section cards. Each unit shows its 4 lesson nodes. Nothing is locked;
  the next lesson is highlighted. A finished section shows a check and folds away.
- XP and the daily streak work as in the nanny app and are shared across levels. Hearts also work as
  in the nanny app: each lesson starts with 5, a wrong answer on a graded choice item (Words, Story
  and Listen questions, build) costs one, and running out ends that lesson only. Nothing is stored
  between lessons, so she can never be locked out. Calls and writing never cost a heart. (My call
  after the builder check.)

## Courses (2 sections × 5 units per level)

Unit level tags (`lv`, used by the level estimate) are given per section. The builder may tag single
units differently where the content calls for it.

**Beginner** (Sinhala always shown, slow voice by default)
- S1 *Getting started · order at a cafe* (A1): Hello and goodbye · Numbers and prices · Order a
  drink · Order food · Pay and say thank you.
- S2 *Talk about yourself* (A1–A2): Find clothing items · Greet guests at home · Greet new
  classmates · Describe people's jobs · Describe where you live.

**Intermediate** (Sinhala under each line, can be hidden)
- S1 *Handle travel situations* (A2): At the airport · Hotel check-in · Ask for directions · Taxi
  and bus · When plans go wrong.
- S2 *Keep a conversation going* (B1): Discuss hobbies and interests · Your weekend · Make plans
  with a friend · Food and cooking · Give a friend advice.

**Advanced** (Sinhala hidden; tap a line to show it)
- S1 *Communicate at work* (B1): Job interview · Talk with your manager · Phone calls and messages ·
  Help an unhappy customer · Write a work email.
- S2 *Opinions and life stories* (B2): Give your opinion politely · Agree and disagree · Talk about a
  news story · Compare two countries · Tell a story from your life.

Beginner S1 and S2 come from the user's examples (Duolingo's Section 1 and Section 2 themes). "Order
food and drink" from that list moved out of S2 because S1 already covers the cafe. The Intermediate
and Advanced sections are my proposal, approved by the user.

Content is American English, short and polite, with original characters (a cafe worker, a shop
assistant, classmates, a hotel clerk, a friend, a manager, a customer, and so on). Characters are
drawn with the nanny app's `face()` style, and each has a voice pitch.

## A unit: 4 lessons, 4 skills

Each unit holds: a tip [EN, SI], about 10 words `[en, sound, si]`, a story, a scene, a call and a
writing task. Lengths grow with the level:

| | Beginner | Intermediate | Advanced |
|---|---|---|---|
| Story lines | 6–8 | 10–12 | 14–18 |
| Story / scene questions | 3 | 4 | 5 |
| Scene lines | 4–6 | 6–8 | 8–12 |
| Call turns | 3–4 | 4–5 | 5–6 |
| Writing: minimum words | 3 (one sentence) | 12 | 30 |

1. **Words** (vocabulary and listening warm-up): the nanny app's `meaning`, `listen` and `pairs`
   exercises, about 8 items.
2. **Story** (reading): lines appear one at a time with the speaker's face. Each line can be tapped to
   hear it (and slow). Sinhala follows the level's rule. Comprehension questions sit between lines
   and at the end: who / what / why, "what will she say next?" and, at Intermediate and up, one
   question that needs reading between the lines. Answers are graded and count toward the level.
3. **Listen** (listening): a short "TV scene" played by two voices with **no text on screen**. It has
   Play and Slow buttons, and she can replay it as often as she likes. Then 3–5 questions, plus one
   "build what you heard" item (tiles from one heard line). After the questions, the transcript
   appears with Sinhala.
4. **Talk** (speaking, then writing): a scripted video call on the nanny app's call screen. The
   caller speaks, she answers out loud (or types), each turn is graded by key words with a follow-up
   and one more try, and the call earns 0–5 stars. Right after the call, a **writing** task on the
   same topic (for example "Write a message to your friend about your weekend"). It is graded by key
   words and the level's minimum word count. Feedback names what's missing or says "a bit longer". No
   hearts lost.

## English level

- Scale: **Pre-A1, A1, A2, B1, B2** (the nanny app's four plus B2).
- The same idea as the nanny app (`levelOf`, `levelKnown`, `afterPlacement`, `shownLevel`): over her
  last answers, she is at level L when she got enough items at L right (and every level below). Too
  few answers at a level fall back to the placement result. The **shown** level never goes down; the
  sheet gets the honest current estimate.
- Item levels: unit `lv` for Story, Listen, call turns and writing. Words items count one level below
  (minimum A1), as in the nanny app's `itemLevel`. Items that are always marked right (self-graded
  speaking, pairs) don't count.
- Level card wording: Pre-A1 and A1 → "not on the IELTS scale yet"; A2 → "about IELTS 3–3.5";
  B1 → "about IELTS 4–5"; B2 → "about IELTS 5.5–6.5". "What does my level mean?" adds TOEFL: B1 →
  "about TOEFL iBT 42–71", B2 → "about TOEFL iBT 72–94", below B1 → "below the TOEFL range". At B2
  the card says she is ready for a real IELTS class or test.
- The estimate is the same for the whole app (not per level), because it is about her English.

## Google Sheet

- The same `TRACK_URL` as the nanny app and the same 12 columns (`progress-sheet.gs` unchanged):
  Time, Name, Lesson, Result, Correct, Mistakes, XP earned, Total XP, Streak, Tricky words, Device,
  Level.
- The Lesson column always starts with **`General · `** and names the level, section, unit and
  lesson: `General · Intermediate · S1 U3 Ask for directions · Story`. Placement rows read
  `General · Placement check`; the Result column holds the level it found.
- The Talk lesson sends the call row (stars in Result, her answers in Tricky words starting
  "She said:") and a separate row for the writing ("· Write"), with her text in Tricky words.
- The same outbox as the nanny app: rows wait on the phone (key `es1.outbox`) until they can be sent.
- The youngest sister will likely use both apps under the same name, so the sheet will show two Level
  estimates for her, one per app (my call: they stay separate; English Steps does not read the
  nanny app's `nip2.` data). The `General · ` prefix tells the rows apart, and the README says the two
  apps estimate separately.

## Files

```
english/
  index.html            engine + UI (PURE section for tests)
  levels/beginner.js    Beginner sections and units
  levels/intermediate.js
  levels/advanced.js
  manifest.webmanifest  "English Steps", scope ./
  sw.js                 cache english-steps-v1, caches all of the above
  icon-180.png, icon-192.png, icon-512.png
  review.html           Sinhala review page (every line, EN next to SI)
  README.md             how to install, what it has, how to add units
  tests/*.test.mjs
```

## Sinhala review (decided by the user)

- `english/review.html` lists every English line next to its Sinhala, by level, section and unit
  (words, tips, story, scene, call, writing task, UI strings). It reads the same level files, so it
  is always current. It is plain and printable.
- Going live waits for the user or the sisters to read it. Their fixes go into the level files
  before the push.

## Shipping

- The build ends with local commits. Pushing to `main` puts it live on GitHub Pages, so every push
  waits for the user's yes.
- Before asking to push: all tests pass (the new ones and the nanny app's, unchanged); `git diff`
  shows no change under `interview-practice/`; no personal data and no "Sister" folder in the commit;
  the app opens and installs from a local server with the service worker scoped to `english/`.

## Left to the builder

- How much nanny-app code to copy as is versus tidy (graders, speech, calls, level estimate). Copy the
  logic and its tests where it is unchanged.
- The exact level-file format (one global, keyed by level id), and stable ids for units and lessons
  (for example `b-1-3` + lesson index) that won't move when units are added later.
- The writing grader's details (word count rule, key words, feedback lines), pinned by unit tests.
- Placement content and the exact formula, extended to B2 with worked examples in tests.
- Story and scene content, questions and Sinhala, in the nanny app's style. Content can be written
  per level in parallel.
- Icons: new ones in the same palette, or the nanny app's recoloured, so the two are easy to tell
  apart on the home screen.
- Styling, within the nanny app's look.

## Follow-ups (not in this work)

- The nursery journal's `sw.js` deletes other apps' caches on the same site (see Constraints).
- Units 6–20 and Sections 3+ for each level.
