import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const APPLY = process.argv.includes("--yes");
const API = "https://api.notion.com/v1";
const VERSION = "2022-06-28";
const TEMPLATE_PAGE_ID =
  process.env.NOTION_TEMPLATE_PAGE_ID || "410dea377236813da116f1d054565bed";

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

function readFileEnv(name, envFile) {
  try {
    const content = fs.readFileSync(path.join(process.cwd(), envFile), "utf8");
    const match = content.match(new RegExp(`^\\s*${name}\\s*=\\s*["']?([^"'\\n]+)["']?\\s*$`, "m"));
    if (match) return match[1].trim();
  } catch {}
  return null;
}

const PROD_TOKEN = readShellEnv("NOTION_TOKEN");
const TEMPLATE_TOKEN = process.env.TEMPLATE_NOTION_TOKEN || readFileEnv("NOTION_TOKEN", ".env.test");
const GROUPS_DB_ID = readFileEnv("NOTION_GROUPS_DB_ID", ".env");
const RELEASES_DB_ID = readFileEnv("NOTION_RELEASES_DB_ID", ".env");

if (!PROD_TOKEN || !TEMPLATE_TOKEN || !GROUPS_DB_ID || !RELEASES_DB_ID) {
  console.error("Servono i token e gli ID Groups/Releases di produzione.");
  process.exit(1);
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function api(token, method, urlPath, body) {
  for (let attempt = 0; attempt < 5; attempt++) {
    const res = await fetch(API + urlPath, {
      method,
      headers: {
        Authorization: `Bearer ${token}`,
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
      await sleep(500 * 2 ** attempt);
      continue;
    }
    throw new Error(`${method} ${urlPath} -> ${res.status}: ${data.message || text}`);
  }
  throw new Error(`${method} ${urlPath}: troppi tentativi`);
}

async function queryAll(token, dbId) {
  const rows = [];
  let cursor;
  do {
    const data = await api(token, "POST", `/databases/${dbId}/query`, {
      page_size: 100,
      ...(cursor ? { start_cursor: cursor } : {}),
    });
    rows.push(...(data.results || []));
    cursor = data.has_more ? data.next_cursor : undefined;
  } while (cursor);
  return rows;
}

async function listChildren(token, blockId) {
  const results = [];
  let cursor;
  do {
    const params = new URLSearchParams({ page_size: "100" });
    if (cursor) params.set("start_cursor", cursor);
    const data = await api(token, "GET", `/blocks/${blockId}/children?${params}`);
    results.push(...(data.results || []));
    cursor = data.has_more ? data.next_cursor : undefined;
  } while (cursor);
  return results;
}

function titleOf(page) {
  return (page.properties?.Name?.title || []).map((t) => t.plain_text).join("");
}

function multiOf(page, key) {
  return (page.properties?.[key]?.multi_select || []).map((o) => o.name);
}

function checkboxOf(page, key) {
  return Boolean(page.properties?.[key]?.checkbox);
}

function selectOf(page, key) {
  return page.properties?.[key]?.select?.name || "";
}

function dateOf(page, key) {
  return page.properties?.[key]?.date?.start || null;
}

function textOf(page, key) {
  return (page.properties?.[key]?.rich_text || []).map((t) => t.plain_text).join("");
}

const children = await listChildren(TEMPLATE_TOKEN, TEMPLATE_PAGE_ID);
const templateDbs = {};
for (const block of children) {
  if (block.type === "child_database") {
    templateDbs[block.child_database?.title] = block.id;
  }
}
if (!templateDbs.Groups || !templateDbs.Releases) {
  console.error("Database Groups/Releases non trovati nel template.");
  process.exit(1);
}

const [prodGroups, prodReleases, templateGroups, templateReleases] = await Promise.all([
  queryAll(PROD_TOKEN, GROUPS_DB_ID),
  queryAll(PROD_TOKEN, RELEASES_DB_ID),
  queryAll(TEMPLATE_TOKEN, templateDbs.Groups),
  queryAll(TEMPLATE_TOKEN, templateDbs.Releases),
]);

const existingGroupNames = new Set(templateGroups.map(titleOf));
const existingReleaseKeys = new Set(
  templateReleases.map((page) => `${selectOf(page, "Group")}::${titleOf(page)}`),
);

const groupsToCreate = prodGroups.filter((page) => !existingGroupNames.has(titleOf(page)));
const releasesToCreate = prodReleases.filter(
  (page) => !existingReleaseKeys.has(`${selectOf(page, "Group")}::${titleOf(page)}`),
);

console.log(`Groups da copiare: ${groupsToCreate.length}`);
for (const group of groupsToCreate) console.log(`  - ${titleOf(group)}`);
console.log(`Releases da copiare: ${releasesToCreate.length}`);

if (!APPLY) {
  console.log("\nDry-run completato. Rilancia con --yes per applicare.");
  process.exit(0);
}

for (const group of groupsToCreate) {
  const properties = {
    Name: { title: [{ type: "text", text: { content: titleOf(group) || "Senza nome" } }] },
    Members: { multi_select: multiOf(group, "Members").map((name) => ({ name })) },
    Comebacks: { multi_select: multiOf(group, "Comebacks").map((name) => ({ name })) },
    Followed: { checkbox: checkboxOf(group, "Followed") },
  };
  await api(TEMPLATE_TOKEN, "POST", "/pages", {
    parent: { database_id: templateDbs.Groups },
    properties,
  });
  console.log(`  aggiunto gruppo ${titleOf(group)}`);
  await sleep(350);
}

for (const release of releasesToCreate) {
  const properties = {
    Name: { title: [{ type: "text", text: { content: titleOf(release) || "Senza nome" } }] },
    Group: { select: { name: selectOf(release, "Group") || "Altro" } },
    Notes: {
      rich_text: textOf(release, "Notes")
        ? [{ type: "text", text: { content: textOf(release, "Notes") } }]
        : [],
    },
  };
  const date = dateOf(release, "Date");
  if (date) properties.Date = { date: { start: date } };
  await api(TEMPLATE_TOKEN, "POST", "/pages", {
    parent: { database_id: templateDbs.Releases },
    properties,
  });
  console.log(`  aggiunta release ${titleOf(release)} · ${selectOf(release, "Group")}`);
  await sleep(350);
}

console.log("\nTemplate popolato.");
