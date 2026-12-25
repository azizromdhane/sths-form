const CODE = "CHANGEZ-CE-CODE";
const KEYS = ["id","date","societe","nom","fonction","pays","email","tel","salon","langue","demande","produits","notes"];
const HEAD = ["ID","Date","Company","Contact person","Job title","Country","Email","Phone","Trade show","Language","Request","Products","Notes"];

function doPost(e) {
  const reply = (o) => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
  const data = JSON.parse(e.postData.contents);
  if (data.code !== CODE) return reply({ ok: false, error: "code" });
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    if (sheet.getLastRow() === 0) sheet.appendRow(HEAD);
    const row = KEYS.map((k) => "'" + (data.contact[k] || ""));
    const ids = sheet.getRange(1, 1, sheet.getLastRow(), 1).getValues().map((r) => r[0]);
    const i = ids.indexOf(data.contact.id);
    if (i >= 0) sheet.getRange(i + 1, 1, 1, row.length).setValues([row]);
    else sheet.appendRow(row);
    return reply({ ok: true });
  } finally {
    lock.releaseLock();
  }
}
