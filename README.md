# verse

```
  .  *   ~ v e r s e ~   *  .
```

A minimalist poem-reading web app with a black background and ASCII art. It has a personalised poem of the day, 5-star ratings, public reader profiles, a people page, and poems shared by readers. It comes with seventy public-domain classics in thirteen languages, with English translations.

**Live:** https://verse.azurewebsites.net

## Run it locally

```
npm install
npm run dev
```

Then open http://localhost:3000. Locally the data is kept in `data/verse.db`, so no accounts or keys are needed.

## Stack

- Node.js + Express server, with a plain HTML/CSS/JS frontend. There's no build step and no framework.
- SQLite through `@libsql/client`. It uses a local file in development and [Turso](https://turso.tech) in production.

## Hosting

The app runs on Azure App Service (Linux, Node 24 LTS) and keeps its data in a Turso database. It needs these app settings:

| Name | Value |
|---|---|
| `NODE_ENV` | `production` |
| `TURSO_DATABASE_URL` | `libsql://…` from the Turso dashboard |
| `TURSO_AUTH_TOKEN` | auth token from the Turso dashboard (**secret**; never commit it) |
| `ADMIN_USERNAME` | the account allowed to delete any community poem |
| `SCM_DO_BUILD_DURING_DEPLOYMENT` | `true` (Azure runs `npm install` on deploy) |

See `CLAUDE.md` for how the code is organised.
