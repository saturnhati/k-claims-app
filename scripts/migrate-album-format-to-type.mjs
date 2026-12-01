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

const TOKEN =
  process.env.NOTION_TOKEN ||
  readShellEnv("NOTION_TOKEN") ||
  readFileEnv("NOTION_TOKEN");
const ALBUMS_DB_ID = process.env.NOTION_ALBUMS_DB_ID || readFileEnv("NOTION_ALBUMS_DB_ID");

if (!TOKEN || !ALBUMS_DB_ID) {
  console.error("Servono NOTION_TOKEN e NOTION_ALBUMS_DB_ID.");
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

async function queryAllPages(databaseId) {
  const pages = [];
  let cursor;
  do {
    const data = await api("POST", `/databases/${databaseId}/query`, {
      page_size: 100,
      ...(cursor ? { start_cursor: cursor } : {}),
    });
    pages.push(...(data.results || []));
    cursor = data.has_more ? data.next_cursor : undefined;
  } while (cursor);
  return pages;
}

function textOf(page, property) {
  return (page.properties?.[property]?.title || [])
    .map((item) => item.plain_text)
    .join("");
}

function normalizeType(format) {
  if (!format) return null;
  return format === "Merch" ? "Merch" : "Album";
}

const database = await api("GET", `/databases/${ALBUMS_DB_ID}`);
const hasType = Boolean(database.properties?.Type);
const hasFormat = Boolean(database.properties?.Format);

console.log("DB:", ALBUMS_DB_ID);
console.log("Type:", hasType ? "presente" : "da creare");
console.log("Format:", hasFormat ? "presente" : "assente");

const pages = await queryAllPages(ALBUMS_DB_ID);
const updates = [];
for (const page of pages) {
  const currentType = page.properties?.Type?.select?.name || "";
  if (currentType) continue;
  const format = page.properties?.Format?.select?.name || "";
  const type = normalizeType(format);
  if (!type) continue;
  updates.push({ id: page.id, name: textOf(page, "Name"), format, type });
}

console.log("Pagine da aggiornare:", updates.length);
for (const update of updates.slice(0, 10)) {
  console.log(`- ${update.name || update.id}: ${update.format || "—"} -> ${update.type}`);
}
if (updates.length > 10) console.log(`- ... e altre ${updates.length - 10}`);

if (!APPLY) {
  console.log("\nDry-run completato. Rilancia con --yes per applicare.");
  process.exit(0);
}

if (!hasType) {
  await api("PATCH", `/databases/${ALBUMS_DB_ID}`, {
    properties: {
      Type: {
        select: {
          options: [{ name: "Album" }, { name: "Merch" }],
        },
      },
    },
  });
  console.log("Type: creato");
}

for (const update of updates) {
  await api("PATCH", `/pages/${update.id}`, {
    properties: {
      Type: { select: { name: update.type } },
    },
  });
}
console.log(`Pagine aggiornate: ${updates.length}`);

if (hasFormat) {
  await api("PATCH", `/databases/${ALBUMS_DB_ID}`, {
    properties: { Format: null },
  });
  console.log("Format: rimosso");
}

console.log("Migrazione completata.");
