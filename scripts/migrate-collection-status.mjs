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
  readFileEnv("NOTION_TOKEN") ||
  readShellEnv("NOTION_TOKEN");
const ALBUMS_DB_ID = process.env.NOTION_ALBUMS_DB_ID || readFileEnv("NOTION_ALBUMS_DB_ID");
const PHOTOCARDS_DB_ID =
  process.env.NOTION_PHOTOCARDS_DB_ID || readFileEnv("NOTION_PHOTOCARDS_DB_ID");

if (!TOKEN || !ALBUMS_DB_ID || !PHOTOCARDS_DB_ID) {
  console.error("Servono NOTION_TOKEN, NOTION_ALBUMS_DB_ID e NOTION_PHOTOCARDS_DB_ID.");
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

function planFor(schema, dbId) {
  const properties = schema.properties || {};
  const has = (name) => Boolean(properties[name]);
  const actions = [];
  if (!has("ISO") && has("Wishlist")) {
    actions.push({ type: "rename", from: "Wishlist", to: "ISO" });
  } else if (!has("ISO")) {
    actions.push({ type: "add", name: "ISO" });
  } else if (has("Wishlist")) {
    actions.push({ type: "warning", message: "ISO e Wishlist coesistono: Wishlist non verrà rimossa" });
  }
  for (const name of ["WTT", "WTS", "OTW"]) {
    if (!has(name)) actions.push({ type: "add", name });
  }
  return { dbId, actions };
}

const databases = [
  { label: "Albums", id: ALBUMS_DB_ID },
  { label: "Photocards", id: PHOTOCARDS_DB_ID },
];

for (const db of databases) {
  const schema = await api("GET", `/databases/${db.id}`);
  console.log(`\n${db.label} ${db.id}`);
  const plan = planFor(schema, db.id);
  if (!plan.actions.length) {
    console.log("  nessuna modifica");
    continue;
  }
  for (const action of plan.actions) {
    if (action.type === "rename") {
      console.log(`  rinomina ${action.from} -> ${action.to}`);
      if (APPLY) {
        await api("PATCH", `/databases/${db.id}`, {
          properties: {
            [action.from]: { name: action.to, checkbox: {} },
          },
        });
      }
    } else if (action.type === "add") {
      console.log(`  aggiungi ${action.name}`);
      if (APPLY) {
        await api("PATCH", `/databases/${db.id}`, {
          properties: { [action.name]: { checkbox: {} } },
        });
      }
    } else if (action.type === "warning") {
      console.log(`  avviso: ${action.message}`);
    }
  }
}

if (!APPLY) {
  console.log("\nDry-run completato. Rilancia con --yes per applicare.");
}
