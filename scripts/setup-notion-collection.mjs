import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const APPLY = process.argv.includes("--yes");
const API = "https://api.notion.com/v1";
const VERSION = "2022-06-28";

function readShellEnv(name) {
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

function readFileEnv(name) {
  const envFile = process.env.ENV_FILE || ".env";
  try {
    const content = fs.readFileSync(path.join(process.cwd(), envFile), "utf8");
    const match = content.match(new RegExp(`^\\s*${name}\\s*=\\s*["']?([^"'\\n]+)["']?\\s*$`, "m"));
    if (match) return match[1].trim();
  } catch {}
  return null;
}

const TOKEN = readShellEnv("NOTION_TOKEN");
const PARENT = process.env.NOTION_PARENT_PAGE_ID || readFileEnv("NOTION_PARENT_PAGE_ID");
if (!TOKEN || !PARENT) {
  console.error("Servono NOTION_TOKEN e NOTION_PARENT_PAGE_ID.");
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
    const error = new Error(`${method} ${urlPath} -> ${res.status}: ${data.message || text}`);
    error.status = res.status;
    error.body = data;
    throw error;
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

function updateEnvFile(values) {
  const file = path.join(process.cwd(), process.env.ENV_FILE || ".env");
  let lines = [];
  try {
    lines = fs.readFileSync(file, "utf8").split("\n");
  } catch {}
  for (const [key, value] of Object.entries(values)) {
    const index = lines.findIndex((line) => line.startsWith(`${key}=`));
    const line = `${key}="${value}"`;
    if (index >= 0) lines[index] = line;
    else lines.push(line);
  }
  fs.writeFileSync(
    file,
    lines.filter((line, i, arr) => !(line === "" && i === arr.length - 1)).join("\n") + "\n",
  );
}

const children = await listChildren(PARENT);
const existing = {};
for (const block of children) {
  if (block.type === "child_database") {
    existing[block.child_database?.title] = block.id;
  }
}

const releasesId = readFileEnv("NOTION_RELEASES_DB_ID") || existing.Releases;
if (!releasesId) {
  console.error("Releases DB non trovata: serve NOTION_RELEASES_DB_ID o una pagina con il DB Releases.");
  process.exit(1);
}

const albumProperties = {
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
};

let albumsId = readFileEnv("NOTION_ALBUMS_DB_ID") || existing.Albums;
if (albumsId) {
  console.log("Albums: già presente", albumsId);
} else if (APPLY) {
  const db = await api("POST", "/databases", {
    parent: { type: "page_id", page_id: PARENT },
    title: [{ type: "text", text: { content: "Albums" } }],
    properties: albumProperties,
  });
  albumsId = db.id;
  console.log("Albums: creato", albumsId);
} else {
  console.log("Albums: da creare");
}

const photocardProperties = {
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
  Event: { select: { options: [] } },
  Venue: { select: { options: [] } },
  "Merch type": { rich_text: {} },
  Release: {
    relation: {
      database_id: releasesId,
      type: "single_property",
      single_property: {},
    },
  },
  Hashtags: { multi_select: { options: [] } },
  Image: { files: {} },
  Quantity: { number: {} },
  ISO: { checkbox: {} },
  WTT: { checkbox: {} },
  WTS: { checkbox: {} },
  OTW: { checkbox: {} },
  Notes: { rich_text: {} },
};

let photocardsId = readFileEnv("NOTION_PHOTOCARDS_DB_ID") || existing.Photocards;
if (photocardsId) {
  console.log("Photocards: già presente", photocardsId);
} else if (APPLY) {
  const db = await api("POST", "/databases", {
    parent: { type: "page_id", page_id: PARENT },
    title: [{ type: "text", text: { content: "Photocards" } }],
    properties: photocardProperties,
  });
  photocardsId = db.id;
  console.log("Photocards: creato", photocardsId);
} else {
  console.log("Photocards: da creare");
}

async function ensureProperty(dbId, name, definition) {
  const db = await api("GET", `/databases/${dbId}`);
  if (db.properties?.[name]) return false;
  await api("PATCH", `/databases/${dbId}`, {
    properties: { [name]: definition },
  });
  return true;
}

if (!APPLY) {
  console.log("\nDry-run completato. Rilancia con --yes per applicare.");
  process.exit(0);
}

if (await ensureProperty(albumsId, "OTW", { checkbox: {} })) {
  console.log("Albums: aggiunta proprietà OTW");
}
if (await ensureProperty(photocardsId, "OTW", { checkbox: {} })) {
  console.log("Photocards: aggiunta proprietà OTW");
}

updateEnvFile({
  NOTION_ALBUMS_DB_ID: albumsId,
  NOTION_PHOTOCARDS_DB_ID: photocardsId,
});

console.log("\nID salvati in", process.env.ENV_FILE || ".env");
console.log(JSON.stringify({ albums: albumsId, photocards: photocardsId }, null, 2));
