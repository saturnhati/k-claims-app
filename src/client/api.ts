import { getConfig, setConfig, type AppConfig } from "../config.js";
import {
  archivePage,
  createFileUpload,
  createPage,
  getDatabase,
  getPage,
  listBlockChildren,
  queryDatabaseAll,
  sendFileUpload,
  updateDatabase,
  updatePage,
} from "../notion.js";
import { DBS, buildMeta, claimToProperties, normalizeRow } from "../normalize.js";
import { csvToClaims } from "../claims-csv.js";
import { buildBackup, restoreBackup } from "../backup.js";
import { sniffImageMime } from "../image-type.js";
import {
  createGom,
  createGroup,
  createReleaseRecord,
  deleteGom,
  deleteGroup,
  deleteRelease,
  getCatalogs,
  listGoms,
  listGroups,
  listReleases,
  seedGroups,
  updateGom,
  updateGroup,
  updateRelease,
} from "../catalogs.js";
import {
  createAlbum,
  createPhotocard,
  deleteAlbum,
  deletePhotocard,
  listAlbums,
  listPhotocards,
  updateAlbum,
  updatePhotocard,
} from "../collection.js";

const DB_KEY = "unified";
const TITLES: Record<string, keyof AppConfig> = {
  Claims: "claimsDbId",
  Groups: "groupsDbId",
  Releases: "releasesDbId",
  GOMs: "gomsDbId",
  Albums: "albumsDbId",
  Photocards: "photocardsDbId",
};

const TITLE_ALIASES: Record<string, keyof AppConfig> = {
  claim: "claimsDbId",
  claims: "claimsDbId",
  group: "groupsDbId",
  groups: "groupsDbId",
  release: "releasesDbId",
  releases: "releasesDbId",
  gom: "gomsDbId",
  goms: "gomsDbId",
  album: "albumsDbId",
  albums: "albumsDbId",
  photocard: "photocardsDbId",
  photocards: "photocardsDbId",
  "k claim": "claimsDbId",
  "k claims": "claimsDbId",
  kclaim: "claimsDbId",
  kclaims: "claimsDbId",
};

const NESTED_BLOCK_TYPES = new Set([
  "column_list",
  "column",
  "toggle",
  "callout",
  "synced_block",
]);

function normalizeDatabaseTitle(value: string): string {
  let text = String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
  text = text
    .replace(/\s+(copia|copy|duplicate|duplicato|backup)\b.*$/, "")
    .trim();
  text = text.replace(/\s+\d+$/, "").trim();
  return text;
}

function databaseKeyForTitle(value: string): keyof AppConfig | null {
  const normalized = normalizeDatabaseTitle(value);
  if (!normalized) return null;
  const direct = TITLE_ALIASES[normalized];
  if (direct) return direct;
  for (const [alias, key] of Object.entries(TITLE_ALIASES)) {
    if (normalized.startsWith(`${alias} `)) return key;
  }
  return null;
}

function pageIdFromInput(value: string): string {
  const raw = String(value || "").trim();
  if (!raw) throw new Error("URL pagina Notion mancante");
  const dashed = raw.match(
    /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i,
  );
  if (dashed) return dashed[0].replace(/-/g, "");
  const path = raw.split(/[?#]/)[0];
  const pathCandidates = path.match(/[0-9a-f]{32}/gi);
  if (pathCandidates?.length) {
    return pathCandidates[pathCandidates.length - 1];
  }
  const candidates = raw.match(/[0-9a-f]{32}/gi);
  if (candidates?.length) return candidates[candidates.length - 1];
  throw new Error("URL pagina Notion non valido");
}

function databaseKeyFromSchema(schema: any): keyof AppConfig | null {
  const properties = schema?.properties || {};
  const has = (name: string) => Boolean(properties[name]);
  if (
    has("Item") &&
    (has("Init") || has("EMS") || has("Customs") || has("Doms") || has("Status") || has("Comeback"))
  ) {
    return "claimsDbId";
  }
  if (has("Handle")) return "gomsDbId";
  if (has("Name") && has("Artist")) return "albumsDbId";
  if (
    has("Name") &&
    has("Type") &&
    (has("Member(s)") || has("Event / Venue / Shop") || has("Merch type") || has("Release") || has("Group"))
  ) {
    return "photocardsDbId";
  }
  if (has("Name") && has("Members")) return "groupsDbId";
  if (has("Name") && has("Group") && has("Date")) return "releasesDbId";
  return null;
}

async function findChildDatabases(
  blockId: string,
  depth = 0,
): Promise<Array<{ id: string; title: string }>> {
  const blocks = await listBlockChildren(blockId);
  const found: Array<{ id: string; title: string }> = [];
  for (const block of blocks) {
    if (block.type === "child_database") {
      found.push({
        id: block.id,
        title: String(block.child_database?.title || "").trim(),
      });
      continue;
    }
    if (depth < 3 && NESTED_BLOCK_TYPES.has(block.type)) {
      try {
        found.push(...(await findChildDatabases(block.id, depth + 1)));
      } catch {
        // blocco non leggibile: continua con gli altri
      }
    }
  }
  return found;
}

function parseBody(body: unknown): any {
  if (typeof body === "string") {
    try {
      return JSON.parse(body);
    } catch {
      return {};
    }
  }
  return body ?? {};
}

function deletedAtOf(page: any): string | null {
  return page.properties?.["Deleted at"]?.date?.start ?? null;
}

async function listClaims(includeTrash: boolean) {
  const rows = await queryDatabaseAll(DBS[DB_KEY].id);
  const claims = rows
    .filter((row) => !deletedAtOf(row))
    .map((row) => normalizeRow(DB_KEY, row))
    .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
  if (!includeTrash) return { claims };
  const trash = rows
    .filter((row) => Boolean(deletedAtOf(row)))
    .map((row) => normalizeRow(DB_KEY, row))
    .sort((a, b) => String(b.deletedAt).localeCompare(String(a.deletedAt)));
  return { claims, trash };
}

async function uploadFile(file: unknown, requestedName: string | null) {
  if (!(file instanceof Blob) || file.size === 0) {
    throw new Error("File mancante");
  }
  if (file.size > 20 * 1024 * 1024) {
    throw new Error("Immagine troppo grande (max 20 MB)");
  }
  const rawName =
    requestedName || (file instanceof File ? file.name : "") || "image";
  const filename =
    rawName.split(/[\\/]/).pop()?.replace(/["\r\n]/g, "").slice(0, 120) || "image";

  const head = new Uint8Array(await file.slice(0, 64).arrayBuffer());
  const contentType = sniffImageMime(head);
  if (!contentType) {
    throw new Error("Formato immagine non supportato");
  }

  const upload = await createFileUpload(filename, contentType);
  const sent = await sendFileUpload(upload.id, file, filename, contentType);
  if (sent.status !== "uploaded") {
    throw new Error("Upload su Notion non completato");
  }
  return { url: `notion-upload:${upload.id}` };
}

export async function connect(input: { token: string; page: string; name?: string }) {
  const token = String(input.token || "").trim();
  if (!token) throw new Error("Token Notion mancante");
  const parentPageId = pageIdFromInput(input.page);
  const profileName = String(input.name || "").trim().slice(0, 40) || "K-Claims";

  setConfig({
    token,
    claimsDbId: "",
    groupsDbId: "",
    releasesDbId: "",
    gomsDbId: "",
    albumsDbId: "",
    photocardsDbId: "",
    parentPageId,
    profileName,
  });

  const databases = await findChildDatabases(parentPageId);
  const found: Partial<Record<keyof AppConfig, string>> = {};
  for (const database of databases) {
    const key = databaseKeyForTitle(database.title);
    if (key && !found[key]) found[key] = database.id;
  }

  let missing = Object.keys(TITLES).filter((title) => !found[TITLES[title]]);
  if (missing.length) {
    const matchedIds = new Set(Object.values(found));
    for (const database of databases) {
      if (matchedIds.has(database.id)) continue;
      let schema: any = null;
      try {
        schema = await getDatabase(database.id);
      } catch {
        continue;
      }
      const key = databaseKeyFromSchema(schema);
      if (key && !found[key]) {
        found[key] = database.id;
        matchedIds.add(database.id);
      }
    }
    missing = Object.keys(TITLES).filter((title) => !found[TITLES[title]]);
  }

  if (missing.length) {
    const titles = databases
      .map((database) => database.title || "(senza titolo)")
      .filter(Boolean);
    const detail = titles.length
      ? `Trovati: ${titles.join(", ")}.`
      : "Non ho trovato database dentro questa pagina.";
    throw new Error(
      `Database non trovati nella pagina: ${missing.join(", ")}. ${detail} Usa il link della pagina che contiene i 6 database (non quello di una singola vista) e condividila con l'integrazione.`,
    );
  }

  const config: AppConfig = {
    token,
    claimsDbId: found.claimsDbId!,
    groupsDbId: found.groupsDbId!,
    releasesDbId: found.releasesDbId!,
    gomsDbId: found.gomsDbId!,
    albumsDbId: found.albumsDbId!,
    photocardsDbId: found.photocardsDbId!,
    parentPageId,
    profileName,
  };

  for (const key of Object.values(TITLES)) {
    await getDatabase(config[key] as string);
  }

  setConfig(config);
  return config;
}

const SCHEMA_VERSION = 5;
const schemaChecks = new Set<string>();

export async function ensureSchema() {
  const config = getConfig();
  if (!config.claimsDbId) return;
  const key = `kc-schema:${config.claimsDbId}`;
  try {
    if (localStorage.getItem(key) === String(SCHEMA_VERSION)) return;
  } catch {}
  if (schemaChecks.has(key)) return;
  schemaChecks.add(key);

  const claimsDb = await getDatabase(config.claimsDbId);
  const claimsAdditions: Record<string, unknown> = {};
  if (!claimsDb.properties?.["Members detail"]) {
    claimsAdditions["Members detail"] = { rich_text: {} };
  }
  if (!claimsDb.properties?.["Currency"]) {
    claimsAdditions["Currency"] = {
      select: { options: [{ name: "EUR" }, { name: "USD" }, { name: "GBP" }] },
    };
  }
  if (Object.keys(claimsAdditions).length) {
    await updateDatabase(config.claimsDbId, claimsAdditions);
  }

  for (const dbId of [config.albumsDbId, config.photocardsDbId]) {
    const db = await getDatabase(dbId);
    const properties = db.properties || {};
    const additions: Record<string, unknown> = {};
    for (const name of ["ISO", "WTT", "WTS", "OTW"]) {
      if (!properties[name]) additions[name] = { checkbox: {} };
    }
    if (dbId === config.photocardsDbId) {
      if (!properties["Event / Venue / Shop"]) {
        additions["Event / Venue / Shop"] = { rich_text: {} };
      }
      const typeProperty = properties.Type;
      if (typeProperty?.type === "select") {
        const options = typeProperty.select?.options || [];
        const missingTypes = ["POB/LD", "Broadcast/Event"].filter(
          (name) => !options.some((option: any) => option.name === name),
        );
        if (missingTypes.length) {
          additions.Type = {
            select: {
              options: [
                ...options.map((option: any) => ({
                  name: option.name,
                  ...(option.color ? { color: option.color } : {}),
                })),
                ...missingTypes.map((name) => ({ name })),
              ],
            },
          };
        }
      }
    }
    if (Object.keys(additions).length) {
      await updateDatabase(dbId, additions);
    }
  }

  try {
    localStorage.setItem(key, String(SCHEMA_VERSION));
  } catch {}
}

export function configure(config: AppConfig) {
  setConfig(config);
}

export async function request(
  path: string,
  opts: { method?: string; body?: unknown } = {},
) {
  const url = new URL(path, "https://kc.local");
  const route = url.pathname.replace(/^\/api/, "");
  const method = String(opts.method || "GET").toUpperCase();
  const body = parseBody(opts.body);

  if (route === "/auth/session") {
    return { user: { name: getConfig().profileName || "K-Claims" } };
  }
  if (route === "/auth/logout") {
    return { ok: true };
  }
  if (route === "/auth/update-user") {
    const name = String(body?.name || "").trim();
    if (!name) throw new Error("Nome mancante");
    setConfig({ ...getConfig(), profileName: name });
    return { user: { name } };
  }

  if (route === "/upload" && method === "POST") {
    return uploadFile(opts.body, url.searchParams.get("name"));
  }

  if (route === "/meta") {
    const schemas: Record<string, any> = {};
    for (const [key, cfg] of Object.entries(DBS)) {
      try {
        schemas[key] = await getDatabase((cfg as any).id);
      } catch {
        schemas[key] = null;
      }
    }
    return { dbs: buildMeta(schemas) };
  }

  if (route === "/catalogs" && method === "GET") {
    return getCatalogs();
  }

  if (route === "/claims" && method === "GET") {
    return listClaims(url.searchParams.get("includeTrash") === "1");
  }
  if (route === "/claims/trash" && method === "GET") {
    const rows = await queryDatabaseAll(DBS[DB_KEY].id);
    const claims = rows
      .filter((row) => Boolean(deletedAtOf(row)))
      .map((row) => normalizeRow(DB_KEY, row))
      .sort((a, b) => String(b.deletedAt).localeCompare(String(a.deletedAt)));
    return { claims };
  }
  if (route === "/claims" && method === "POST") {
    if (!String(body?.name ?? "").trim()) throw new Error("Nome mancante");
    const page = await createPage(
      DBS[DB_KEY].id,
      claimToProperties(DB_KEY, body),
    );
    return { claim: normalizeRow(DB_KEY, page) };
  }
  if (route === "/claims/import" && method === "POST") {
    const csv = body?.csv;
    if (typeof csv !== "string" || !csv.trim()) throw new Error("CSV mancante");
    const claims = csvToClaims(csv);
    if (!claims.length) throw new Error("CSV vuoto o senza dati");
    for (const claim of claims) {
      await createPage(DBS[DB_KEY].id, claimToProperties(DB_KEY, claim));
    }
    return { imported: claims.length };
  }

  const claimMatch = route.match(/^\/claims\/([^/]+)(\/restore|\/permanent)?$/);
  if (claimMatch) {
    const id = claimMatch[1];
    const action = claimMatch[2];
    if (action === "/restore" && method === "POST") {
      const page = await updatePage(id, { "Deleted at": { date: null } });
      return { claim: normalizeRow(DB_KEY, page) };
    }
    if (action === "/permanent" && method === "DELETE") {
      await getPage(id);
      await archivePage(id);
      return { ok: true };
    }
    if (!action && method === "PATCH") {
      if (body.name !== undefined && !String(body.name).trim()) {
        throw new Error("Nome mancante");
      }
      const existingPage = body.images !== undefined ? await getPage(id) : null;
      const properties = claimToProperties(DB_KEY, body, existingPage);
      if (!Object.keys(properties).length) {
        const page = existingPage ?? (await getPage(id));
        return { claim: normalizeRow(DB_KEY, page) };
      }
      const page = await updatePage(id, properties);
      return { claim: normalizeRow(DB_KEY, page) };
    }
    if (!action && method === "DELETE") {
      await getPage(id);
      await updatePage(id, {
        "Deleted at": { date: { start: new Date().toISOString() } },
      });
      return { ok: true };
    }
  }

  if (route === "/groups" && method === "GET") {
    return { groups: await listGroups() };
  }
  if (route === "/groups" && method === "POST") {
    if (!String(body?.name ?? "").trim()) throw new Error("Nome gruppo mancante");
    return { group: await createGroup(body) };
  }
  if (route === "/groups/seed" && method === "POST") {
    return { created: await seedGroups(body?.groups) };
  }
  const groupMatch = route.match(/^\/groups\/([^/]+)$/);
  if (groupMatch) {
    if (method === "PATCH") {
      const group = await updateGroup(groupMatch[1], body);
      if (!group) throw new Error("Gruppo non trovato");
      return { group };
    }
    if (method === "DELETE") {
      if (!(await deleteGroup(groupMatch[1]))) throw new Error("Gruppo non trovato");
      return { ok: true };
    }
  }

  if (route === "/goms" && method === "GET") {
    return { goms: await listGoms() };
  }
  if (route === "/goms" && method === "POST") {
    if (!String(body?.handle ?? "").trim()) throw new Error("Nick mancante");
    return { gom: await createGom(body) };
  }
  const gomMatch = route.match(/^\/goms\/([^/]+)$/);
  if (gomMatch) {
    if (method === "PATCH") {
      const gom = await updateGom(gomMatch[1], body);
      if (!gom) throw new Error("GOM non trovata");
      return { gom };
    }
    if (method === "DELETE") {
      if (!(await deleteGom(gomMatch[1]))) throw new Error("GOM non trovata");
      return { ok: true };
    }
  }

  if (route === "/releases" && method === "GET") {
    return { releases: await listReleases() };
  }
  if (route === "/releases" && method === "POST") {
    return { release: await createReleaseRecord(body) };
  }
  const releaseMatch = route.match(/^\/releases\/([^/]+)$/);
  if (releaseMatch) {
    if (method === "PATCH") {
      const release = await updateRelease(releaseMatch[1], body);
      if (!release) throw new Error("Release non trovata");
      return { release };
    }
    if (method === "DELETE") {
      if (!(await deleteRelease(releaseMatch[1]))) throw new Error("Release non trovata");
      return { ok: true };
    }
  }

  if (route === "/albums" && method === "GET") {
    return { albums: await listAlbums() };
  }
  if (route === "/albums" && method === "POST") {
    return { album: await createAlbum(body) };
  }
  const albumMatch = route.match(/^\/albums\/([^/]+)$/);
  if (albumMatch) {
    if (method === "PATCH") {
      const album = await updateAlbum(albumMatch[1], body);
      if (!album) throw new Error("Album non trovato");
      return { album };
    }
    if (method === "DELETE") {
      if (!(await deleteAlbum(albumMatch[1]))) throw new Error("Album non trovato");
      return { ok: true };
    }
  }

  if (route === "/photocards" && method === "GET") {
    return { photocards: await listPhotocards() };
  }
  if (route === "/photocards" && method === "POST") {
    return { photocard: await createPhotocard(body) };
  }
  const photocardMatch = route.match(/^\/photocards\/([^/]+)$/);
  if (photocardMatch) {
    if (method === "PATCH") {
      const photocard = await updatePhotocard(photocardMatch[1], body);
      if (!photocard) throw new Error("Photocard non trovata");
      return { photocard };
    }
    if (method === "DELETE") {
      if (!(await deletePhotocard(photocardMatch[1]))) {
        throw new Error("Photocard non trovata");
      }
      return { ok: true };
    }
  }

  if (route === "/backup" && method === "GET") {
    return buildBackup(getConfig().profileName || "K-Claims");
  }
  if (route === "/backup/restore" && method === "POST") {
    const result = await restoreBackup(
      body?.backup,
      getConfig().profileName || "K-Claims",
    );
    if (result.profileName) {
      setConfig({ ...getConfig(), profileName: result.profileName });
    }
    return { restored: result.restored };
  }

  throw new Error(`Endpoint non supportato: ${method} ${route}`);
}
