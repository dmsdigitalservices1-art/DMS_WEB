/**
 * DMS Digital Marketing Services & Academy — Google Apps Script Backend
 *
 * SETUP:
 * 1. Open your Google Sheet -> Extensions -> Apps Script.
 * 2. Paste this entire file into Code.gs and save.
 * 3. In Apps Script, open Project Settings (gear icon) -> Script Properties -> Add script property:
 *      Property: ADMIN_PASSWORD
 *      Value:    <your-strong-secret-password>
 * 4. Click Deploy -> New deployment -> Type: Web app
 *      Execute as: Me
 *      Who has access: Anyone
 * 5. Copy the Web app URL into js/config.js (APPS_SCRIPT_URL).
 */

const SHEET_NAME = 'Materials';
const HEADERS = [
  'id',
  'title',
  'description',
  'class',
  'subject',
  'type',
  'driveLink',
  'date',
  'updatedAt',
];

const SESSION_TTL_SECONDS = 7200; // 2 hours
const MAX_LOGIN_ATTEMPTS = 5;
const LOGIN_LOCKOUT_SECONDS = 600; // 10 minutes
const TOKEN_PREFIX = 'dms_session_';
const LOGIN_ATTEMPT_KEY = 'dms_login_failures';

/**
 * Handles public GET requests (lists study materials).
 */
function doGet(e) {
  try {
    const action = (e && e.parameter && e.parameter.action) || 'list';
    if (action === 'health') {
      return jsonResponse({ ok: true, status: 'healthy', timestamp: new Date().toISOString() });
    }
    if (action !== 'list') {
      return jsonResponse({ ok: false, error: 'Unsupported action.' });
    }

    const materials = readAllMaterials();
    return jsonResponse({ ok: true, materials: materials });
  } catch (err) {
    return jsonResponse({ ok: false, error: err && err.message ? err.message : 'Server error.' });
  }
}

/**
 * Handles POST requests for authentication and Admin CRUD.
 * Frontend sends Content-Type: text/plain;charset=utf-8 with JSON body
 * to avoid CORS preflight (OPTIONS), which Apps Script does not support.
 */
function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse({ ok: false, error: 'Empty request body.' });
    }

    let payload;
    try {
      payload = JSON.parse(e.postData.contents);
    } catch (_) {
      return jsonResponse({ ok: false, error: 'Invalid JSON payload.' });
    }

    const action = String(payload.action || '').trim();

    switch (action) {
      case 'login':
        return handleLogin(payload);
      case 'logout':
        return handleLogout(payload);
      case 'verify':
        return handleVerify(payload);
      case 'create':
        return handleCreate(payload);
      case 'update':
        return handleUpdate(payload);
      case 'delete':
        return handleDelete(payload);
      default:
        return jsonResponse({ ok: false, error: 'Unsupported action.' });
    }
  } catch (err) {
    return jsonResponse({ ok: false, error: err && err.message ? err.message : 'Server error.' });
  }
}

/* ==================== AUTHENTICATION ==================== */

function handleLogin(payload) {
  const cache = CacheService.getScriptCache();
  const attemptsRaw = cache.get(LOGIN_ATTEMPT_KEY);
  const attempts = attemptsRaw ? parseInt(attemptsRaw, 10) : 0;

  if (attempts >= MAX_LOGIN_ATTEMPTS) {
    return jsonResponse({
      ok: false,
      error: 'Too many failed login attempts. Please wait 10 minutes and try again.',
    });
  }

  const configuredPassword = PropertiesService.getScriptProperties().getProperty('ADMIN_PASSWORD');
  if (!configuredPassword) {
    return jsonResponse({
      ok: false,
      error: 'Server is not configured. Set ADMIN_PASSWORD in Apps Script Project Settings -> Script Properties.',
    });
  }

  const submittedPassword = typeof payload.password === 'string' ? payload.password : '';
  if (!submittedPassword || !constantTimeEquals(submittedPassword, configuredPassword)) {
    cache.put(LOGIN_ATTEMPT_KEY, String(attempts + 1), LOGIN_LOCKOUT_SECONDS);
    return jsonResponse({ ok: false, error: 'Incorrect password.' });
  }

  // Clear failure counter on successful login
  cache.remove(LOGIN_ATTEMPT_KEY);

  const token = Utilities.getUuid() + '-' + Utilities.getUuid();
  const expiresAt = new Date(Date.now() + SESSION_TTL_SECONDS * 1000).toISOString();
  cache.put(TOKEN_PREFIX + token, JSON.stringify({ expiresAt: expiresAt }), SESSION_TTL_SECONDS);

  return jsonResponse({
    ok: true,
    token: token,
    expiresAt: expiresAt,
  });
}

function handleLogout(payload) {
  const token = normalizeToken(payload.token);
  if (token) {
    CacheService.getScriptCache().remove(TOKEN_PREFIX + token);
  }
  return jsonResponse({ ok: true });
}

function handleVerify(payload) {
  const auth = requireAuth(payload.token);
  if (!auth.ok) {
    return jsonResponse(auth);
  }
  return jsonResponse({ ok: true, expiresAt: auth.expiresAt });
}

function requireAuth(rawToken) {
  const token = normalizeToken(rawToken);
  if (!token) {
    return { ok: false, error: 'Unauthorized. Please log in again.', unauthorized: true };
  }

  const rawSession = CacheService.getScriptCache().get(TOKEN_PREFIX + token);
  if (!rawSession) {
    return { ok: false, error: 'Session expired. Please log in again.', unauthorized: true };
  }

  try {
    const session = JSON.parse(rawSession);
    if (!session || !session.expiresAt || new Date(session.expiresAt).getTime() <= Date.now()) {
      CacheService.getScriptCache().remove(TOKEN_PREFIX + token);
      return { ok: false, error: 'Session expired. Please log in again.', unauthorized: true };
    }
    return { ok: true, expiresAt: session.expiresAt };
  } catch (_) {
    return { ok: false, error: 'Invalid session. Please log in again.', unauthorized: true };
  }
}

function normalizeToken(token) {
  if (typeof token !== 'string') return '';
  const trimmed = token.trim();
  // UUID-UUID format safety check
  if (!/^[a-zA-Z0-9-]{20,100}$/.test(trimmed)) return '';
  return trimmed;
}

function constantTimeEquals(a, b) {
  const maxLen = Math.max(a.length, b.length);
  let diff = a.length ^ b.length;
  for (let i = 0; i < maxLen; i++) {
    const charA = i < a.length ? a.charCodeAt(i) : 0;
    const charB = i < b.length ? b.charCodeAt(i) : 0;
    diff |= charA ^ charB;
  }
  return diff === 0;
}

/* ==================== CRUD OPERATIONS ==================== */

function handleCreate(payload) {
  const auth = requireAuth(payload.token);
  if (!auth.ok) return jsonResponse(auth);

  const validated = validateMaterialInput(payload.material);
  if (!validated.ok) return jsonResponse(validated);

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sheet = getOrCreateMaterialsSheet();
    const now = new Date().toISOString();
    const id = Utilities.getUuid();
    const item = {
      id: id,
      title: validated.data.title,
      description: validated.data.description,
      class: validated.data.class,
      subject: validated.data.subject,
      type: validated.data.type,
      driveLink: validated.data.driveLink,
      date: now,
      updatedAt: now,
    };

    sheet.appendRow([
      sanitizeSheetCell(item.id),
      sanitizeSheetCell(item.title),
      sanitizeSheetCell(item.description),
      sanitizeSheetCell(item.class),
      sanitizeSheetCell(item.subject),
      sanitizeSheetCell(item.type),
      sanitizeSheetCell(item.driveLink),
      sanitizeSheetCell(item.date),
      sanitizeSheetCell(item.updatedAt),
    ]);

    return jsonResponse({ ok: true, material: item });
  } finally {
    lock.releaseLock();
  }
}

function handleUpdate(payload) {
  const auth = requireAuth(payload.token);
  if (!auth.ok) return jsonResponse(auth);

  const id = typeof payload.id === 'string' ? payload.id.trim() : '';
  if (!id) {
    return jsonResponse({ ok: false, error: 'Material ID is required.' });
  }

  const validated = validateMaterialInput(payload.material);
  if (!validated.ok) return jsonResponse(validated);

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sheet = getOrCreateMaterialsSheet();
    const rowIndex = findRowIndexById(sheet, id);
    if (rowIndex === -1) {
      return jsonResponse({ ok: false, error: 'Material not found.' });
    }

    const existingRow = sheet.getRange(rowIndex, 1, 1, HEADERS.length).getValues()[0];
    const existingDate = formatCellDate(existingRow[7]) || new Date().toISOString();
    const updatedAt = new Date().toISOString();

    const updatedItem = {
      id: id,
      title: validated.data.title,
      description: validated.data.description,
      class: validated.data.class,
      subject: validated.data.subject,
      type: validated.data.type,
      driveLink: validated.data.driveLink,
      date: existingDate,
      updatedAt: updatedAt,
    };

    sheet.getRange(rowIndex, 1, 1, HEADERS.length).setValues([[
      sanitizeSheetCell(updatedItem.id),
      sanitizeSheetCell(updatedItem.title),
      sanitizeSheetCell(updatedItem.description),
      sanitizeSheetCell(updatedItem.class),
      sanitizeSheetCell(updatedItem.subject),
      sanitizeSheetCell(updatedItem.type),
      sanitizeSheetCell(updatedItem.driveLink),
      sanitizeSheetCell(updatedItem.date),
      sanitizeSheetCell(updatedItem.updatedAt),
    ]]);

    return jsonResponse({ ok: true, material: updatedItem });
  } finally {
    lock.releaseLock();
  }
}

function handleDelete(payload) {
  const auth = requireAuth(payload.token);
  if (!auth.ok) return jsonResponse(auth);

  const id = typeof payload.id === 'string' ? payload.id.trim() : '';
  if (!id) {
    return jsonResponse({ ok: false, error: 'Material ID is required.' });
  }

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sheet = getOrCreateMaterialsSheet();
    const rowIndex = findRowIndexById(sheet, id);
    if (rowIndex === -1) {
      return jsonResponse({ ok: false, error: 'Material not found.' });
    }

    sheet.deleteRow(rowIndex);
    return jsonResponse({ ok: true, deletedId: id });
  } finally {
    lock.releaseLock();
  }
}

/* ==================== VALIDATION & SHEET HELPERS ==================== */

function validateMaterialInput(raw) {
  if (!raw || typeof raw !== 'object') {
    return { ok: false, error: 'Invalid material data.' };
  }

  const title = cleanText(raw.title, 160);
  const description = cleanText(raw.description, 1000);
  const cls = cleanText(raw.class, 80);
  const subject = cleanText(raw.subject, 80);
  const type = cleanText(raw.type, 60);
  const driveLink = typeof raw.driveLink === 'string' ? raw.driveLink.trim() : '';

  if (!title) return { ok: false, error: 'Title is required.' };
  if (!description) return { ok: false, error: 'Description is required.' };
  if (!cls) return { ok: false, error: 'Class is required.' };
  if (!subject) return { ok: false, error: 'Subject is required.' };
  if (!type) return { ok: false, error: 'Type is required.' };
  if (!isValidGoogleDriveOrDocsUrl(driveLink)) {
    return {
      ok: false,
      error: 'Only valid https://drive.google.com or https://docs.google.com links are allowed.',
    };
  }

  return {
    ok: true,
    data: {
      title: title,
      description: description,
      class: cls,
      subject: subject,
      type: type,
      driveLink: driveLink,
    },
  };
}

function cleanText(value, maxLen) {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function isValidGoogleDriveOrDocsUrl(url) {
  if (typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed || trimmed.length > 2048) return false;
  return /^https:\/\/(drive|docs)\.google\.com\/[^\s]+$/i.test(trimmed);
}

function sanitizeSheetCell(value) {
  const str = String(value == null ? '' : value);
  if (/^[=+\-@]/.test(str)) {
    return "'" + str;
  }
  return str;
}

function getOrCreateMaterialsSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
  }

  const lastRow = sheet.getLastRow();
  if (lastRow === 0) {
    sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
    const headerRange = sheet.getRange(1, 1, 1, HEADERS.length);
    headerRange.setFontWeight('bold');
    headerRange.setBackground('#000000');
    headerRange.setFontColor('#FF8C00');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function findRowIndexById(sheet, id) {
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return -1;
  const ids = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
  for (let i = 0; i < ids.length; i++) {
    if (String(ids[i][0]).trim() === id) {
      return i + 2;
    }
  }
  return -1;
}

function readAllMaterials() {
  const sheet = getOrCreateMaterialsSheet();
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return [];

  const rows = sheet.getRange(2, 1, lastRow - 1, HEADERS.length).getValues();
  const materials = [];

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const id = String(row[0] || '').trim();
    const title = String(row[1] || '').trim();
    const description = String(row[2] || '').trim();
    const cls = String(row[3] || '').trim();
    const subject = String(row[4] || '').trim();
    const type = String(row[5] || '').trim();
    const driveLink = String(row[6] || '').trim();
    const date = formatCellDate(row[7]);
    const updatedAt = formatCellDate(row[8]);

    if (!id || !title || !isValidGoogleDriveOrDocsUrl(driveLink)) {
      continue;
    }

    materials.push({
      id: id,
      title: title,
      description: description,
      class: cls,
      subject: subject,
      type: type,
      driveLink: driveLink,
      date: date,
      updatedAt: updatedAt,
    });
  }

  // Sort newest first by date
  materials.sort(function (a, b) {
    return new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime();
  });

  return materials;
}

function formatCellDate(val) {
  if (!val) return '';
  if (val instanceof Date) {
    return val.toISOString();
  }
  const parsed = new Date(String(val));
  return isNaN(parsed.getTime()) ? String(val) : parsed.toISOString();
}

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
