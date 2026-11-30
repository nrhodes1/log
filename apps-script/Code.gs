// Paste into Extensions → Apps Script of your Google Sheet, then Deploy → Web app
// (Execute as: Me, Who has access: Anyone). Change SECRET and append ?key=SECRET
// to the web app URL you give the log page.
const SECRET = 'change-me';
const TAB = 'entries';

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let s = ss.getSheetByName(TAB);
  if (!s) {
    s = ss.insertSheet(TAB);
    s.appendRow(['id', 'when', 'thoughts', 'context', 'action', 'saved']);
    s.setFrozenRows(1);
  }
  return s;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function doGet(e) {
  if (e.parameter.key !== SECRET) return json_({ error: 'bad key' });
  const rows = sheet_().getDataRange().getValues().slice(1);
  return json_(rows.filter(r => r[0]).map(r => ({
    id: String(r[0]),
    when: r[1] instanceof Date ? r[1].toISOString() : String(r[1]),
    thoughts: r[2], context: r[3], action: r[4],
  })));
}

function doPost(e) {
  if (e.parameter.key !== SECRET) return json_({ error: 'bad key' });
  const d = JSON.parse(e.postData.contents);
  const s = sheet_();
  const ids = s.getRange(1, 1, s.getLastRow(), 1).getValues().flat().map(String);
  if (!ids.includes(String(d.id))) {
    s.appendRow([d.id, new Date(d.when), d.thoughts, d.context, d.action, new Date()]);
  }
  return json_({ ok: true });
}
