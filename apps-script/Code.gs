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

// 1-based row number of an entry id, or 0 if absent
function rowOf_(s, id) {
  const ids = s.getRange(1, 1, s.getLastRow(), 1).getValues().flat().map(String);
  return ids.indexOf(String(id)) + 1;
}

// Sheet dates fail `instanceof Date` in Apps Script, so duck-type them
function iso_(v) {
  if (v && typeof v.toISOString === 'function') return v.toISOString();
  const d = new Date(v);
  return isNaN(d) ? String(v) : d.toISOString();
}

function doGet(e) {
  if (e.parameter.key !== SECRET) return json_({ error: 'bad key' });
  const rows = sheet_().getDataRange().getValues().slice(1);
  return json_(rows.filter(r => r[0]).map(r => ({
    id: String(r[0]),
    when: iso_(r[1]),
    thoughts: r[2], context: r[3], action: r[4],
  })));
}

function doPost(e) {
  if (e.parameter.key !== SECRET) return json_({ error: 'bad key' });
  const d = JSON.parse(e.postData.contents);
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const s = sheet_();
    const row = rowOf_(s, d.id);
    if (d.op === 'delete') {
      if (row > 1) s.deleteRow(row);
    } else {
      const values = [d.id, new Date(d.when), d.thoughts, d.context, d.action, new Date()];
      if (row > 1) s.getRange(row, 1, 1, values.length).setValues([values]);
      else s.appendRow(values);
    }
  } finally {
    lock.releaseLock();
  }
  return json_({ ok: true });
}
