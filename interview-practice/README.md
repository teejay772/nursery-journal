# Nanny interview practice

A home-screen app for practicing American English for a nanny job interview, with Sinhala help
on every question, answer and word. It works like a language-learning game: short lessons, XP,
a daily streak and hearts.

Live at: https://teejay772.github.io/nursery-journal/interview-practice/

## Put it on a phone's home screen

- **iPhone:** open the link in Safari, tap Share, then "Add to Home Screen".
- **Android:** open the link in Chrome, tap the menu, then "Add to Home screen" or "Install app".

It then opens full screen with its own icon and works without internet. Progress (XP, streak,
finished lessons) is saved on that phone only.

## Files

| File | What it is |
| --- | --- |
| `index.html` | The whole app, including all questions, answers and words (the `L` array) |
| `manifest.webmanifest` | Name, colors and icons for the home screen |
| `sw.js` | Keeps the app working offline. Bump `CACHE` when `index.html` changes |
| `icon-180.png`, `icon-192.png`, `icon-512.png` | App icons |
