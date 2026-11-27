/*
 * The JSON API, mounted at /api.
 *
 * Every response is JSON. Errors look like  { "error": "message for humans" }.
 * Every database call is awaited (with Turso, each one is a network request).
 */
const express = require('express');
const db = require('./db');
const auth = require('./auth');
const { THEMES, LANGS, LIMITS, NO_TRANSLATION_NEEDED } = require('../public/shared.js');
const BUNDLED = require('../public/poems.js');

const BUNDLED_BY_ID = new Map(BUNDLED.map(p => [p.id, p]));
const router = express.Router();

/* ── validation helpers ──────────────────────────────────── */
class BadRequest extends Error {}
const bad = msg => { throw new BadRequest(msg); };

const USERNAME_RE = new RegExp(`^[a-z0-9_]{${LIMITS.usernameMin},${LIMITS.usernameMax}}$`);

function cleanUsername(v) {
  const u = String(v ?? '').trim().toLowerCase();
  if (!USERNAME_RE.test(u)) bad(`username must be ${LIMITS.usernameMin}–${LIMITS.usernameMax} characters: a–z, 0–9 or _`);
  return u;
}
function cleanPassword(v) {
  const p = String(v ?? '');
  if (p.length < LIMITS.passwordMin) bad(`password must be at least ${LIMITS.passwordMin} characters`);
  if (p.length > LIMITS.passwordMax) bad('password is too long');
  return p;
}
function cleanThemes(v, { min = 0, max = Object.keys(THEMES).length } = {}) {
  if (v == null) v = [];
  if (!Array.isArray(v)) bad('themes must be a list');
  const out = [...new Set(v.map(String))].filter(t => THEMES[t]);
  if (out.length < min) bad(`pick at least ${min} theme${min > 1 ? 's' : ''}`);
  if (out.length > max) bad(`pick at most ${max} themes`);
  return out;
}
function cleanText(v, field, max, { required = false } = {}) {
  const s = String(v ?? '').replace(/\r\n/g, '\n').replace(/\s+$/, '');
  if (required && !s.trim()) bad(`${field} is required`);
  if (s.length > max) bad(`${field} is too long (max ${max} characters)`);
  return s.trim() ? s : null;
}
function cleanRating(v) {
  if (v === null) return null;
  const n = Number(v);
  if (!Number.isInteger(n) || n < 1 || n > 5) bad('rating must be a whole number from 1 to 5, or null');
  return n;
}

const findUserPoem = id => db.get('SELECT id, author_id FROM user_poems WHERE id = ?', [id]);

async function poemExists(poemId) {
  if (BUNDLED_BY_ID.has(poemId)) return true;
  const m = /^u(\d+)$/.exec(poemId);
  return !!(m && await findUserPoem(Number(m[1])));
}

/* ── shaping rows for the client ─────────────────────────── */
function publicUser(row, viewer) {
  return {
    username: row.username,
    joinedAt: row.created_at,
    favThemes: JSON.parse(row.fav_themes || '[]'),
    isAdmin: auth.isAdmin(viewer && viewer.id === row.id ? row : null)
  };
}

function poemFromRow(r) {
  return {
    id: `u${r.id}`,
    title: r.title,
    poet: `@${r.author}`,
    author: r.author,
    year: String(new Date(r.created_at).getFullYear()),
    lang: r.lang,
    themes: JSON.parse(r.themes),
    text: r.text,
    translation: r.translation || null,
    translator: r.translation ? `@${r.author}` : null,
    translit: r.translit || null,
    community: true,
    createdAt: r.created_at,
    updatedAt: r.updated_at
  };
}

const POEM_SELECT = `
  SELECT p.*, u.username AS author
  FROM user_poems p JOIN users u ON u.id = p.author_id`;

const getUserById = id => db.get('SELECT * FROM users WHERE id = ?', [id]);
const getPoemById = id => db.get(`${POEM_SELECT} WHERE p.id = ?`, [id]);

async function readsMap(userId) {
  const out = {};
  for (const r of await db.all('SELECT poem_id, read_at, rating FROM reads WHERE user_id = ?', [userId])) {
    out[r.poem_id] = { readAt: r.read_at, rating: r.rating };
  }
  return out;
}

/* ── security: only accept JSON writes from our own site ─── */
router.use((req, res, next) => {
  if (req.method === 'GET' || req.method === 'HEAD') return next();
  const origin = req.get('origin');
  if (origin) {
    let host;
    try { host = new URL(origin).host; } catch { host = null; }
    if (host !== req.get('host')) return res.status(403).json({ error: 'cross-site request blocked' });
  }
  if ((req.method === 'POST' || req.method === 'PUT') && !req.is('application/json')) {
    return res.status(415).json({ error: 'send JSON' });
  }
  next();
});

router.use(auth.loadUser);

// wrap async handlers so thrown errors reach the error handler below
const route = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

/* ── accounts ────────────────────────────────────────────── */
const authLimiter = auth.rateLimit({ max: 10, windowMs: 60_000, message: 'too many attempts — wait a minute and try again' });

router.post('/signup', authLimiter, route(async (req, res) => {
  const username = cleanUsername(req.body.username);
  const password = cleanPassword(req.body.password);
  const favThemes = cleanThemes(req.body.favThemes);

  if (await db.get('SELECT 1 FROM users WHERE username = ?', [username])) {
    return res.status(409).json({ error: 'that username is taken' });
  }
  const hash = await auth.hashPassword(password);
  let lastInsertRowid;
  try {
    ({ lastInsertRowid } = await db.run('INSERT INTO users (username, password_hash, fav_themes, created_at) VALUES (?, ?, ?, ?)',
      [username, hash, JSON.stringify(favThemes), Date.now()]));
  } catch (err) {
    // two signups for the same name at the same moment
    if (/UNIQUE/i.test(err.message)) return res.status(409).json({ error: 'that username is taken' });
    throw err;
  }
  const user = await getUserById(lastInsertRowid);
  await auth.startSession(res, user.id);
  res.status(201).json({ user: publicUser(user, user) });
}));

router.post('/login', authLimiter, route(async (req, res) => {
  const username = String(req.body.username ?? '').trim().toLowerCase();
  const password = String(req.body.password ?? '');
  const user = await db.get('SELECT * FROM users WHERE username = ?', [username]);
  const ok = user ? await auth.verifyPassword(password, user.password_hash) : (await auth.burnTime(password), false);
  if (!ok) return res.status(401).json({ error: 'wrong username or password' });
  await auth.startSession(res, user.id);
  res.json({ user: publicUser(user, user) });
}));

router.post('/logout', route(async (req, res) => {
  await auth.endSession(req, res);
  res.json({ ok: true });
}));

router.get('/me', route(async (req, res) => {
  if (!req.user) return res.json({ user: null, reads: {} });
  res.json({ user: publicUser(req.user, req.user), reads: await readsMap(req.user.id) });
}));

router.put('/me', auth.requireUser, route(async (req, res) => {
  const favThemes = cleanThemes(req.body.favThemes);
  await db.run('UPDATE users SET fav_themes = ? WHERE id = ?', [JSON.stringify(favThemes), req.user.id]);
  const user = await getUserById(req.user.id);
  res.json({ user: publicUser(user, user) });
}));

/* ── reading history & ratings ───────────────────────────── */
router.put('/reads/:poemId', auth.requireUser, route(async (req, res) => {
  const poemId = req.params.poemId;
  if (!await poemExists(poemId)) bad('unknown poem');
  const now = Date.now();

  if ('rating' in req.body) {
    const rating = cleanRating(req.body.rating);
    await db.run(`INSERT INTO reads (user_id, poem_id, read_at, rating) VALUES (?, ?, ?, ?)
                  ON CONFLICT (user_id, poem_id) DO UPDATE SET rating = excluded.rating`,
      [req.user.id, poemId, now, rating]);
  } else {
    await db.run('INSERT OR IGNORE INTO reads (user_id, poem_id, read_at, rating) VALUES (?, ?, ?, NULL)',
      [req.user.id, poemId, now]);
  }
  const row = await db.get('SELECT read_at, rating FROM reads WHERE user_id = ? AND poem_id = ?', [req.user.id, poemId]);
  res.json({ poemId, readAt: row.read_at, rating: row.rating });
}));

/** Merge a guest's browser history into their new/existing account. */
router.post('/me/import', auth.requireUser, route(async (req, res) => {
  const reads = req.body.reads;
  if (!reads || typeof reads !== 'object' || Array.isArray(reads)) bad('reads must be an object');

  const communityIds = new Set((await db.all('SELECT id FROM user_poems')).map(r => `u${r.id}`));
  const exists = id => BUNDLED_BY_ID.has(id) || communityIds.has(id);
  const now = Date.now();
  const EARLIEST = Date.UTC(2024, 0, 1);   // verse didn't exist before this; anything older is junk

  const statements = [];
  for (const [poemId, e] of Object.entries(reads).slice(0, 2000)) {
    if (!exists(poemId) || !e || typeof e !== 'object') continue;
    let rating = null;
    try { rating = e.rating == null ? null : cleanRating(e.rating); } catch { rating = null; }
    const readAt = Number.isFinite(e.readAt) && e.readAt >= EARLIEST && e.readAt <= now ? Math.floor(e.readAt) : now;
    statements.push([`
      INSERT INTO reads (user_id, poem_id, read_at, rating) VALUES (?, ?, ?, ?)
      ON CONFLICT (user_id, poem_id) DO UPDATE SET
        read_at = MIN(reads.read_at, excluded.read_at),
        rating  = COALESCE(reads.rating, excluded.rating)`,
      [req.user.id, poemId, readAt, rating]]);
  }
  await db.batch(statements);
  res.json({ imported: statements.length, reads: await readsMap(req.user.id) });
}));

/* ── community poems ─────────────────────────────────────── */
router.get('/poems', route(async (_req, res) => {
  const rows = await db.all(`${POEM_SELECT} ORDER BY p.created_at DESC`);
  res.json({ poems: rows.map(poemFromRow) });
}));

function cleanPoem(body) {
  const lang = String(body.lang ?? '');
  if (!LANGS[lang]) bad('pick a language');
  const poem = {
    title: cleanText(body.title, 'title', LIMITS.title, { required: true }),
    lang,
    themes: cleanThemes(body.themes, { min: 1, max: LIMITS.maxThemes }),
    text: cleanText(body.text, 'poem', LIMITS.text, { required: true }),
    translation: cleanText(body.translation, 'translation', LIMITS.translation),
    translit: cleanText(body.translit, 'transliteration', LIMITS.translit)
  };
  if (poem.title.includes('\n')) bad('title must be one line');
  if (!NO_TRANSLATION_NEEDED.includes(lang) && !poem.translation) bad('please add an English translation for poems not in English or Hindi');
  if (body.confirmOriginal !== true) bad('please confirm you wrote this poem or that it is in the public domain');
  return poem;
}

const writeLimiter = auth.rateLimit({
  max: 20, windowMs: 60 * 60_000, key: req => `u${req.user.id}`,
  message: 'that’s a lot of poems for one hour — try again later'
});

router.post('/poems', auth.requireUser, writeLimiter, route(async (req, res) => {
  const p = cleanPoem(req.body);
  const now = Date.now();
  const { lastInsertRowid } = await db.run(`
    INSERT INTO user_poems (author_id, title, lang, themes, text, translation, translit, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [req.user.id, p.title, p.lang, JSON.stringify(p.themes), p.text, p.translation, p.translit, now, now]);
  res.status(201).json({ poem: poemFromRow(await getPoemById(lastInsertRowid)) });
}));

async function ownedPoem(req, { allowAdmin = false } = {}) {
  const m = /^u?(\d+)$/.exec(req.params.id);
  const row = m && await findUserPoem(Number(m[1]));
  if (!row) return { status: 404, error: 'poem not found' };
  if (row.author_id !== req.user.id && !(allowAdmin && auth.isAdmin(req.user))) {
    return { status: 403, error: 'you can only change your own poems' };
  }
  return { row };
}

router.put('/poems/:id', auth.requireUser, route(async (req, res) => {
  const { row, status, error } = await ownedPoem(req);
  if (!row) return res.status(status).json({ error });
  const p = cleanPoem(req.body);
  await db.run(`UPDATE user_poems SET title = ?, lang = ?, themes = ?, text = ?, translation = ?, translit = ?, updated_at = ?
                WHERE id = ?`,
    [p.title, p.lang, JSON.stringify(p.themes), p.text, p.translation, p.translit, Date.now(), row.id]);
  res.json({ poem: poemFromRow(await getPoemById(row.id)) });
}));

router.delete('/poems/:id', auth.requireUser, route(async (req, res) => {
  const { row, status, error } = await ownedPoem(req, { allowAdmin: true });
  if (!row) return res.status(status).json({ error });
  await db.batch([
    ['DELETE FROM reads WHERE poem_id = ?', [`u${row.id}`]],
    ['DELETE FROM user_poems WHERE id = ?', [row.id]]
  ]);
  res.json({ ok: true });
}));

/* ── public profiles ─────────────────────────────────────── */
// everyone who has signed up, newest first, with a few counts for the people page
router.get('/users', route(async (_req, res) => {
  const rows = await db.all(`
    SELECT u.username, u.created_at,
      (SELECT COUNT(*) FROM reads r WHERE r.user_id = u.id)                         AS read_count,
      (SELECT COUNT(*) FROM reads r WHERE r.user_id = u.id AND r.rating IS NOT NULL) AS rated_count,
      (SELECT COUNT(*) FROM user_poems p WHERE p.author_id = u.id)                  AS written_count
    FROM users u
    ORDER BY u.created_at DESC`);
  res.json({
    users: rows.map(r => ({
      username: r.username,
      joinedAt: r.created_at,
      read: Number(r.read_count),
      rated: Number(r.rated_count),
      written: Number(r.written_count)
    }))
  });
}));

router.get('/users/:username', route(async (req, res) => {
  const user = await db.get('SELECT * FROM users WHERE username = ?', [String(req.params.username).toLowerCase()]);
  if (!user) return res.status(404).json({ error: 'no reader by that name' });

  const [writtenRows, allPoemRows, readRows] = await Promise.all([
    db.all(`${POEM_SELECT} WHERE p.author_id = ? ORDER BY p.created_at DESC`, [user.id]),
    db.all(POEM_SELECT),
    db.all('SELECT poem_id, read_at, rating FROM reads WHERE user_id = ? ORDER BY read_at DESC', [user.id])
  ]);
  const poemsWritten = writtenRows.map(poemFromRow);
  const communityById = new Map(allPoemRows.map(r => [`u${r.id}`, poemFromRow(r)]));

  const reads = readRows
    .map(r => {
      const p = BUNDLED_BY_ID.get(r.poem_id) || communityById.get(r.poem_id);
      return p && { poemId: r.poem_id, title: p.title, poet: p.poet, lang: p.lang, readAt: r.read_at, rating: r.rating, themes: p.themes };
    })
    .filter(Boolean);

  const rated = reads.filter(r => r.rating);
  const themeScore = {};
  for (const r of rated) for (const t of r.themes) themeScore[t] = (themeScore[t] || 0) + (r.rating - 3);
  const fav = Object.entries(themeScore).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1])[0];

  res.json({
    user: publicUser(user, req.user),
    isMe: !!req.user && req.user.id === user.id,
    stats: {
      read: reads.length,
      rated: rated.length,
      avgRating: rated.length ? Math.round(10 * rated.reduce((s, r) => s + r.rating, 0) / rated.length) / 10 : null,
      favTheme: fav ? fav[0] : null,
      written: poemsWritten.length
    },
    reads: reads.map(({ themes, ...r }) => r),
    poems: poemsWritten
  });
}));

/* ── errors ──────────────────────────────────────────────── */
router.use((_req, res) => res.status(404).json({ error: 'no such endpoint' }));

// eslint-disable-next-line no-unused-vars
router.use((err, _req, res, _next) => {
  if (err instanceof BadRequest) return res.status(400).json({ error: err.message });
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'that wasn’t valid JSON' });
  if (err.type === 'entity.too.large') return res.status(413).json({ error: 'that’s too long to send' });
  console.error(err);
  res.status(500).json({ error: 'something went wrong on the server' });
});

module.exports = router;
