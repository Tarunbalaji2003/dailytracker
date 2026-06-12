// ============================================================
// MyDay Backend — Google Apps Script
// Deploy as Web App: Execute as me, Anyone with link
// ============================================================

const SPREADSHEET_NAME = 'MyDay_DB';
const SECRET_TOKEN = 'change-me-to-a-secret'; // Must match VITE_API_TOKEN

// ---------- Helpers ----------

function getSpreadsheet() {
  const files = DriveApp.getFilesByName(SPREADSHEET_NAME);
  if (files.hasNext()) return SpreadsheetApp.open(files.next());
  return SpreadsheetApp.create(SPREADSHEET_NAME);
}

function getSheet(name) {
  const ss = getSpreadsheet();
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    const headers = SCHEMA[name];
    if (headers) sheet.appendRow(headers);
  }
  return sheet;
}

function uuid() {
  return Utilities.getUuid();
}

function isoNow() {
  return new Date().toISOString();
}

function jsonResponse(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}

function ok(data) {
  return jsonResponse({ success: true, data: data });
}

function err(msg) {
  return jsonResponse({ success: false, error: msg });
}

function authorize(e) {
  const auth = (e.parameter && e.parameter.token) || '';
  const header = e.parameter && e.parameter.auth;
  return auth === SECRET_TOKEN || header === SECRET_TOKEN;
}

// ---------- Schema ----------

const SCHEMA = {
  Activities:    ['id','date','title','category','status','duration_min','notes','created_at'],
  Reminders:     ['id','title','description','remind_at_iso','repeat','channel','status','created_at'],
  LearningPlan:  ['id','topic','goal','start_date','target_date','progress_pct','status','notes'],
  Projects:      ['id','name','description','status','priority','start_date','due_date','tags'],
  ProjectTasks:  ['id','project_id','title','status','priority','due_date','worked_minutes','notes'],
  Expenses:      ['id','date','amount','currency','category','description','payment_method','tags'],
  Resources:     ['id','title','url','type','tags','added_at','notes','favorite'],
  Config:        ['key','value'],
};

// ---------- Generic CRUD ----------

function listRows(sheetName) {
  const sheet = getSheet(sheetName);
  const data = sheet.getDataRange().getValues();
  if (data.length <= 1) return [];
  const headers = data[0];
  return data.slice(1).map(function(row) {
    const obj = {};
    headers.forEach(function(h, i) { obj[h] = row[i]; });
    return obj;
  });
}

function getRow(sheetName, id) {
  const rows = listRows(sheetName);
  return rows.find(function(r) { return r.id === id; }) || null;
}

function createRow(sheetName, body) {
  const sheet = getSheet(sheetName);
  const headers = SCHEMA[sheetName];
  if (!headers) return null;
  body.id = body.id || uuid();
  if (headers.indexOf('created_at') >= 0 && !body.created_at) body.created_at = isoNow();
  if (headers.indexOf('added_at') >= 0 && !body.added_at) body.added_at = isoNow();
  const row = headers.map(function(h) { return body[h] !== undefined ? body[h] : ''; });
  sheet.appendRow(row);
  return body;
}

function updateRow(sheetName, id, body) {
  const sheet = getSheet(sheetName);
  const data = sheet.getDataRange().getValues();
  const headers = data[0];
  const idCol = headers.indexOf('id');
  for (var i = 1; i < data.length; i++) {
    if (data[i][idCol] === id) {
      headers.forEach(function(h, j) {
        if (body[h] !== undefined && h !== 'id') {
          sheet.getRange(i + 1, j + 1).setValue(body[h]);
        }
      });
      return getRow(sheetName, id);
    }
  }
  return null;
}

function deleteRow(sheetName, id) {
  const sheet = getSheet(sheetName);
  const data = sheet.getDataRange().getValues();
  const idCol = data[0].indexOf('id');
  for (var i = 1; i < data.length; i++) {
    if (data[i][idCol] === id) {
      sheet.deleteRow(i + 1);
      return true;
    }
  }
  return false;
}

// ---------- Router ----------

function handleRequest(e, isPost) {
  var p = e.parameter || {};
  var action = p.action || '';
  var sheetName = p.sheet || '';

  // Auth: check token in query param
  if (p.token !== SECRET_TOKEN) {
    return err('Unauthorized');
  }

  if (!SCHEMA[sheetName] && action !== 'ping') {
    return err('Unknown sheet: ' + sheetName);
  }

  var body = {};
  if (isPost && e.postData) {
    try { body = JSON.parse(e.postData.contents); } catch(ex) { return err('Bad JSON'); }
  }

  switch (action) {
    case 'ping':
      return ok('pong');
    case 'list':
      return ok(listRows(sheetName));
    case 'get':
      var row = getRow(sheetName, p.id);
      return row ? ok(row) : err('Not found');
    case 'create':
      return ok(createRow(sheetName, body));
    case 'update':
      var updated = updateRow(sheetName, p.id, body);
      return updated ? ok(updated) : err('Not found');
    case 'delete':
      return ok({ deleted: deleteRow(sheetName, p.id) });
    default:
      return err('Unknown action: ' + action);
  }
}

function doGet(e) { return handleRequest(e, false); }
function doPost(e) { return handleRequest(e, true); }

// ---------- Reminders ----------

function sendReminders() {
  var rows = listRows('Reminders');
  var now = new Date();
  var config = {};
  listRows('Config').forEach(function(c) { config[c.key] = c.value; });

  rows.forEach(function(r) {
    if (r.status !== 'pending') return;
    var remindAt = new Date(r.remind_at_iso);
    if (remindAt > now) return;

    // Email
    if (r.channel === 'email' || r.channel === 'push') {
      var email = config['email'];
      if (email) {
        MailApp.sendEmail(email, 'MyDay Reminder: ' + r.title, r.description || r.title);
      }
    }

    // Telegram
    if (r.channel === 'telegram') {
      var botToken = config['telegram_bot_token'];
      var chatId = config['telegram_chat_id'];
      if (botToken && chatId) {
        var tgUrl = 'https://api.telegram.org/bot' + botToken + '/sendMessage';
        UrlFetchApp.fetch(tgUrl, {
          method: 'post',
          contentType: 'application/json',
          payload: JSON.stringify({ chat_id: chatId, text: '🔔 ' + r.title + '\n' + (r.description || '') }),
        });
      }
    }

    // Mark sent
    updateRow('Reminders', r.id, { status: 'sent' });

    // Handle repeat
    if (r.repeat && r.repeat !== 'none') {
      var next = new Date(remindAt);
      if (r.repeat === 'daily') next.setDate(next.getDate() + 1);
      if (r.repeat === 'weekly') next.setDate(next.getDate() + 7);
      if (r.repeat === 'monthly') next.setMonth(next.getMonth() + 1);
      createRow('Reminders', {
        title: r.title,
        description: r.description,
        remind_at_iso: next.toISOString(),
        repeat: r.repeat,
        channel: r.channel,
        status: 'pending',
      });
    }
  });
}

function installTrigger() {
  ScriptApp.newTrigger('sendReminders')
    .timeBased()
    .everyMinutes(15)
    .create();
}

// ---------- Init ----------

function initSheets() {
  Object.keys(SCHEMA).forEach(function(name) { getSheet(name); });
  Logger.log('All sheets initialized in: ' + getSpreadsheet().getUrl());
}
