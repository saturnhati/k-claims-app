# K-Claims

A personal tracker for K-pop claims (albums / POBs / merch) with **Notion as the source of truth**. Vanilla frontend, installable PWA, two usage modes:

- **Public app (default)**: static, with the Notion client running directly in the browser. The token stays in the device's `localStorage`.
- **Self-hosted server (optional)**: Express + TypeScript with a single password. The token stays in `.env` on the server.

There is also a **Notion-free demo**: `/?demo=1` loads fake data, does not contact Notion and does not enable analytics.

Everything in one place: what you claimed, from which GOM and shop, for which member, how much you paid (init / EMS / customs / domestic shipping), what is still unpaid and where each item is — with a yearly dashboard and a mobile UI.

## Features

- **Dashboard**: yearly spend, unpaid amounts, init / EMS / customs / doms breakdown, spend per month and per GOM.
- **Filters and search**: group, comeback, category, shop, GOM, status and member.
- **Claims**: table view or grouped by comeback.
- **Usage mode**: Claims, Collection or Both, with a preferred start screen.
- **Quick edit** and full claim editing (writes to Notion).
- **Catalogs**: Groups, Releases (album/comeback) and GOMs managed from the app, saved to Notion.
- **Collection**: physical albums and photocards with image, quantity, ISO/WTT/WTS/OTW, tags, type (Album/POB-LD/Merch/Broadcast-Event), type-specific fields and an optional relation to the group's release/comeback.
- **Guided onboarding**: guide with screenshots, setup QR import and privacy page.
- **Demo**: `?demo=1` with local fixtures, in-memory CRUD + `localStorage`, no calls to Notion.
- **Automatic schema update**: on first start the app additively adds the Type options and the Event / Venue / Shop field if they are missing.
- **Images**: upload to Notion (File Upload API) for both claims and the collection.
- **Trash**: delete, restore or permanently remove from the app.
- **CSV and JSON export/import**.
- **Full JSON backup** of claims, catalogs and collection, with restore of missing items.
- **Themes**: 14 palettes (7 dark and 7 light), PWA icon color and IT/EN language.
- **PWA and responsive**: installable, works on desktop and phone.

## Requirements

- Node.js 20 or newer (for build, development and tests).
- A Notion account with an internal integration for real use. The demo does not require Notion.

## Quick start (public app)

```sh
pnpm install
pnpm build            # tsc + client bundle (public/public-data.js)
node scripts/serve-public.mjs
```

Open <http://localhost:3200/?public=1> for the Notion client in the browser, or <http://localhost:3200/?demo=1> for the demo.

In production the public client runs on `app.kclaims.saturnhati.com`; on other hosts you can force it with `?public=1`.

## Notion onboarding (6 databases)

1. Duplicate the K-Claims template: it must contain the 6 databases `Claims`, `Groups`, `Releases`, `GOMs`, `Albums` and `Photocards`.
2. Create an **internal integration** at [notion.so/my-integrations](https://www.notion.so/my-integrations) with the **Read content**, **Insert content** and **Update content** capabilities.
3. Share the page containing the 6 databases with the integration (not a single view).
4. Open the app and enter the name, the `ntn_...` token and the page URL — or import the setup QR.

The token and database IDs are stored **only in the device's `localStorage`** (`kc-public-config`) and are never sent to a K-Claims server. Step-by-step guide: `guide.html`. Privacy and terms: `privacy.html`.

To create or populate a Notion template from the command line:

```sh
NOTION_TEMPLATE_PAGE_ID="..." node scripts/create-notion-template.mjs --yes
node scripts/populate-template-catalogs.mjs --yes
```

## Server mode (self-hosted)

Copy `.env.example` to `.env` and fill in the token, database IDs, `APP_PASSWORD` and `APP_SECRET`:

```sh
pnpm dev                 # Express in development (port 3000)
pnpm build && pnpm start # production (dist/index.js)
```

Open <http://localhost:3000> and enter `APP_PASSWORD`. Values can live in `.env` or in `~/.zshenv`. `.env`, `.env.test` and `data/` must never be committed.

The server serves the frontend from `public/`, the `/uploads` route responds **404**, and old local files are no longer needed: images live on Notion.

## Commands

```sh
pnpm dev          # Express server in development (tsx watch)
pnpm build        # tsc + client bundle in public/public-data.js
pnpm start        # starts dist/index.js
pnpm test:demo    # demo E2E on a static server, no Notion
pnpm test:smoke   # server E2E: requires .env.test and a test Notion
```

## Architecture

```
src/
├── index.ts          # Express server: API + static files
├── env.ts            # variable loading (.env, environment, ~/.zshenv)
├── version.ts        # version from package.json (used by /api/health)
├── notion.ts         # Notion client + File Upload API
├── normalize.ts      # Claims DB <-> claim model mapping
├── catalogs.ts       # Groups, Releases, GOMs on Notion
├── collection.ts     # Albums and Photocards on Notion
├── session.ts        # single password + signed cookie
├── store.ts          # profile name only (data/store.json)
├── claims-csv.ts     # CSV export/import
├── backup.ts         # JSON backup and restore
├── client/           # Notion client in the browser (public mode)
│   ├── main.ts       # bundle entry -> public/public-data.js
│   ├── api.ts        # same server APIs, executed in the browser
│   └── qr.ts         # setup QR
└── routes/           # auth, claims, groups, goms, releases, catalogs,
                      # albums, photocards, backup, upload, analytics
public/               # vanilla frontend + PWA
├── app.js            # UI, routing, demo mode (?demo=1)
├── demo-data.js      # demo fixtures
├── demo-api.js       # fake demo backend (in-memory/localStorage)
├── public-data.js    # bundle generated from src/client (do not edit by hand)
├── boot.js, i18n.js, config.js, news.js, style.css
├── index.html, guide.html, privacy.html, offline.html
└── sw.js             # service worker (versioned cache)
scripts/
├── build-client.mjs          # esbuild -> public/public-data.js
├── serve-public.mjs          # static server for demo/tests
├── create-notion-template.mjs
├── populate-template-catalogs.mjs
├── setup-notion-catalogs.mjs
├── setup-notion-collection.mjs
└── migrate-*.mjs             # Notion data migrations
tests/
├── smoke.spec.ts     # server E2E (test Notion)
└── demo.spec.ts      # demo E2E (no secrets)
data/                 # profile store.json (GITIGNORED)
```

- **Notion is the only data source**: claims, catalogs (Groups/Releases/GOMs) and collection (Albums/Photocards).
- **Public mode**: `src/client/api.ts` implements the same server endpoints directly in the browser and is compiled into `public/public-data.js`.
- **Demo**: `public/demo-api.js` exposes `window.KCDemo.request()` with the same interface; no requests to Notion or analytics.
- **Images**: uploaded to Notion and stored in the `IMG`/`Image` properties; URLs expire after ~1 hour and are regenerated on every read.

## Versioning and CI

- The version lives in `package.json`; `/api/health` reads it at runtime, while `public/index.html` exposes it with `meta[name="kc-version"]`.
- GitHub Actions CI runs on `main`, `personal/notion-express` and `public/client-app`.
- Unit tests (`pnpm test:unit`) and demo tests always run (no secrets); server smoke tests run only when the test Notion secrets are configured.

## Security

- **CSP**: the static frontend includes a `Content-Security-Policy` in `index.html`, `guide.html`, `privacy.html` and `offline.html`. `img-src` allows `'self'`, `data:`, `blob:` and `https:` — so both the template editor's default backgrounds (`/template/backgrounds/*.jpg`) and images uploaded to Notion remain visible.
- **Headers**: in server mode, `Content-Security-Policy`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy` and `Permissions-Policy` are added too (`src/security.ts`).
- **Rate limiting**: login max 10 attempts / 5 minutes per IP (the counter resets after a successful login); upload max 30 requests / minute.
- **Upload**: max 20 MB; the real type is checked from the magic bytes (PNG, JPEG, GIF, WebP, HEIC, AVIF) both in the public client and on the server. The template editor does not upload files to the server: default backgrounds and local custom images are untouched.
- **`/uploads`** always responds 404.
- On static hosting the meta CSP covers the content; `frame-ancestors`/HSTS must be configured at the CDN or reverse-proxy level.

## Deploy

- **Static (public app)**: `pnpm build`, then publish the `public/` folder to a CDN/static host. The `?demo=1` demo works without a backend.
- **Server**: build and start `dist/index.js` behind Caddy/HTTPS with a systemd unit. Exclude `.env*`, `public/uploads/` and `data/` from the deploy. The `/uploads` route responds 404.
- **Data**: stays on Notion; `data/store.json` contains only the profile name.

## License

[MIT](LICENSE)
