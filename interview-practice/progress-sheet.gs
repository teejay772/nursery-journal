/**
 * Nanny English: progress sheet.
 * Paste this into the Google Sheet's Apps Script editor (Extensions > Apps Script)
 * and deploy it as a web app. The practice app sends one row per finished lesson.
 */
const HEADERS = ['Time', 'Name', 'Lesson', 'Result', 'Correct', 'Mistakes', 'XP earned', 'Total XP', 'Streak (days)', 'Tricky words', 'Device'];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(HEADERS);
      sheet.setFrozenRows(1);
      sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
    }
    const data = JSON.parse(e.postData.contents);
    const rows = (Array.isArray(data) ? data : [data]).map(r => [
      r.time, r.name, r.lesson, r.result, r.correct, r.mistakes, r.xp, r.totalXp, r.streak, r.tricky, r.device
    ]);
    if (rows.length) sheet.getRange(sheet.getLastRow() + 1, 1, rows.length, HEADERS.length).setValues(rows);
    return ContentService.createTextOutput('ok');
  } finally {
    lock.releaseLock();
  }
}

/* Opening the web-app link in a browser shows this, to check it is running. */
function doGet() {
  return ContentService.createTextOutput('Nanny English progress sheet is running.');
}
