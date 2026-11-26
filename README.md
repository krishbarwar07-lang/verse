---
title: verse
emoji: 📜
colorFrom: gray
colorTo: yellow
sdk: docker
app_port: 7860
pinned: false
short_description: A quiet place to read one poem a day — and share your own.
---

<!-- The block above is read by Hugging Face Spaces: it says "build with the Dockerfile, the app listens on port 7860". -->

# verse

```
  .  *   ~ v e r s e ~   *  .
```

A minimalist poem-reading web app: black background, ASCII art only, a personalised
poem of the day, 5-star ratings, public reader profiles, and poems shared by readers.
Seventy public-domain classics in thirteen languages, with English translations.

## Run it locally

```
npm install
npm run dev
```

Then open http://localhost:3000. Locally the data is kept in `data/verse.db`, so no accounts or keys are needed.

## Hosting

The app is hosted on Hugging Face Spaces (Docker), with the data in a free Turso database. The Space settings need:

| Name | Kind | Value |
|---|---|---|
| `TURSO_DATABASE_URL` | variable | `libsql://…` from the Turso dashboard |
| `TURSO_AUTH_TOKEN` | **secret** | auth token from the Turso dashboard |
| `ADMIN_USERNAME` | variable | the account allowed to delete any community poem |

See `CLAUDE.md` for how the code is organised.
