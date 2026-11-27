/*
 * verse server — serves the website from /public and the JSON API at /api.
 *
 *   npm run dev        start with auto-restart on file changes
 *   npm start          start normally
 *
 * Environment variables (all optional locally):
 *   PORT                port to listen on (default 3000; hosts like Render set this for you)
 *   TURSO_DATABASE_URL  hosted database (libsql://…). Without it, a local file is used.
 *   TURSO_AUTH_TOKEN    token for that database — keep it secret, never commit it
 *   DATA_DIR            folder for the local verse.db when not using Turso (default ./data)
 *   NODE_ENV            set to "production" when hosted (secure cookies, trusts the host's proxy)
 *   ADMIN_USERNAME      this account may delete any community poem
 */
const path = require('node:path');
const express = require('express');
const api = require('./api');
const db = require('./db');

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';
const PUBLIC = path.join(__dirname, '..', 'public');

const app = express();
app.disable('x-powered-by');
if (isProd) app.set('trust proxy', 1);   // hosts like Railway/Fly sit behind a proxy; needed for req.ip and secure cookies

// Sites allowed to show verse inside a frame. Hugging Face Spaces embeds the app on
// huggingface.co; everyone else is refused (stops "clickjacking" pages).
const FRAME_ANCESTORS = ["'self'", 'https://huggingface.co'];

// Security headers: only load scripts from our own site, fonts from Google Fonts.
app.use((_req, res, next) => {
  res.set({
    'Content-Security-Policy': [
      "default-src 'self'",
      "script-src 'self'",
      "style-src 'self' https://fonts.googleapis.com",
      "font-src https://fonts.gstatic.com",
      "img-src 'self' data:",
      "connect-src 'self'",
      `frame-ancestors ${FRAME_ANCESTORS.join(' ')}`,
      "base-uri 'none'",
      "form-action 'self'"
    ].join('; '),
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'same-origin'
  });
  next();
});

app.use('/api', express.json({ limit: '128kb' }), api);
// Browsers re-check every file on each load (a cheap 304 when unchanged), so after a
// deploy nobody ends up with the new index.html paired with an old style.css or app.js.
app.use(express.static(PUBLIC, { maxAge: 0 }));

// Errors thrown before the API router runs (e.g. invalid JSON in the request body).
// eslint-disable-next-line no-unused-vars
app.use((err, _req, res, _next) => {
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'that wasn’t valid JSON' });
  if (err.type === 'entity.too.large') return res.status(413).json({ error: 'that’s too long to send' });
  console.error(err);
  res.status(500).json({ error: 'something went wrong on the server' });
});

db.init()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`verse is running → http://localhost:${PORT}`);
      console.log(`database: ${db.describe()}`);
    });
  })
  .catch(err => {
    console.error('could not open the database:', err.message);
    process.exit(1);
  });
