// Arunika Capital — authentication & sessions.
// Passwords: Node crypto scrypt with per-user random salt (never plaintext).
// Sessions: random token, HMAC-signed cookie, SHA-256 of the token stored
// server-side in SQLite so sessions can be revoked on logout.

const crypto = require('node:crypto');
const db = require('./db');

const SESSION_SECRET = process.env.SESSION_SECRET || 'dev-only-secret-change-me';
if (!process.env.SESSION_SECRET) {
  console.warn('[arunika] WARNING: SESSION_SECRET not set — using a development default. Set it in production.');
}
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
const COOKIE_NAME = 'arunika_session';

// ---------- passwords ----------

function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(password, salt, 64);
  return `scrypt:${salt.toString('hex')}:${hash.toString('hex')}`;
}

function verifyPassword(password, stored) {
  try {
    const [scheme, saltHex, hashHex] = String(stored).split(':');
    if (scheme !== 'scrypt') return false;
    const expected = Buffer.from(hashHex, 'hex');
    const actual = crypto.scryptSync(password, Buffer.from(saltHex, 'hex'), expected.length);
    return crypto.timingSafeEqual(actual, expected);
  } catch {
    return false;
  }
}

// ---------- sessions ----------

function sign(value) {
  return crypto.createHmac('sha256', SESSION_SECRET).update(value).digest('base64url');
}

function tokenHash(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function createSession(res, userId) {
  const token = crypto.randomBytes(32).toString('base64url');
  db.prepare('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)')
    .run(tokenHash(token), userId, Date.now() + SESSION_TTL_MS);
  res.cookie(COOKIE_NAME, `${token}.${sign(token)}`, {
    httpOnly: true,
    sameSite: 'lax',
    maxAge: SESSION_TTL_MS,
    secure: process.env.NODE_ENV === 'production',
    path: '/',
  });
}

function readSessionToken(req) {
  const raw = req.cookies && req.cookies[COOKIE_NAME];
  if (!raw) return null;
  const dot = raw.lastIndexOf('.');
  if (dot < 1) return null;
  const token = raw.slice(0, dot);
  const sig = raw.slice(dot + 1);
  const expected = sign(token);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  return token;
}

function currentUser(req) {
  const token = readSessionToken(req);
  if (!token) return null;
  const row = db.prepare(
    `SELECT u.id, u.name, u.email, u.created_at, s.expires_at
       FROM sessions s JOIN users u ON u.id = s.user_id
      WHERE s.token_hash = ?`
  ).get(tokenHash(token));
  if (!row) return null;
  if (row.expires_at < Date.now()) {
    db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(tokenHash(token));
    return null;
  }
  return row;
}

function destroySession(req, res) {
  const token = readSessionToken(req);
  if (token) db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(tokenHash(token));
  res.clearCookie(COOKIE_NAME, { path: '/' });
}

// Stateless CSRF token bound to the session token (for dashboard POST forms).
function csrfToken(req) {
  const token = readSessionToken(req) || '';
  return crypto.createHmac('sha256', SESSION_SECRET).update('csrf:' + token).digest('base64url');
}

function csrfValid(req) {
  const sent = (req.body && req.body._csrf) || '';
  const expected = csrfToken(req);
  const a = Buffer.from(String(sent));
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

module.exports = {
  hashPassword,
  verifyPassword,
  createSession,
  currentUser,
  destroySession,
  csrfToken,
  csrfValid,
};
