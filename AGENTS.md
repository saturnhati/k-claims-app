# K-Claims

Tracker personale per claim kpop (album / POB / merch). Frontend vanilla + PWA, **Notion come unica fonte di verità**. Due modalità:

- **App pubblica (default)**: statica, client Notion nel browser (`src/client`, bundle `public/public-data.js`), token in `localStorage`.
- **Server self-hosted (opzionale)**: **Express + TypeScript**, accesso personale con **una sola password**, token in `.env`.

In più, **demo mode** `?demo=1` con dati finti locali e nessuna chiamata a Notion.

## Avvio

```sh
cd "/Users/satu/Desktop/Coding Projects/k-claims-public"
pnpm install
pnpm dev                     # Express in sviluppo (tsx watch, porta 3000)
pnpm build && pnpm start     # produzione (tsc + bundle client, dist/index.js)
pnpm test:demo               # E2E demo su server statico, senza Notion
pnpm test:unit               # test unit (magic bytes immagini)
pnpm test:smoke              # E2E server (richiede .env.test)
```

- App pubblica statica in locale: `node scripts/serve-public.mjs` poi `http://localhost:3200/?public=1` (o `?demo=1`).
- Porta default server: `http://localhost:3000`.
- Riavvia il server dopo modifiche al backend: `pkill -f "dist/index.js"` (o interrompi `pnpm dev`) e rilancia.

## Configurazione

Variabili lette da `process.env`, `.env` in cwd oppure `~/.zshenv` (in quest'ordine di precedenza: env, poi `.env`, poi shell):

- `NOTION_TOKEN` — token integrazione Notion (`ntn_...`), obbligatorio.
- `NOTION_DB_ID` — ID del database Claims, obbligatorio.
- `NOTION_PARENT_PAGE_ID` — pagina K-Claims che contiene i 6 DB.
- `NOTION_GROUPS_DB_ID`, `NOTION_RELEASES_DB_ID`, `NOTION_GOMS_DB_ID` — ID dei cataloghi.
- `NOTION_ALBUMS_DB_ID`, `NOTION_PHOTOCARDS_DB_ID` — ID della collezione.
- `APP_PASSWORD` — password unica di accesso, obbligatoria.
- `APP_SECRET` — secret per firmare il cookie (default: `APP_PASSWORD`).
- `OWNER_NAME` — nome mostrato (default `Satu`).
- `DATA_DIR` — cartella dello store locale (default `./data`).
- `PORT` — default `3000`.
- `NODE_ENV=production` abilita cookie `secure`, `trust proxy` e il controllo delle variabili all'avvio.

`.env` e `data/` sono gitignored. Non committare mai token o password.

**Modalità pubblica** (browser): non usa variabili d'ambiente. Token, ID database e nome profilo stanno in `localStorage`:

- `kc-public-config` — token Notion, ID DB, `parentPageId`, `profileName`.
- `kc-demo-state-v1` — stato della demo `?demo=1` (dati finti).
- `kc-theme`, `kc-lang`, `kc-preferences`, `kc-news-seen` — preferenze UI.

**Demo**: `?demo=1` (e `?demo=1&reset=1` per ripristinare le fixture). Non chiama Notion né analytics, non registra il service worker e non salva token.

## Struttura

- `src/index.ts` — server Express: API `/api/*` + file statici da `public/`.
- `src/env.ts` — loader `.env` + fallback `~/.zshenv`.
- `src/version.ts` — versione da `package.json` (usata da `/api/health`).
- `src/security.ts` — header di sicurezza + stringa CSP usata dal server.
- `src/rate-limit.ts` — rate limit in memoria per login e upload.
- `src/image-type.ts` — riconoscimento immagini dai magic bytes (client + server).
- `src/notion.ts` — client Notion (`queryDatabaseAll`, `createPage`, `updatePage`, `archivePage`, `restorePage`, `createFileUpload`, `sendFileUpload`).
- `src/normalize.ts` — mapping DB Claims ↔ modello claim. Contiene i nomi dei campi e l'ID (via `NOTION_DB_ID`).
- `src/catalogs.ts` — cataloghi Notion: Groups, Releases, GOMs (CRUD + riconciliazione Releases).
- `src/collection.ts` — Albums e Photocards (CRUD, relazione opzionale, immagini su Notion).
- `src/session.ts` — login a password unica, cookie `kc_session` firmato HMAC, middleware `requireAuth`.
- `src/store.ts` — solo nome profilo in `data/store.json` (il resto è su Notion).
- `src/routes/` — `auth`, `claims`, `groups`, `goms`, `releases`, `catalogs`, `albums`, `photocards`, `backup`, `upload`, `analytics`.
- `src/client/` — client Notion nel browser (modalità pubblica): `main.ts` (entry), `api.ts` (stessi endpoint del server), `qr.ts` (setup QR). Il bundle generato è `public/public-data.js`.
- `public/` — frontend vanilla + PWA: `app.js`, `style.css`, `index.html`, `config.js`, `i18n.js`, `news.js`, `boot.js`, `sw.js`, `guide.html`, `privacy.html`, `offline.html`.
- `public/demo-data.js` — fixture della demo `?demo=1`.
- `public/demo-api.js` — backend finto della demo (`window.KCDemo.request`), in memoria + `localStorage`.
- `public/public-data.js` — bundle generato da `src/client` (non modificare a mano).
- `scripts/build-client.mjs` — esbuild: `src/client/main.ts` → `public/public-data.js`.
- `scripts/serve-public.mjs` — server statico per demo/E2E (nessuna env Notion).
- `scripts/generate-og-image.mjs` — rigenera `public/og-image.png` per le anteprime social.
- `scripts/generate-icons.mjs` — rigenera le icone PWA per colore.
- `scripts/migrate-local-images.mjs` — migra vecchi URL `/uploads/*` su Notion.
- `scripts/setup-notion-catalogs.mjs` — crea pagina K-Claims + cataloghi, sposta/seeda i dati (dry-run di default, `--yes` per applicare).
- `scripts/setup-notion-collection.mjs` — crea Albums e Photocards sotto la pagina parent e salva gli ID in `.env`/`.env.test`.
- `scripts/migrate-album-format-to-type.mjs` — migra `Format` in `Type` (Album/Merch) per gli album esistenti (`--yes` per applicare).
- `scripts/add-claims-member-details.mjs` — aggiunge la proprietà `Members detail` ai Claims (`--yes` per applicare).
- `scripts/migrate-collection-status.mjs` — rinomina `Wishlist` in `ISO` e aggiunge `WTT`/`WTS`/`OTW` alle collezioni (`--yes` per applicare).
- `scripts/populate-template-catalogs.mjs` — copia Groups e Releases dal Notion personale al template pubblico (`--yes` per applicare).
- `scripts/create-notion-template.mjs` — crea un template pubblico con i 6 DB vuoti sotto una pagina condivisa (`NOTION_TEMPLATE_PAGE_ID`).
- `tests/smoke.spec.ts` — E2E server (Notion di test).
- `tests/demo.spec.ts` — E2E demo `?demo=1` (nessun segreto, server statico).
- `tests/unit/*.node.ts` — test unit (magic bytes), eseguiti con `pnpm test:unit`.

## Modello dati (Notion)

Pagina parent **K-Claims** con 6 database:

- **Claims**: `Item` (title), `Group`, `Comeback`, `Category`, `Shop`, `GOM`, `Status`, `Member(s)`, `Round`, `Item type`, `Claim type`, `Currency` (select EUR/USD/GBP, default EUR), `Init`/`Init date`, `EMS`/`EMS date`, `Customs`/`Customs date`, `Doms`/`Doms date`, `Payment method`, `Masterlist`, `Claimed`, `Batch filled?`, `Notes`, `IMG`, `Deleted at`.
- **Groups**: `Name` (title), `Members` (multi-select), `Comebacks` (multi-select), `Followed` (checkbox).
- **Releases**: `Name` (title), `Group` (select), `Date`, `Notes`. (Il tipo Album/POB/Merch è solo nei Claim.)
- **GOMs**: `Handle` (title), `Notes`, `Instagram`, `Reliability`.
- **Albums**: `Name` (title), `Artist` (select), `Type` (select: Album/Merch), `Image` (files), `Hashtags` (multi-select), `Quantity` (number), `ISO` (checkbox), `WTT` (checkbox), `WTS` (checkbox), `OTW` (checkbox), `Notes` (rich text).
- **Photocards**: `Name` (title), `Type` (select: Album/POB-LD/Merch/Broadcast-Event; i valori legacy POB, Lucky Draw ed Event vengono normalizzati in lettura), `Group` (select), `Member(s)` (multi-select), `Shop` (select, usato da POB/LD e Merch), `Round` (number), `Event / Venue / Shop` (rich text, unico campo per Broadcast/Event), `Merch type` (rich text, etichetta UI “Merch Name”), `Release` (relation opzionale a Releases per Album/POB-LD), `Hashtags` (multi-select), `Image` (files), `Quantity` (number), `ISO` (checkbox), `WTT` (checkbox), `WTS` (checkbox), `OTW` (checkbox), `Notes` (rich text).

I `Comebacks` dei Groups sono tenuti in sync; la fonte usata dall'app è **Releases** (gruppo → comeback).

## API

- `POST /api/auth/login` `{password}` → set cookie; `POST /api/auth/logout`; `GET /api/auth/session`; `POST /api/auth/update-user` `{name}`.
- `GET /api/meta` — opzioni select/multi-select dal DB Notion.
- `GET /api/claims` (`?includeTrash=1` restituisce anche il cestino), `GET /api/claims/trash`, `POST /api/claims`, `POST /api/claims/import`, `PATCH /api/claims/:id`, `DELETE /api/claims/:id` (imposta `Deleted at`), `POST /api/claims/:id/restore` (azzera `Deleted at`), `DELETE /api/claims/:id/permanent` (archivia su Notion).
- `GET /api/catalogs` — groups + goms + releases in una sola chiamata (usata dal frontend).
- `GET/POST /api/groups`, `POST /api/groups/seed`, `PATCH/DELETE /api/groups/:id` (su Notion; il PATCH riconcilia Releases).
- `GET/POST /api/goms`, `PATCH/DELETE /api/goms/:id`.
- `GET/POST /api/releases`, `PATCH/DELETE /api/releases/:id`.
- `GET/POST /api/albums`, `PATCH/DELETE /api/albums/:id`.
- `GET/POST /api/photocards`, `PATCH/DELETE /api/photocards/:id`.
- `GET /api/backup` — JSON completo (claim, cestino, gruppi, release, GOM, albums, photocards, profilo).
- `POST /api/backup/restore` — ripristina gli elementi mancanti (merge, nessuna cancellazione).
- `POST /api/upload?name=...` — body binario (max 20 MB); verifica i magic bytes, carica su Notion e restituisce `{ url: "notion-upload:<id>" }`. Il sentinel viene convertito in `file_upload` al salvataggio del claim.

Tutte le route `/api/*` tranne `/api/auth/*` e `/api/health` richiedono il cookie di sessione.

In **modalità pubblica** il frontend non chiama il server: `src/client/api.ts` implementa gli stessi endpoint nel browser usando direttamente l'API Notion, e `public/app.js` vi si aggancia via `window.KCData.request`. In **demo** `public/app.js` usa `window.KCDemo.request` prima di qualsiasi client Notion.

## Scelte / decisioni chiave

- **Notion è l'unica fonte dei dati**: claim, cataloghi (Groups/Releases/GOMs) e collezione (Albums/Photocards) letti e scritti in tempo reale.
- **Immagini su Notion** tramite File Upload API (claim e collezione); niente `public/uploads/` a runtime. Gli URL Notion scadono dopo ~1h ma vengono rigenerati a ogni lettura.
- **Nessun DB esterno**: solo il nome profilo resta in `data/store.json`.
- **Cestino**: `DELETE` valorizza `Deleted at`; `restore` lo azzera; `permanent` archivia la pagina su Notion. Filtro attivi/cestino in base a `Deleted at`.
- **Releases** è la fonte dei comeback per gruppo; Groups.Comebacks viene aggiornato per coerenza nella UI Notion.
- **Rename**: gruppo, GOM e release propagano il nuovo nome nei Claim (e nei References); i membri restano stringhe e il loro rename non viene propagato.
- **"Pagato"** = importo con data; **"Da pagare"** = importo senza data.
- Config gruppo → membri/comeback e status/categorie in `public/config.js`; i cataloghi modificabili dall'UI stanno su Notion.
- **Modalità pubblica**: il token Notion resta nel `localStorage` del browser; il prodotto può essere servito statico da `public/`. Il server Express resta disponibile come opzione self-hosted.
- **Demo**: fixture in `public/demo-data.js` + backend in `public/demo-api.js`; nessun token, nessuna chiamata Notion, analytics off, service worker non registrato.
- **Sicurezza**: CSP (`src/security.ts` + meta nelle pagine HTML), header `X-Frame-Options`/`nosniff`/`Referrer-Policy`; il CSP `img-src` include `'self' data: blob: https:` per template editor e immagini Notion.
- **Rate limit**: login 10 tentativi / 5 min per IP (reset al login riuscito), upload 30 / min.
- **Upload**: max 20 MB e verifica magic bytes (PNG, JPEG, GIF, WebP, HEIC, AVIF) in client e server. `/uploads` risponde 404.
- **Versione**: unica fonte in `package.json`; `/api/health` la legge runtime, `public/index.html` la espone in `meta[name="kc-version"]`.

## Git / GitHub

- Repo **privata**: `git@github.com:saturnhati/k-claims.git`.
- Branch di lavoro corrente: `public/client-app` (app pubblica + demo).
- Commit/push: `git add -A && git commit -m "..." && git push -u origin public/client-app`.
- CI GitHub Actions su `main`, `personal/notion-express`, `public/client-app`; unit e demo E2E sempre, smoke test solo con i secret del Notion di test.
- `.gitignore` esclude `node_modules/`, `public/uploads/`, `data/`, `dist/`, `.env`, `.env.test`, `data-test/`, `test-results/`, `ROADMAP.md`, `PUBLISHING-PLAN.md`.
