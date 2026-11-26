/*
 * Database — SQLite through the libSQL client.
 *
 * Two modes, same code:
 *   • Hosted (production): set TURSO_DATABASE_URL and TURSO_AUTH_TOKEN and the data
 *     lives in Turso's cloud, so it survives the host wiping its disk.
 *   • Local (development): with no Turso settings it uses the file $DATA_DIR/verse.db
 *     (default verse/data/verse.db). No account needed.
 *
 * Every helper is async — with Turso each query is a trip over the network.
 * All timestamps are milliseconds since 1970 (same as JavaScript's Date.now()).
 */
const fs = require('node:fs');
const path = require('node:path');
const { createClient } = require('@libsql/client');

const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, '..', 'data');
const remoteUrl = process.env.TURSO_DATABASE_URL;

let url;
if (remoteUrl) {
  url = remoteUrl;
} else {
  if (process.env.NODE_ENV === 'production') {
    console.warn('WARNING: TURSO_DATABASE_URL is not set — using a local database file. ' +
      'On hosts like Hugging Face or Render that file is wiped on restart, so accounts and poems will be lost. ' +
      'Add TURSO_DATABASE_URL and TURSO_AUTH_TOKEN in the host settings.');
  }
  fs.mkdirSync(DATA_DIR, { recursive: true });
  url = 'file:' + path.join(DATA_DIR, 'verse.db').replace(/\\/g, '/');
}

const client = createClient({ url, authToken: process.env.TURSO_AUTH_TOKEN });

/** Human-readable description for the startup log (never includes the token). */
const describe = () => (remoteUrl ? `turso: ${remoteUrl}` : `local file: ${url.slice(5)}`);

const SCHEMA = `
  CREATE TABLE IF NOT EXISTS users (
    id            INTEGER PRIMARY KEY,
    username      TEXT    NOT NULL UNIQUE COLLATE NOCASE,
    password_hash TEXT    NOT NULL,
    fav_themes    TEXT    NOT NULL DEFAULT '[]',   -- JSON array of theme keys
    created_at    INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT    PRIMARY KEY,                 -- sha256 of the cookie value; the raw token is never stored
    user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at INTEGER NOT NULL,
    expires_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS reads (
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    poem_id TEXT    NOT NULL,                       -- bundled slug, or "u<id>" for a community poem
    read_at INTEGER NOT NULL,
    rating  INTEGER CHECK (rating BETWEEN 1 AND 5),
    PRIMARY KEY (user_id, poem_id)
  );

  CREATE TABLE IF NOT EXISTS user_poems (
    id          INTEGER PRIMARY KEY,
    author_id   INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title       TEXT    NOT NULL,
    lang        TEXT    NOT NULL,
    themes      TEXT    NOT NULL,                   -- JSON array of theme keys
    text        TEXT    NOT NULL,
    translation TEXT,
    translit    TEXT,
    created_at  INTEGER NOT NULL,
    updated_at  INTEGER NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_reads_poem      ON reads(poem_id);
  CREATE INDEX IF NOT EXISTS idx_sessions_user   ON sessions(user_id);
  CREATE INDEX IF NOT EXISTS idx_poems_author    ON user_poems(author_id);
`;

/** Create tables if they don't exist yet. Call once before starting the server. */
async function init() {
  if (!remoteUrl) await client.execute('PRAGMA journal_mode = WAL');
  await client.executeMultiple(SCHEMA);
}

/** First matching row, or undefined. */
async function get(sql, args = []) {
  const rs = await client.execute({ sql, args });
  return rs.rows[0];
}

/** All matching rows. */
async function all(sql, args = []) {
  const rs = await client.execute({ sql, args });
  return rs.rows;
}

/** INSERT / UPDATE / DELETE. Returns how many rows changed and the new row's id. */
async function run(sql, args = []) {
  const rs = await client.execute({ sql, args });
  return {
    changes: rs.rowsAffected,
    lastInsertRowid: rs.lastInsertRowid == null ? null : Number(rs.lastInsertRowid)
  };
}

/** Several writes as one all-or-nothing transaction. Each item is [sql, args]. */
async function batch(statements) {
  if (!statements.length) return [];
  return client.batch(statements.map(([sql, args = []]) => ({ sql, args })), 'write');
}

module.exports = { init, get, all, run, batch, describe };
