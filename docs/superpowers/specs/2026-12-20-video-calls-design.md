# Video calls for Nanny English: design

## Why
Avishka has finished the lessons. They train single sentences. A real interview and real
days on the job are back-and-forth conversations, spoken, with no multiple choice. A
Duolingo-style video call gives her that practice: a character calls, asks questions out
loud, she answers by speaking, and she gets graded.

## Goals
- Five scripted calls of 4-6 turns each, with the existing cast:
  1. Interview with Sarah
  2. The first day with Lily
  3. Phone call from school (Ms. Rivera)
  4. Max is sick (Dr. Patel)
  5. End-of-day report to David
- She answers by voice. The phone's speech recognition turns her words into text, and the
  app grades the text against the key words of the turn.
- The caller reacts to each answer. If key words are missing, the caller asks a follow-up
  and she gets one retry.
- Help: subtitles (with Sinhala when Sinhala is on), "Help me" shows an example answer,
  and "Type instead" lets her type.
- At the end: 0-5 stars, XP, and the streak and daily goal update. A row goes to the
  family's Google Sheet with what she said on each turn.

## Non-goals
- No AI. Every line the caller says is written in the script.
- No camera or video of her. "Video call" means the caller's animated face on screen.
- No change to the existing lessons, or to the Google Sheet script and its columns.

## Anti-goals (a failure even if it technically works)
- Taking hearts away during a call. Calls are practice, so a bad answer gets a hint, never
  a penalty.
- A dead end when speech recognition is missing or blocked. There is always a way to
  answer (typing).
- Her voice leaving the phone except through the browser's own speech service. Nothing is
  recorded or stored.

## Approaches considered
1. **Scripted calls (chosen by TJ).** Fixed questions, key-word grading, a follow-up on a
   weak answer. Free and private, it can't go off-topic, and it reuses the existing grading.
2. Real AI conversation. Free-form and closest to Duolingo, but it needs a paid API key, a
   proxy in the Apps Script, and her answers sent to an AI service. Possible later.
3. Self-graded calls. She speaks and taps "I said it", the way the current Speak lessons
   work. No recognition needed, but it gives no real feedback, which is the point of this
   feature.

## How it works (decided)
- **Data:** a `CALLS` array next to `SRC`. Each call has who, title, Sinhala title and a
  tip, plus turns. Each turn is a line said by the caller (`q`, `qs`), an example answer
  (`a`, `as`), key words (`k`), a reaction for a good answer and a follow-up for a weak
  one. `{name}` works as in the lessons.
- **Speech in:** `SpeechRecognition` / `webkitSpeechRecognition`, en-US, one phrase per
  tap of the mic, with live words shown while she speaks.
- **Speech out:** the existing `speak()`, extended with a callback when the caller
  finishes, so the mic only opens after the caller stops talking.
- **Grading:** spoken text is graded more gently than typed text, because recognition
  mishears. A key word counts if it is found as a phrase or, for multi-word keys, if most
  of its words appear. "Good" means 3 or more words and at least half the key words, as for
  written answers.
- **Score:** stars = round(5 × good turns ÷ turns). A turn that is good on the retry counts
  as good. XP = 15, or 20 with 5 stars. Lesson ids `c0`-`c4` go into the done list.
- **Where:** a third part, "Part 3 · Video calls", on the home path after Part 2, plus rows
  on the progress page. The calls are not locked.
- **Sheet row:** the same columns. Lesson = "Call: <title>", Correct = stars as %, and the
  "Tricky words" column holds "She said:" plus each turn's transcript.

## Left to the builder
- The exact visuals of the call screen (incoming ring, in-call layout), in the app's
  purple and pink style.
- The wording of the scripts. They must be simple American English with accurate Sinhala,
  and must not invent facts about her beyond what the "About you" unit says.
