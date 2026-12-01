import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import vm from "node:vm";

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
const CLAIMS_DB = readEnv("NOTION_DB_ID");
if (!TOKEN || !CLAIMS_DB) {
  console.error("Servono NOTION_TOKEN e NOTION_DB_ID.");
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

async function queryAll(databaseId) {
  const results = [];
  let cursor;
  do {
    const body = { page_size: 100 };
    if (cursor) body.start_cursor = cursor;
    const data = await api("POST", `/databases/${databaseId}/query`, body);
    results.push(...data.results);
    cursor = data.has_more ? data.next_cursor : undefined;
  } while (cursor);
  return results;
}

function titleOf(page, property) {
  return (page.properties?.[property]?.title || []).map((t) => t.plain_text).join("");
}

function loadConfig() {
  try {
    const code = fs.readFileSync(path.join(process.cwd(), "public", "config.js"), "utf8");
    const context = {};
    vm.createContext(context);
    vm.runInContext(
      `${code}\n;globalThis.__cfg = { GROUP_MEMBERS, GROUP_COMEBACKS };`,
      context,
    );
    return context.__cfg;
  } catch {
    return { GROUP_MEMBERS: {}, GROUP_COMEBACKS: {} };
  }
}

function updateEnvFile(values) {
  const file = path.join(process.cwd(), ".env");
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
  fs.writeFileSync(file, lines.filter((line, i, arr) => !(line === "" && i === arr.length - 1)).join("\n") + "\n");
}

const claimsDb = await api("GET", `/databases/${CLAIMS_DB}`);
const rootPageId = claimsDb.parent?.page_id;
if (!rootPageId) {
  console.error("Il DB Claims non è dentro una pagina: impossibile creare la pagina parent.");
  process.exit(1);
}

let parentPage = null;
for (const block of await listChildren(rootPageId)) {
  if (block.type === "child_page" && block.child_page?.title === "K-Claims") {
    parentPage = { id: block.id, title: "K-Claims" };
    break;
  }
}
if (!parentPage) {
  console.log(`Creo la pagina "K-Claims" sotto ${rootPageId}`);
  if (APPLY) {
    const page = await api("POST", "/pages", {
      parent: { type: "page_id", page_id: rootPageId },
      properties: { title: { title: [{ type: "text", text: { content: "K-Claims" } }] } },
    });
    parentPage = { id: page.id, title: "K-Claims" };
  }
}
const parentId = parentPage?.id;
console.log("Pagina parent:", parentId || "(dry-run, non creata)");

if (!parentId && !APPLY) {
  console.log("Dry-run: mi fermo qui. Rilancia con --yes per applicare.");
  process.exit(0);
}

if (claimsDb.parent?.page_id !== parentId) {
  console.log(
    "\nAZIONE MANUALE: sposta il database K-Claims dentro la pagina K-Claims " +
      "(menu ··· → Sposta in / Move to). L'API Notion non permette di spostarlo.",
  );
}

const catalogs = {
  groups: {
    title: "Groups",
    properties: {
      Name: { title: {} },
      Members: { multi_select: { options: [] } },
      Comebacks: { multi_select: { options: [] } },
      Followed: { checkbox: {} },
    },
  },
  releases: {
    title: "Releases",
    properties: {
      Name: { title: {} },
      Group: { select: { options: [] } },
      Date: { date: {} },
      Notes: { rich_text: {} },
    },
  },
  goms: {
    title: "GOMs",
    properties: {
      Handle: { title: {} },
      Notes: { rich_text: {} },
      Instagram: { url: {} },
      Reliability: { select: { options: [] } },
    },
  },
};

const children = await listChildren(parentId);
const existing = {};
for (const block of children) {
  if (block.type === "child_database") {
    existing[block.child_database?.title] = block.id;
  }
}

const ids = {};
for (const [key, spec] of Object.entries(catalogs)) {
  if (existing[spec.title]) {
    ids[key] = existing[spec.title];
    console.log(`${spec.title}: già presente (${ids[key]})`);
  } else {
    console.log(`${spec.title}: da creare`);
    if (APPLY) {
      const db = await api("POST", "/databases", {
        parent: { type: "page_id", page_id: parentId },
        title: [{ type: "text", text: { content: spec.title } }],
        properties: spec.properties,
      });
      ids[key] = db.id;
      console.log(`  creato ${ids[key]}`);
    }
  }
}

if (!APPLY) {
  console.log("\nDry-run completato. Rilancia con --yes per applicare.");
  process.exit(0);
}

const config = loadConfig();
const claims = await queryAll(CLAIMS_DB);

const groupMembers = {};
const groupComebacks = {};
const gomHandles = new Set();
const releases = new Map();

function addGroup(name) {
  if (!name) return;
  groupMembers[name] = groupMembers[name] || new Set();
  groupComebacks[name] = groupComebacks[name] || new Set();
}

for (const [name, members] of Object.entries(config.GROUP_MEMBERS || {})) {
  addGroup(name);
  for (const member of members) groupMembers[name].add(member);
  for (const comeback of config.GROUP_COMEBACKS?.[name] || []) {
    groupComebacks[name].add(comeback);
    releases.set(`${name}::${comeback}`, { group: name, comeback });
  }
}

for (const page of claims) {
  const group = page.properties?.Group?.select?.name;
  const comeback = page.properties?.Comeback?.select?.name;
  const members = (page.properties?.["Member(s)"]?.multi_select || []).map((o) => o.name);
  const gom = page.properties?.GOM?.select?.name;
  addGroup(group);
  if (group) {
    for (const member of members) groupMembers[group].add(member);
    if (comeback) {
      groupComebacks[group].add(comeback);
      releases.set(`${group}::${comeback}`, { group, comeback });
    }
  }
  if (gom && gom !== "Missing") gomHandles.add(gom);
}

const existingGroups = new Set(
  (await queryAll(ids.groups)).map((p) => titleOf(p, "Name")),
);
let createdGroups = 0;
for (const [name, members] of Object.entries(groupMembers)) {
  if (existingGroups.has(name)) continue;
  await api("POST", "/pages", {
    parent: { database_id: ids.groups },
    properties: {
      Name: { title: [{ type: "text", text: { content: name } }] },
      Members: { multi_select: [...members].map((n) => ({ name: n })) },
      Comebacks: { multi_select: [...groupComebacks[name]].map((n) => ({ name: n })) },
      Followed: { checkbox: true },
    },
  });
  createdGroups++;
  await sleep(250);
}
console.log(`Gruppi creati: ${createdGroups}`);

const existingReleases = new Set(
  (await queryAll(ids.releases)).map((p) => {
    const group = p.properties?.Group?.select?.name || "";
    return `${group}::${titleOf(p, "Name")}`;
  }),
);
let createdReleases = 0;
for (const [key, release] of releases) {
  if (existingReleases.has(key)) continue;
  await api("POST", "/pages", {
    parent: { database_id: ids.releases },
    properties: {
      Name: { title: [{ type: "text", text: { content: release.comeback } }] },
      Group: { select: { name: release.group } },
    },
  });
  createdReleases++;
  await sleep(250);
}
console.log(`Releases creati: ${createdReleases}`);

const existingGoms = new Set((await queryAll(ids.goms)).map((p) => titleOf(p, "Handle")));
let createdGoms = 0;
for (const handle of gomHandles) {
  if (existingGoms.has(handle)) continue;
  await api("POST", "/pages", {
    parent: { database_id: ids.goms },
    properties: {
      Handle: { title: [{ type: "text", text: { content: handle } }] },
    },
  });
  createdGoms++;
  await sleep(250);
}
console.log(`GOM creati: ${createdGoms}`);

updateEnvFile({
  NOTION_PARENT_PAGE_ID: parentId,
  NOTION_GROUPS_DB_ID: ids.groups,
  NOTION_RELEASES_DB_ID: ids.releases,
  NOTION_GOMS_DB_ID: ids.goms,
});
console.log("\nID salvati in .env:");
console.log(JSON.stringify(ids, null, 2));
