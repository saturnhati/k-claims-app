import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const APPLY = process.argv.includes("--yes");
const API = "https://api.notion.com/v1";
const VERSION = "2022-06-28";
const NEW_TYPES = ["POB/LD", "Broadcast/Event"];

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

function readEnv(name) {
  if (process.env.ENV_FILE) {
    return readFileEnv(name) || process.env[name] || readShellEnv(name);
  }
  return process.env[name] || readFileEnv(name) || readShellEnv(name);
}

const TOKEN = readEnv("NOTION_TOKEN");
const DB_ID = readEnv("NOTION_PHOTOCARDS_DB_ID");

if (!TOKEN || !DB_ID) {
  console.error("Servono NOTION_TOKEN e NOTION_PHOTOCARDS_DB_ID.");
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

const typeProp = schema.properties?.Type;
if (!typeProp || typeProp.type !== "select") {
  console.error("La proprietà Type non esiste o non è un select.");
  process.exit(1);
}

const currentOptions = typeProp.select?.options || [];
const missingTypes = NEW_TYPES.filter(
  (name) => !currentOptions.some((option) => option.name === name),
);
const hasVenue = Boolean(schema.properties?.Venue);

const updates = {};
if (missingTypes.length) {
  updates.Type = {
    select: {
      options: [
        ...currentOptions.map((option) => ({
          name: option.name,
          ...(option.color ? { color: option.color } : {}),
        })),
        ...missingTypes.map((name) => ({ name })),
      ],
    },
  };
}
if (!hasVenue) updates.Venue = { select: { options: [] } };

console.log(`Photocards ${DB_ID}`);
console.log(`  Type mancanti: ${missingTypes.length ? missingTypes.join(", ") : "nessuno"}`);
console.log(`  Venue: ${hasVenue ? "già presente" : "da aggiungere"}`);

if (!Object.keys(updates).length) {
  console.log("Nessuna modifica necessaria.");
  process.exit(0);
}
if (!APPLY) {
  console.log("Dry-run completato. Rilancia con --yes per applicare.");
  process.exit(0);
}

const res = await fetch(`${API}/databases/${DB_ID}`, {
  method: "PATCH",
  headers,
  body: JSON.stringify({ properties: updates }),
});
const data = await res.json();
if (!res.ok) {
  console.error(data.message || `Errore ${res.status}`);
  process.exit(1);
}
console.log("Schema Photocards aggiornato.");
