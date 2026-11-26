/*
 * Authentication — passwords, sessions, and a tiny rate limiter.
 *
 * Passwords: hashed with scrypt (built into Node), a random salt per user.
 *            Stored as  "scrypt$N$r$p$<salt base64>$<hash base64>".
 * Sessions:  a random 32-byte token in an HttpOnly cookie. The database stores
 *            only its sha256, so a leaked database can't be used to log in.
 */
const crypto = require('node:crypto');
const { promisify } = require('node:util');
const db = require('./db');

const scrypt = promisify(crypto.scrypt);
const SCRYPT = { N: 16384, r: 8, p: 1 };
const KEY_LEN = 64;

const COOKIE = 'verse_session';
const SESSION_MS = 30 * 24 * 60 * 60 * 1000;   // 30 days
const isProd = process.env.NODE_ENV === 'production';

// In production the app may be shown inside a frame on another site (Hugging Face
// embeds Spaces in an iframe on huggingface.co). Cookies inside a frame need
// SameSite=None + Secure, and Partitioned keeps them scoped to that embedding.
// Cross-site forgery is still blocked by the JSON-only + Origin checks in api.js.
const COOKIE_OPTS = isProd
  ? { httpOnly: true, secure: true, sameSite: 'none', partitioned: true, path: '/' }
  : { httpOnly: true, secure: false, sameSite: 'lax', path: '/' };

/* ── passwords ───────────────────────────────────────────── */
async function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const key = await scrypt(password, salt, KEY_LEN, SCRYPT);
  return ['scrypt', SCRYPT.N, SCRYPT.r, SCRYPT.p, salt.toString('base64'), key.toString('base64')].join('$');
}

async function verifyPassword(password, stored) {
  const [alg, N, r, p, saltB64, keyB64] = String(stored).split('$');
  if (alg !== 'scrypt') return false;
  const expected = Buffer.from(keyB64, 'base64');
  const actual = await scrypt(password, Buffer.from(saltB64, 'base64'), expected.length, { N: +N, r: +r, p: +p });
  return crypto.timingSafeEqual(expected, actual);
}

// Used when the username doesn't exist, so a wrong username takes as long as a wrong password.
let dummyHash = null;
async function burnTime(password) {
  dummyHash ??= await hashPassword('not-a-real-password');
  await verifyPassword(password, dummyHash);
}

/* ── sessions ────────────────────────────────────────────── */
const sha256 = s => crypto.createHash('sha256').update(s).digest('hex');

function parseCookies(header = '') {
  const out = {};
  for (const part of header.split(';')) {
    const i = part.indexOf('=');
    if (i < 0) continue;
    try { out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim()); } catch { /* bad cookie */ }
  }
  return out;
}

async function startSession(res, userId) {
  const token = crypto.randomBytes(32).toString('base64url');
  const now = Date.now();
  await db.run('INSERT INTO sessions (token_hash, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)',
    [sha256(token), userId, now, now + SESSION_MS]);
  res.cookie(COOKIE, token, { ...COOKIE_OPTS, maxAge: SESSION_MS });
}

async function endSession(req, res) {
  const token = parseCookies(req.headers.cookie)[COOKIE];
  if (token) await db.run('DELETE FROM sessions WHERE token_hash = ?', [sha256(token)]);
  res.clearCookie(COOKIE, COOKIE_OPTS);
}

/** Middleware: sets req.user if the request carries a valid session cookie. */
async function loadUser(req, _res, next) {
  req.user = null;
  const token = parseCookies(req.headers.cookie)[COOKIE];
  if (!token) return next();
  try {
    req.user = (await db.get(`
      SELECT u.id, u.username, u.fav_themes, u.created_at
      FROM sessions s JOIN users u ON u.id = s.user_id
      WHERE s.token_hash = ? AND s.expires_at > ?`, [sha256(token), Date.now()])) || null;
    next();
  } catch (err) {
    next(err);
  }
}

/** Middleware: rejects the request with 401 unless someone is signed in. */
function requireUser(req, res, next) {
  if (!req.user) return res.status(401).json({ error: 'please sign in first' });
  next();
}

const ADMIN = (process.env.ADMIN_USERNAME || '').toLowerCase();
const isAdmin = user => !!user && !!ADMIN && user.username.toLowerCase() === ADMIN;

// Clear out expired sessions once an hour.
setInterval(() => {
  db.run('DELETE FROM sessions WHERE expires_at <= ?', [Date.now()]).catch(err => console.error('session cleanup failed:', err.message));
}, 60 * 60 * 1000).unref();

/* ── rate limiting (in memory, per key) ──────────────────── */
function rateLimit({ max, windowMs, key = req => req.ip, message = 'slow down — try again in a minute' }) {
  const hits = new Map();
  setInterval(() => {
    const now = Date.now();
    for (const [k, v] of hits) if (v.reset <= now) hits.delete(k);
  }, windowMs).unref();

  return (req, res, next) => {
    const k = key(req);
    const now = Date.now();
    let entry = hits.get(k);
    if (!entry || entry.reset <= now) { entry = { count: 0, reset: now + windowMs }; hits.set(k, entry); }
    entry.count++;
    if (entry.count > max) {
      res.set('Retry-After', String(Math.ceil((entry.reset - now) / 1000)));
      return res.status(429).json({ error: message });
    }
    next();
  };
}

module.exports = {
  hashPassword, verifyPassword, burnTime,
  startSession, endSession, loadUser, requireUser, isAdmin,
  rateLimit
};
