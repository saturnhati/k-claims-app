import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const APPLY = process.argv.includes("--yes");
const API = "https://api.notion.com/v1";
const VERSION = "2022-06-28";
const PROPERTY = "Members detail";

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
const DB_ID = process.env.NOTION_DB_ID || readFileEnv("NOTION_DB_ID");

if (!TOKEN || !DB_ID) {
  console.error("Servono NOTION_TOKEN e NOTION_DB_ID.");
  process.exit(1);
}

const headers = {
  Authorization: `Bearer ${TOKEN}`,
  "Notion-Version": VERSION,
  "Content-Type": "application/json",
};

const schemaRes = await fetch(`${API}/databases/${DB_ID}`, { headers });
const schema = await schemaRes.json();
if (!schemaRes.ok) {
  console.error(schema.message || `Errore ${schemaRes.status}`);
  process.exit(1);
}

if (schema.properties?.[PROPERTY]) {
  console.log(`${PROPERTY}: già presente`);
  process.exit(0);
}

console.log(`${PROPERTY}: da aggiungere`);
if (!APPLY) {
  console.log("Dry-run completato. Rilancia con --yes per applicare.");
  process.exit(0);
}

const res = await fetch(`${API}/databases/${DB_ID}`, {
  method: "PATCH",
  headers,
  body: JSON.stringify({ properties: { [PROPERTY]: { rich_text: {} } } }),
});
const data = await res.json();
if (!res.ok) {
  console.error(data.message || `Errore ${res.status}`);
  process.exit(1);
}
console.log(`${PROPERTY}: aggiunta`);
