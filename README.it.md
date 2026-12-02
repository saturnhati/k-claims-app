# K-Claims

Tracker personale per claim K-pop (album / POB / merch) con **Notion come fonte di verità**. Frontend vanilla, PWA installabile, due modalità d'uso:

- **App pubblica (default)**: statica, con il client Notion direttamente nel browser. Il token resta nel `localStorage` del dispositivo.
- **Server self-hosted (opzionale)**: Express + TypeScript con password unica. Il token resta in `.env` sul server.

C'è anche una **demo senza Notion**: `/?demo=1` carica dati finti, non contatta Notion e non attiva le statistiche.

Tutto in un posto: cosa hai claimato, da quale GOM e shop, per quale membro, quanto hai pagato (init / EMS / customs / spedizione domestica), cosa resta da pagare e dove si trova ogni articolo — con dashboard annuale e UI mobile.

🇮🇹 Italiano · [English](README.md)

## Funzionalità

- **Dashboard**: spesa per anno, importi da pagare, ripartizione init / EMS / customs / doms, spesa per mese e per GOM.
- **Filtri e ricerca**: gruppo, comeback, categoria, shop, GOM, status e membro.
- **Claim**: vista tabella o raggruppata per comeback.
- **Modalità d'uso**: Claims, Collezione o Entrambi, con schermata iniziale preferita.
- **Quick edit** e modifica completa dei claim (scrive su Notion).
- **Cataloghi**: Groups, Releases (album/comeback) e GOMs gestibili dall'app, salvati su Notion.
- **Collezione**: album fisici e photocard con immagine, quantità, ISO/WTT/WTS/OTW, tag, tipo (Album/POB-LD/Merch/Broadcast-Event), campi specifici per tipologia e relazione opzionale al release/comeback del gruppo.
- **Onboarding guidato**: guida con screenshot, import del QR di setup e pagina privacy.
- **Demo**: `?demo=1` con fixture locali, CRUD in memoria + `localStorage`, nessuna chiamata a Notion.
- **Aggiornamento automatico schema**: al primo avvio l'app aggiunge in modo additivo le opzioni Type e il campo Event / Venue / Shop se mancano.
- **Immagini**: upload su Notion (File Upload API) sia per i claim sia per la collezione.
- **Cestino**: elimina, ripristina o rimuovi definitivamente dall'app.
- **Export/import CSV e JSON**.
- **Backup completo JSON** di claim, cataloghi e collezione, con ripristino degli elementi mancanti.
- **Temi**: 14 palette (7 scure e 7 chiare), colore dell'icona PWA e lingua IT/EN.
- **PWA e responsive**: installabile, funziona su PC e telefono.

## Requisiti

- Node.js 20 o superiore (per build, sviluppo e test).
- Un account Notion con un'integrazione interna per l'uso reale. La demo non richiede Notion.

## Avvio rapido (app pubblica)

```sh
pnpm install
pnpm build            # tsc + bundle client (public/public-data.js)
node scripts/serve-public.mjs
```

Apri <http://localhost:3200/?public=1> per il client Notion nel browser, oppure <http://localhost:3200/?demo=1> per la demo.

In produzione il client pubblico è attivo su `app.kclaims.saturnhati.com`; su altri host si può forzare con `?public=1`.

## Onboarding Notion (6 database)

1. Duplica il template K-Claims: deve contenere i 6 database `Claims`, `Groups`, `Releases`, `GOMs`, `Albums` e `Photocards`.
2. Crea una **internal integration** in [notion.so/my-integrations](https://www.notion.so/my-integrations) con capability **Read content**, **Insert content** e **Update content**.
3. Condividi con l'integrazione la pagina che contiene i 6 database (non una singola vista).
4. Apri l'app e inserisci nome, token `ntn_...` e URL della pagina — oppure importa il QR di setup.

Il token e gli ID dei database vengono salvati **solo nel `localStorage` del dispositivo** (`kc-public-config`) e non vengono inviati a server K-Claims. Guida passo-passo: `guide.html`. Privacy e termini: `privacy.html`.

Per creare o popolare un template Notion da riga di comando:

```sh
NOTION_TEMPLATE_PAGE_ID="..." node scripts/create-notion-template.mjs --yes
node scripts/populate-template-catalogs.mjs --yes
```

## Modalità server (self-hosted)

Copia `.env.example` in `.env` e compila token, ID dei database, `APP_PASSWORD` e `APP_SECRET`:

```sh
pnpm dev                 # Express in sviluppo (porta 3000)
pnpm build && pnpm start # produzione (dist/index.js)
```

Apri <http://localhost:3000> e inserisci `APP_PASSWORD`. I valori possono stare in `.env` o in `~/.zshenv`. `.env`, `.env.test` e `data/` non vanno mai committati.

Il server serve il frontend da `public/`, la route `/uploads` risponde **404** e i vecchi file locali non servono più: le immagini vivono su Notion.

## Comandi

```sh
pnpm dev          # server Express in sviluppo (tsx watch)
pnpm build        # tsc + bundle client in public/public-data.js
pnpm start        # avvia dist/index.js
pnpm test:demo    # E2E demo su server statico, senza Notion
pnpm test:smoke   # E2E server: richiede .env.test e un Notion di test
```

## Architettura

```
src/
├── index.ts          # server Express: API + file statici
├── env.ts            # lettura variabili (.env, ambiente, ~/.zshenv)
├── version.ts        # versione da package.json (usata da /api/health)
├── notion.ts         # client Notion + File Upload API
├── normalize.ts      # mapping DB Claims <-> modello claim
├── catalogs.ts       # Groups, Releases, GOMs su Notion
├── collection.ts     # Albums e Photocards su Notion
├── session.ts        # password unica + cookie firmato
├── store.ts          # solo nome profilo (data/store.json)
├── claims-csv.ts     # export/import CSV
├── backup.ts         # backup e ripristino JSON
├── client/           # client Notion nel browser (modalità pubblica)
│   ├── main.ts       # entry bundle -> public/public-data.js
│   ├── api.ts        # stesse API del server, eseguite nel browser
│   └── qr.ts         # QR di setup
└── routes/           # auth, claims, groups, goms, releases, catalogs,
                      # albums, photocards, backup, upload, analytics
public/               # frontend vanilla + PWA
├── app.js            # UI, routing, demo mode (?demo=1)
├── demo-data.js      # fixture della demo
├── demo-api.js       # backend finto della demo (in memoria/localStorage)
├── public-data.js    # bundle generato da src/client (non modificare a mano)
├── boot.js, i18n.js, config.js, news.js, style.css
├── index.html, guide.html, privacy.html, offline.html
└── sw.js             # service worker (cache versionata)
scripts/
├── build-client.mjs          # esbuild -> public/public-data.js
├── serve-public.mjs          # server statico per demo/test
├── create-notion-template.mjs
├── populate-template-catalogs.mjs
├── setup-notion-catalogs.mjs
├── setup-notion-collection.mjs
└── migrate-*.mjs             # migrazioni dati Notion
tests/
├── smoke.spec.ts     # E2E server (Notion di test)
└── demo.spec.ts      # E2E demo (nessun segreto)
data/                 # store.json del profilo (GITIGNORED)
```

- **Notion è l'unica fonte dei dati**: claim, cataloghi (Groups/Releases/GOMs) e collezione (Albums/Photocards).
- **Modalità pubblica**: `src/client/api.ts` implementa gli stessi endpoint del server direttamente nel browser e viene compilato in `public/public-data.js`.
- **Demo**: `public/demo-api.js` espone `window.KCDemo.request()` con la stessa interfaccia; nessuna richiesta a Notion o analytics.
- **Immagini**: caricate su Notion e salvate nelle proprietà `IMG`/`Image`; gli URL scadono dopo ~1 ora e vengono rigenerati a ogni lettura.

## Versioning e CI

- La versione sta in `package.json`; `/api/health` la legge da lì, mentre `public/index.html` la espone con `meta[name="kc-version"]`.
- La CI GitHub Actions gira su `main`, `personal/notion-express` e `public/client-app`.
- I test unit (`pnpm test:unit`) e demo girano sempre (nessun segreto); gli smoke test server girano solo se i secret del Notion di test sono configurati.

## Sicurezza

- **CSP**: il frontend statico include una `Content-Security-Policy` in `index.html`, `guide.html`, `privacy.html` e `offline.html`. `img-src` consente `'self'`, `data:`, `blob:` e `https:` — così restano visibili sia gli sfondi di default del template editor (`/template/backgrounds/*.jpg`) sia le immagini caricate su Notion.
- **Header**: in modalità server vengono aggiunti anche `Content-Security-Policy`, `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy` e `Permissions-Policy` (`src/security.ts`).
- **Rate limiting**: login max 10 tentativi / 5 minuti per IP (il contatore si azzera al login riuscito); upload max 30 richieste / minuto.
- **Upload**: massimo 20 MB; il tipo reale viene verificato dai magic bytes (PNG, JPEG, GIF, WebP, HEIC, AVIF) sia nel client pubblico sia nel server. Il template editor non carica file sul server: gli sfondi di default e le immagini personalizzate locali non sono toccati.
- **`/uploads`** risponde sempre 404.
- Su hosting statico il meta CSP copre il contenuto; `frame-ancestors`/HSTS vanno configurati a livello di CDN o reverse proxy.

## Deploy

- **Statico (app pubblica)**: `pnpm build`, poi pubblica la cartella `public/` su CDN/hosting statico. La demo `?demo=1` funziona senza backend.
- **Server**: build e avvio di `dist/index.js` dietro Caddy/HTTPS con unit systemd. Escludi `.env*`, `public/uploads/` e `data/` dal deploy. La route `/uploads` risponde 404.
- **Dati**: restano su Notion; `data/store.json` contiene solo il nome profilo.

## Licenza

[MIT](LICENSE)
