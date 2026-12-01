import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const APPLY = process.argv.includes("--yes");
const API = "https://api.notion.com/v1";
const VERSION = "2022-06-28";

function readEnv(name) {
  if (process.env[name]) return process.env[name].trim();
  const files = [".zshenv", ".zshrc", ".zprofile", ".bash_profile", ".bashrc", ".profile"];
  const re = new RegExp(`^\\s*(?:export\\s+)?${name}\\s*=\\s*["']?([^"'\\n]+)["']?\\s*$`, "m");
  for (const file of files) {
    try {
      const match = fs.readFileSync(path.join(os.homedir(), file), "utf8").match(re);
      if (match) return match[1].trim();
    } catch {}
  }
  return null;
}

const TOKEN = readEnv("NOTION_TOKEN");
const PARENT = process.env.NOTION_TEMPLATE_PAGE_ID || readEnv("NOTION_TEMPLATE_PAGE_ID");
const TITLE = process.env.NOTION_TEMPLATE_TITLE || "K-Claims Template";
if (!TOKEN || !PARENT) {
  console.error("Servono NOTION_TOKEN e NOTION_TEMPLATE_PAGE_ID (o come primo argomento: node script.mjs <page_id> --yes).");
  process.exit(1);
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function api(method, urlPath, body) {
  for (let attempt = 0; attempt < 5; attempt++) {
    const res = await fetch(API + urlPath, {
      method,
      headers: {
        Authorization: `Bearer ${TOKEN}`,
        "Notion-Version": VERSION,
        "Content-Type": "application/json",
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const text = await res.text();
    let data;
    try {
      data = text ? JSON.parse(text) : {};
    } catch {
      data = { message: text };
    }
    if (res.ok) return data;
    if ([429, 502, 503, 504].includes(res.status) && attempt < 4) {
      await sleep(400 * 2 ** attempt);
      continue;
    }
    throw new Error(`${method} ${urlPath} -> ${res.status}: ${data.message || text}`);
  }
  throw new Error(`${method} ${urlPath}: troppi tentativi`);
}

async function listChildren(blockId) {
  const results = [];
  let cursor;
  do {
    const params = new URLSearchParams({ page_size: "100" });
    if (cursor) params.set("start_cursor", cursor);
    const data = await api("GET", `/blocks/${blockId}/children?${params}`);
    results.push(...data.results);
    cursor = data.has_more ? data.next_cursor : undefined;
  } while (cursor);
  return results;
}

const databases = {
  Claims: {
    Item: { title: {} },
    Group: { select: { options: [] } },
    Comeback: { select: { options: [] } },
    Category: {
      select: {
        options: [{ name: "Album" }, { name: "POB" }, { name: "Merch" }, { name: "Altro" }],
      },
    },
    Shop: { select: { options: [] } },
    GOM: { select: { options: [] } },
    Status: {
      select: {
        options: [
          { name: "Friend" },
          { name: "Claimed & Waiting" },
          { name: "Proxy" },
          { name: "GOM" },
          { name: "Received" },
          { name: "Cancelled" },
          { name: "Gifted" },
        ],
      },
    },
    "Member(s)": { multi_select: { options: [] } },
    "Members detail": { rich_text: {} },
    Round: { number: {} },
    "Item type": { select: { options: [] } },
    "Claim type": { select: { options: [] } },
    Init: { number: {} },
    "Init date": { date: {} },
    EMS: { number: {} },
    "EMS date": { date: {} },
    Customs: { number: {} },
    "Customs date": { date: {} },
    Doms: { number: {} },
    "Doms date": { date: {} },
    "Payment method": {
      multi_select: {
        options: [{ name: "Revolut" }, { name: "Paypal" }, { name: "Bancomat Pay" }],
      },
    },
    Masterlist: { url: {} },
    Claimed: { date: {} },
    "Batch filled?": { checkbox: {} },
    Notes: { rich_text: {} },
    IMG: { files: {} },
    "Deleted at": { date: {} },
  },
  Groups: {
    Name: { title: {} },
    Members: { multi_select: { options: [] } },
    Comebacks: { multi_select: { options: [] } },
    Followed: { checkbox: {} },
  },
  Releases: {
    Name: { title: {} },
    Group: { select: { options: [] } },
    Date: { date: {} },
    Notes: { rich_text: {} },
  },
  GOMs: {
    Handle: { title: {} },
    Notes: { rich_text: {} },
    Instagram: { url: {} },
    Reliability: { select: { options: [] } },
  },
  Albums: {
    Name: { title: {} },
    Artist: { select: { options: [] } },
    Type: {
      select: {
        options: [{ name: "Album" }, { name: "Merch" }],
      },
    },
    Image: { files: {} },
    Hashtags: { multi_select: { options: [] } },
    Quantity: { number: {} },
    ISO: { checkbox: {} },
    WTT: { checkbox: {} },
    WTS: { checkbox: {} },
    OTW: { checkbox: {} },
    Notes: { rich_text: {} },
  },
  Photocards: {
    Name: { title: {} },
    Group: { select: { options: [] } },
    "Member(s)": { multi_select: { options: [] } },
      Type: {
      select: {
        options: [
          { name: "Album" },
          { name: "POB/LD" },
          { name: "Merch" },
          { name: "Broadcast/Event" },
        ],
      },
    },
    Shop: { select: { options: [] } },
    Round: { number: {} },
    "Event / Venue / Shop": { rich_text: {} },
    "Merch type": { rich_text: {} },
    Hashtags: { multi_select: { options: [] } },
    Image: { files: {} },
    Quantity: { number: {} },
    ISO: { checkbox: {} },
    WTT: { checkbox: {} },
    WTS: { checkbox: {} },
    OTW: { checkbox: {} },
    Notes: { rich_text: {} },
  },
};

let templatePage = null;
for (const block of await listChildren(PARENT)) {
  if (block.type === "child_page" && block.child_page?.title === TITLE) {
    templatePage = { id: block.id, title: TITLE };
    break;
  }
}

if (!templatePage) {
  console.log(`Creo la pagina "${TITLE}"`);
  if (APPLY) {
    const page = await api("POST", "/pages", {
      parent: { type: "page_id", page_id: PARENT },
      properties: {
        title: { title: [{ type: "text", text: { content: TITLE } }] },
      },
    });
    templatePage = { id: page.id, title: TITLE };
  }
}

if (!templatePage && !APPLY) {
  console.log("Dry-run: creerei la pagina. Rilancia con --yes per applicare.");
  process.exit(0);
}

const children = await listChildren(templatePage.id);
const existing = {};
for (const block of children) {
  if (block.type === "child_database") {
    existing[block.child_database?.title] = block.id;
  }
}

const ids = {};
for (const [title, properties] of Object.entries(databases)) {
  if (existing[title]) {
    ids[title] = existing[title];
    console.log(`${title}: già presente (${ids[title]})`);
    continue;
  }
  console.log(`${title}: da creare`);
  if (!APPLY) continue;
  const propertiesWithRelations =
    title === "Photocards"
      ? {
          ...properties,
          Release: {
            relation: {
              database_id: ids.Releases,
              type: "single_property",
              single_property: {},
            },
          },
        }
      : properties;
  const db = await api("POST", "/databases", {
    parent: { type: "page_id", page_id: templatePage.id },
    title: [{ type: "text", text: { content: title } }],
    properties: propertiesWithRelations,
  });
  ids[title] = db.id;
  console.log(`  creato ${ids[title]}`);
}

if (!APPLY) {
  console.log("\nDry-run completato. Rilancia con --yes per applicare.");
  process.exit(0);
}

console.log("\nTemplate pronto.");
console.log("Pagina:", templatePage.id);
console.log("Database:", JSON.stringify(ids, null, 2));
console.log(
  "\nPubblica la pagina con condivisione web e 'Consenti duplicazione'. " +
    "Gli utenti la duplicano, condividono la copia con la loro integrazione e inseriscono l'ID pagina nell'app. " +
    "Le viste (filtri/ordinamenti) vanno configurate manualmente in Notion: l'API non le crea.",
);
