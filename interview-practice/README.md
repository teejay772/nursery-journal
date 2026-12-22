# Nanny interview practice

A home-screen app for practicing American English for a nanny job interview, with Sinhala help
on every question, answer and word. It works like a language-learning game: short lessons, XP,
a daily streak and hearts.

Live at: https://teejay772.github.io/nursery-journal/interview-practice/

## Put it on a phone's home screen

- **iPhone:** open the link in Safari, tap Share, then "Add to Home Screen".
- **Android:** open the link in Chrome, tap the menu, then "Add to Home screen" or "Install app".

It then opens full screen with its own icon and works without internet. Progress (XP, streak,
finished lessons) is saved on the phone, and each finished lesson is also sent as a row to the
progress Google Sheet when `TRACK_URL` is set. Results wait on the phone until they can be sent.

## Files

| File | What it is |
| --- | --- |
| `index.html` | The whole app, including all questions, answers and words (the `L` array) |
| `manifest.webmanifest` | Name, colors and icons for the home screen |
| `sw.js` | Keeps the app working offline. Bump `CACHE` when `index.html` changes |
| `icon-180.png`, `icon-192.png`, `icon-512.png` | App icons |
| `progress-sheet.gs` | Google Apps Script that receives lesson results into a Google Sheet. Its web-app address goes in `TRACK_URL` at the top of the script in `index.html` |

## Video calls (Part 3)

Five scripted calls: an interview with Sarah, a first day with Lily, a call from school,
Max is sick (Dr. Patel) and an end-of-day report to David. The caller asks each question
out loud and she answers by speaking (the phone's speech recognition) or by typing. Each
answer is checked for key words: a weak one gets a follow-up and one more try, and no hearts
are lost. A call earns 0-5 stars and 15 XP (20 for 5 stars). Its row in the Google Sheet has
"Call: ..." in the Lesson column and her answers in the Tricky words column, starting
"She said:". The scripts are in `CALLS` in `index.html`. Tests:
`node --test "interview-practice/tests/*.test.mjs"`.

## Life in Dubai (Part 4) and the English level

**Life in Dubai** has 7 sections: shopping, getting around, health, money and phone, living with the family, papers and visa, and emergencies. Each section has 3 topics (Words, Understand and Speak lessons, like Parts 1–2) and one video call. Home has a tab for each Part.

The Phrasebook starts with an emergency card: 999 police, 998 ambulance and 997 fire, which you can tap to call, plus four lines to say on the phone. The address line is a template ("villa ___, street ___, area ___"), and she fills it in with the real address. The app stores no address.

**English level.** "Find your level" on home runs a 10-question placement check. After that, the level is worked out from how often she answers correctly in lessons and calls. It is shown as Pre-A1, A1, A2 or B1 with a rough IELTS guide. It is an estimate from her practice, not an official score. The level shown on screen never goes down. The sheet always gets the current estimate.

**Level column in the sheet.** To get it, paste the new `progress-sheet.gs` into the sheet's Apps Script editor, then go to Deploy → Manage deployments → Edit → Version: *New version* → Deploy. The link stays the same. The script adds the "Level" header to the existing sheet by itself.
