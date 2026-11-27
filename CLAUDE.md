# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

**verse** is a minimalist poem-reading web app. It has a black background, ASCII art only, a personalised poem of the day, and 5-star ratings. Readers can sign up (username + password), get a **public profile** (date joined, poems read, every rating given), and **share their own poems**, which are public immediately.

The app is a Node.js server (Express + SQLite through `@libsql/client`) that also serves the plain HTML/CSS/JS frontend. There is no build step and no frontend framework. The npm dependencies are `express` and `@libsql/client`.

## Commands

- `npm install`: one-time setup.
- `npm run dev`: start at http://localhost:3000 with auto-restart on server file changes. Frontend files are served fresh, so just refresh the page.
- `npm start`: start without the file watcher.
- `node --check <file>`: syntax-check a JS file. There is no test suite.
- Environment variables, all optional locally:
  - `PORT` (default 3000; Render sets it)
  - `TURSO_DATABASE_URL` + `TURSO_AUTH_TOKEN`: use the hosted Turso database. **Without them, the local file `$DATA_DIR/verse.db` is used** (`DATA_DIR` defaults to `./data`), so local development needs no account.
  - `NODE_ENV=production` (secure cookies, trusts the host's proxy)
  - `ADMIN_USERNAME` (that account may delete any community poem)

The startup log prints which database is in use. Requires Node ≥ 20.

## Layout

```
server/server.js   Express app: security headers (CSP), /api, static files from public/
server/db.js       libSQL client (Turso or local file); init() creates the schema; async get/all/run/batch helpers
server/auth.js     scrypt password hashing, session cookies, requireUser, isAdmin, rateLimit()
server/api.js      every /api route and all input validation
public/index.html  page shell; loads shared.js → poems.js → api.js → app.js (order matters)
public/shared.js   THEMES, LANGS, RTL, LIMITS — used by BOTH browser and server
public/poems.js    bundled public-domain poems — used by BOTH browser and server
public/api.js      window.VerseAPI: fetch wrapper; errors carry .status (0 = server unreachable)
public/app.js      the whole frontend in one IIFE: router, views, ratings, recommender
public/style.css   black theme; colour/font tokens on :root, per-script fonts via :lang()
```

`shared.js` and `poems.js` are "universal": they set `window.*` in the browser and `module.exports` in Node. Keep them plain data.

## Data model (SQLite)

Every database call is **async**, because with Turso each query is a network round trip. Use `await db.get/all/run(sql, args)`, and `db.batch([[sql, args], …])` for all-or-nothing multi-statement writes. Route handlers are wrapped in `route()` so rejected promises reach the error handler.

- `users`: `username` is unique and case-insensitive (stored lowercase). `password_hash` is `scrypt$N$r$p$salt$hash`. `fav_themes` is a JSON array.
- `sessions`: stores only the **sha256** of the cookie token. Sessions expire after 30 days.
- `reads(user_id, poem_id, read_at, rating)`: one row per poem a user opened, with an optional rating of 1–5.
- `user_poems`: community poems. On the client their id is `"u<id>"` and `poet` is `"@username"`.
- All timestamps are milliseconds (`Date.now()`).

## API (all JSON; errors are `{ "error": "…" }`)

- **Account:** `POST /api/signup`, `POST /api/login`, `POST /api/logout`, `GET /api/me` (user + reads map), `PUT /api/me` (favThemes)
- **Reading:**
  - `PUT /api/reads/:poemId`: send `{}` to mark read, or `{rating: 1–5 | null}` to set a rating.
  - `POST /api/me/import`: merges guest localStorage history after sign-in.
- **Community poems:** `GET/POST /api/poems`, `PUT/DELETE /api/poems/:id`. Only the author can change a poem; the admin can also delete one.
- **Profiles:** `GET /api/users` lists every reader (username, joinedAt, read/rated/written counts), newest first. `GET /api/users/:username` returns one public profile.
- **Safeguards:**
  - Writes must be JSON, and a foreign `Origin` header is rejected.
  - Login and signup are limited to 10 per minute per IP. Each user can post at most 20 poems per hour.
  - Length limits are in `LIMITS` in `shared.js`.

## Frontend architecture

- **Hash routes:** `#/today`, `#/explore/<theme|poet|community>[/<key>]`, `#/people`, `#/poem/<id>`, `#/read`, `#/write`, `#/edit/<id>`, `#/login`, `#/signup`, `#/profile/<username>`.
- **Layout:** at ≥ 900px the header becomes a sticky left column holding only the menu (account link at the bottom), and `.masthead` shows the logo centered above the page. Below that, `.masthead` is hidden and the header is the original top bar with the logo. See "left column" in `style.css`.
- **Rendering:** `render()` rebuilds `#view` on every hash change. A view may return a Promise, as `viewProfile` does; `renderSeq` drops stale results.
- **All DOM goes through `h()`**, which uses `textContent`. Never use `innerHTML`: community poems are untrusted user input. The CSP also forbids inline scripts and styles, so `style="…"` attributes won't work and need a CSS class instead.
- **Guest vs signed in:**
  - `state.read` comes from the server when signed in and from `localStorage` for guests.
  - `markRead`/`setRating` update state immediately and then call the API.
  - On sign-in, `afterSignIn()` imports the guest shelf.
- **Offline fallback:** if `/api` is unreachable at boot, the app runs in guest mode with only the bundled poems, and the account features show a message instead.
- **Recommender (`affinity()` + `rankFor()`):**
  - Each rating adds `stars − 3` to its themes, poet and language group, and each favourite theme adds +2.
  - A date-seeded random term keeps picks varied but stable within a day.
  - A user's own poems are never picked.
  - Today's pick is cached in `localStorage` per account (`verse.potd:<username>`).

## Rules for the bundled collection (`public/poems.js`)

- **Language mix is a guide, not a rule:** roughly half English, a good share of Hindi, the rest from anywhere.
- **Public domain only.** Original translations are credited `translator: "verse"`.
- Non-English, non-Hindi poems need `translation`. Non-Latin scripts should also get `translit`.
- `themes` and `lang` must be keys from `shared.js`. RTL languages go in `RTL`.
- For non-English poems, use the title form `"<original> (<English>)"`. `splitTitle()` shows the English part as a subtitle.
- **Never rename a poem `id`.** Ratings in the database reference it.

## Hosting (live: Azure App Service + Turso)

- **App:** https://verse.azurewebsites.net. It runs on Azure App Service (Linux) with Node 24 LTS: resource group `verse-rg`, B1 plan `verse-plan` in `indiasouthcentral`, web app `verse`, with Always On and HTTPS only. It is paid from Azure for Students credit. That subscription only allows indonesiacentral, eastasia, polandcentral, indiasouthcentral and uaenorth.
- **Deploy:** commit, then `git archive -o <tmp>/verse.zip HEAD` and `az webapp deploy -g verse-rg -n verse --src-path <tmp>/verse.zip --type zip`. `SCM_DO_BUILD_DURING_DEPLOYMENT=true` makes Azure run `npm install` on Linux. Never upload a Windows `node_modules`, because @libsql ships platform-specific binaries.
- **App settings:** `NODE_ENV=production`, `ADMIN_USERNAME=Warden`, `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN` (secret: never commit it or paste it in chat), `DATA_DIR=/home/data` (only used if Turso is unset).
- **Data:** a Turso database in `aws-ap-southeast-1`. `db.js` warns at startup if `NODE_ENV=production` and `TURSO_DATABASE_URL` is missing. The startup log (`az webapp log download`) prints which database is in use.
- **Leftovers from Hugging Face Spaces:** the `Dockerfile`, the YAML header in `README.md`, the CSP `frame-ancestors https://huggingface.co` (in `server.js`) and the `SameSite=None; Secure; Partitioned` cookies (`COOKIE_OPTS` in `auth.js`) are still there. They're harmless on Azure.
