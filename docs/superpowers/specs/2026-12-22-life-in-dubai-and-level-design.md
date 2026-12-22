# Life in Dubai + English level — design

Date: 2026-12-22 · App: `interview-practice/index.html` (Nanny English, single-file web app)

## Why

Avishka (20, from Sri Lanka, beginner English, reads Sinhala) finished the interview,
on-the-job and video-call practice. She is going to live and work in Dubai as a nanny,
near her two sisters. Her brother wants the app to help her **get through daily life
there** (shops, transport, health, money, papers, living with the family, emergencies),
and wants **one number that shows how good her English is** and whether it is rising,
"like IELTS or TOEFL".

Success: she can say what she needs in everyday Dubai situations; the family can see a
level in the sheet that goes up over the weeks; she finds the next thing to do without
scrolling through finished work.

## Goals

- **Part 4 · Life in Dubai**: 7 sections, each with 3 topics (sub-sections). Each topic is a
  normal unit (lines + words + the 3 lessons Words / Understand / Speak). Each section ends
  with one video call on the existing call screen.
- **English level**: an estimated CEFR level (Pre-A1, A1, A2, B1) worked out from how
  accurately she answers, started by a 10-question placement check, shown on the home
  screen with a rough IELTS match, and sent to the Google Sheet.
- **Easier navigation**: Parts become tabs; finished sections fold away.

## Non-goals

- No official score. Never claim an IELTS or TOEFL result: always "estimated" / "about".
- No B2 or higher: the app's content does not test it. B1 is the top level the app can show;
  at B1 the card says the next step is a real class or test.
- No real AI conversation; calls stay scripted (same engine as Part 3).
- No changes to Parts 1–3 content.

## Anti-goals (a failure even if it works)

- A level that drops in front of her and discourages her.
- A level that rises just because she did many lessons, so it says nothing about her English.
- Wrong Dubai facts (numbers, how things work) that could mislead her in real life.
- Anything that looks like an official IELTS/TOEFL product.

## Approaches considered (level score)

1. **Accuracy + placement — chosen by the user.** Placement check sets the start; afterwards
   the level follows how accurately she answers, harder material counts more. Honest; moves
   slowly; can dip.
2. Level by sections finished (Duolingo-style). Simple, only rises, measures effort not English.
3. Level tests only at the end of each Part. Exam-like, but nothing moves in between.

## Part 4 · Life in Dubai — sections and topics

Each topic: tip [EN, SI], ~6 lines (who / q / qs / a / as / k, same format as SRC), 10 words.
Prices in dirhams (AED). New original characters (faces drawn like CAST): a taxi driver, a
shop cashier, a pharmacist, an exchange-house clerk, the building guard, a typing-center clerk,
an emergency operator. Sarah and David (the employing family) reappear where natural.

1. **Shopping** — supermarket (finding things, asking where), prices and paying (cash/card,
   change, receipt), returning or swapping something.
2. **Getting around** — taxi (giving the address, the route, paying), metro and bus with the
   Nol card (buying, topping up, which line), asking for directions / saying she is late.
3. **Health** — pharmacy (asking for something for a cold, how often to take it), seeing a
   doctor for herself (booking, describing pain, how long), explaining how she feels to the
   family.
4. **Money and phone** — phone SIM / top-up and data, sending money home at an exchange house
   (amount, fees, receiver details said aloud — no real numbers), the bank / ATM counter.
5. **Living with the family** — her room and what she needs, her day off and time, asking
   politely (permission, a problem), the building guard and neighbors.
6. **Papers and visa** — the medical test (what to bring, waiting, results), Emirates ID
   fingerprints and photo, forms at a typing center (spelling her name, passport number
   said aloud as practice only).
7. **Emergencies** — calling for help (999 police, 998 ambulance, 997 fire: what to say,
   the address), a lost child or lost phone, a small accident at home.

Calls (one per section): cashier, taxi driver, pharmacist, exchange-house clerk, Sarah about
her day off, typing-center clerk, 998 operator (a new character, not the existing "911" `op`).

**Emergency card**: the Phrases page gets a fixed card with 999 / 998 / 997 and the 4
sentences she needs (what happened, the address, a child is hurt, please come quickly),
with Sinhala. The address sentence is a fill-in template — "The address is villa ___,
street ___, area ___." — decided by the user: no real address is stored anywhere; the 998
call practises saying it with made-up details.

Facts to verify when building (from an official UAE/Dubai source): emergency numbers,
Nol card basics, residency medical test and Emirates ID steps. No brand names of private
businesses.

## English level

- **Scale**: Pre-A1, A1, A2, B1. Each lesson, call and placement item carries a level
  (Part 1 ≈ A1, Part 2 ≈ A2, Part 3 calls ≈ A2–B1, Part 4 topics tagged A2 or B1 each).
- **Placement check**: 10 questions (mixed A1 → B1, reading + listening + one spoken answer),
  about 5 minutes, offered on the home card before the first level is shown; can be retaken
  from the level card. Its result sets the starting estimate.
- **Estimate**: from her recent answers (a rolling window), she is at level L when her
  accuracy on items at L is high enough and there are enough of them; harder items count
  more. Exact window, thresholds and weights are the builder's (see below).
- **What she sees** (home, top card): "Your English level: A2 · about IELTS 3.5–4
  (estimate)", with a bar to the next level and a line of what the next level means in
  plain words, plus Sinhala. The shown level **never goes down**: it is the highest level
  reached; a dip only slows the bar. At B1 the card says she is ready for a real class or test.
  Before the placement check the card shows "Find your level · 5 minutes" instead of a level.
- **What the family sees**: the sheet gets a **Level** column with the honest current
  estimate on every row (it may dip), and a row for each placement check
  ("Placement: A2").
- **IELTS/TOEFL match wording** (my call, settled after the builder check): rough public CEFR
  alignments only, always "about". The card shows: Pre-A1 and A1 → "not on the IELTS scale
  yet"; A2 → "about IELTS 3–3.5"; B1 → "about IELTS 4–5". TOEFL appears only on the small
  "What does my level mean?" sheet (B1 ≈ TOEFL iBT 42–71; below B1 → "below the TOEFL range"),
  never on the card.

## Navigation

- Tabs at the top of the Learn page: **Get the job · On the job · Calls · Life in Dubai**,
  opening on the Part with her next lesson.
- In Life in Dubai, each section is a card; tapping it opens its 3 topics and its call.
  A finished section shows a check and stays folded.
- The hero "Continue" button keeps pointing to the next unfinished thing across all Parts.

## Google Sheet

- Every row gets `level` (current estimate). `progress-sheet.gs` gets a 12th column
  **Level**. The user must paste the new script and publish a **new version of the same
  deployment** (same link); until then the extra field is simply ignored and nothing breaks.

## Builder notes (settled after the builder check)

- Call ids must work past 9 calls (the current `/^c\d$/` pattern does not).
- Lesson items that are always marked correct (the self-graded Speak items) do not count
  towards level accuracy.
- The sheet script adds the Level header to a sheet that already has a header row.
- Bump the service-worker cache.

## Left to the builder

- Exact level formula (window size, accuracy threshold, weights, minimum item counts),
  pinned by unit tests with worked examples.
- Placement question content, within the mix above.
- Topic line content and Sinhala, following the existing style (short sentences, polite
  American English, `k` key words without number words).
- Tab and card styling, in the existing purple/pink look.
