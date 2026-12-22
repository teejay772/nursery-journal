# Kiki (English Steps)

A home-screen app called **Kiki**, after its coach cat, for learning general English step by step, with Sinhala help. It works like a
language-learning game: short lessons, XP, a daily streak and hearts. It is a separate app from the
nanny interview practice app, with its own progress, its own level estimate and its own icon (Kiki on pink). The folder, code names and saved-data keys keep
the working name English Steps (`english/`, `es1.`, `english-steps-v…`), so the link and saved progress stay the same.

Live at: https://teejay772.github.io/nursery-journal/english/

## Put it on a phone's home screen

- **iPhone:** open the link in Safari, tap Share, then "Add to Home Screen".
- **Android:** open the link in Chrome, tap the menu, then "Add to Home screen" or "Install app".

It then opens full screen and works without internet. Progress is saved on the phone (keys start
with `es1.`), and each finished lesson is also sent as a row to the family's progress Google Sheet.
Results wait on the phone until they can be sent.

## Levels, sections and units

The first screen asks for her name, then the level: **Beginner**, **Intermediate** or **Advanced**.
"Not sure? 5-minute check" runs a 12-question placement check (A1 to B2) and suggests a level. She can
switch level at any time from the level button at the top, and each level keeps its own progress.

Each level has 2 sections of 5 units (about 20 per section is the long-term plan). Each unit has 4 lessons,
covering the four IELTS skills:

| Lesson | Skill | What she does |
| --- | --- | --- |
| Words | Reading, listening | 10 new words: meanings, tap what you hear, match pairs |
| Story | Reading | A short illustrated conversation, line by line, with questions |
| Listen | Listening | A scene she only hears (text appears at the end), questions, then she rebuilds one line by ear |
| Talk + Write | Speaking, writing | A video call where she answers out loud (or types), then a short writing task |

Sinhala: always shown at Beginner; a switch at Intermediate (on to start) and Advanced (off to start,
with a "සිංහල" button to show one line). Voices are slower at Beginner. Wrong answers in Words, Story and
Listen cost a heart (5 per lesson); calls and writing never cost hearts.

## English level

The card on the course page shows an estimate from her answers in all lessons and calls: Pre-A1 to B2
with a rough IELTS guide ("about IELTS 5.5–6.5" at B2) and TOEFL under "What does my level mean?". It is
an estimate from practice, not an official score. The level on screen never goes down; the sheet always
gets the current estimate. This estimate is separate from the nanny app's, so a sister who uses both apps
shows two Level values in the sheet.

## The Google Sheet

Same sheet and same Apps Script as the nanny app (`../interview-practice/progress-sheet.gs`); nothing to
redeploy. Every row from this app starts with `General · ` in the Lesson column, for example
`General · Beginner · S1 U2 Numbers and prices · Story`. The call is `… · Talk` (her answers in the Tricky
words column, starting "She said:"), the writing task is `… · Write` (her text in the Tricky words column)
and the placement check is `General · Placement check` with the level as the result.

## Sinhala check

`review.html` (linked from nowhere in the app; open `…/english/review.html`) lists every English line and
its Sinhala, numbered like `B-S1-U2 #14`, for a native speaker to check. It can be printed.

## Files

| File | What it is |
| --- | --- |
| `index.html` | The app: screens, lessons, grading and the level estimate |
| `levels/beginner.js`, `levels/intermediate.js`, `levels/advanced.js` | The course content, one file per level |
| `review.html` | The Sinhala check page |
| `manifest.webmanifest`, `icon-*.png` | Home-screen name, colors and icons |
| `sw.js` | Keeps the app working offline. Bump `CACHE` when any file changes |
| `tests/` | `node --test "english/tests/*.test.mjs"` |

## Add a unit

1. In the level file, copy a whole unit object into the section's `units` list and give it a new `id`
   (lowercase, unique in the level). Lesson ids come from the `id`, so finished lessons stay ticked.
2. Change the text. Every English line needs its Sinhala partner, and the sizes must fit the level
   (the tests say which).
3. Run `node --test "english/tests/*.test.mjs"`. `checkCourse` names anything missing or wrong.
4. Bump `CACHE` in `sw.js` (for example `english-steps-v2`) so phones get the new file.
