import {
  archivePage,
  createPage,
  getPage,
  queryDatabaseAll,
  updatePage,
} from "./notion.js";
import { getConfig } from "./config.js";
import { DBS } from "./normalize.js";

export interface Group {
  id: string;
  name: string;
  members: string[];
  comebacks: string[];
  followed: boolean;
}

export interface Gom {
  id: string;
  handle: string;
  notes: string;
}

export interface Release {
  id: string;
  name: string;
  group: string;
  date: string | null;
  notes: string;
}

function normalizeList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.map((v) => String(v).trim()).filter(Boolean);
}

function conflict(message: string): Error {
  const error = new Error(message);
  (error as any).statusCode = 409;
  return error;
}

async function findPage(pageId: string): Promise<any | null> {
  try {
    return await getPage(pageId);
  } catch (error: any) {
    if (error?.statusCode === 404) return null;
    throw error;
  }
}

function titleOf(page: any, property: string): string {
  return (page.properties?.[property]?.title || [])
    .map((t: any) => t.plain_text)
    .join("");
}

function multiOf(page: any, property: string): string[] {
  return (page.properties?.[property]?.multi_select || []).map(
    (o: any) => o.name,
  );
}

function checkboxOf(page: any, property: string): boolean {
  return Boolean(page.properties?.[property]?.checkbox);
}

function selectOf(page: any, property: string): string {
  return page.properties?.[property]?.select?.name || "";
}

function dateOf(page: any, property: string): string | null {
  return page.properties?.[property]?.date?.start ?? null;
}

function textOf(page: any, property: string): string {
  return (page.properties?.[property]?.rich_text || [])
    .map((t: any) => t.plain_text)
    .join("");
}

const titleValue = (s: string) => ({
  title: [{ type: "text", text: { content: s } }],
});
const multiValue = (list: string[]) => ({
  multi_select: list.map((name) => ({ name })),
});
const richTextValue = (s: string) => ({
  rich_text: s ? [{ type: "text", text: { content: s } }] : [],
});

// ---- releases ----

function releaseOf(page: any): Release {
  return {
    id: page.id,
    name: titleOf(page, "Name"),
    group: selectOf(page, "Group"),
    date: dateOf(page, "Date"),
    notes: textOf(page, "Notes"),
  };
}

export async function listReleases(): Promise<Release[]> {
  const pages = await queryDatabaseAll(getConfig().releasesDbId);
  return pages
    .map(releaseOf)
    .sort(
      (a, b) =>
        a.group.localeCompare(b.group) || a.name.localeCompare(b.name),
    );
}

async function createRelease(
  group: string,
  name: string,
): Promise<Release> {
  const page = await createPage(getConfig().releasesDbId, {
    Name: titleValue(name),
    Group: { select: { name: group } },
  });
  return releaseOf(page);
}

export async function getRelease(releaseId: string): Promise<Release | null> {
  const page = await findPage(releaseId);
  return page ? releaseOf(page) : null;
}

async function findGroupPageByName(name: string): Promise<any | null> {
  const pages = await queryDatabaseAll(getConfig().groupsDbId);
  return pages.find((page) => titleOf(page, "Name") === name) ?? null;
}

async function syncGroupComebacks(groupName: string): Promise<void> {
  if (!groupName) return;
  const [page, releases] = await Promise.all([
    findGroupPageByName(groupName),
    listReleases(),
  ]);
  if (!page) return;
  const comebacks = releases
    .filter((release) => release.group === groupName)
    .map((release) => release.name)
    .filter((name) => !name.includes(","));
  await updatePage(page.id, { Comebacks: multiValue(comebacks) });
}

export async function createReleaseRecord(input: any): Promise<Release> {
  const name = String(input?.name ?? "").trim();
  const group = String(input?.group ?? "").trim();
  if (!name) {
    const error = new Error("Nome release mancante");
    (error as any).statusCode = 400;
    throw error;
  }
  if (!group) {
    const error = new Error("Gruppo mancante");
    (error as any).statusCode = 400;
    throw error;
  }
  const existing = await listReleases();
  if (existing.some((r) => r.group === group && r.name === name)) {
    throw conflict("Release già esistente per questo gruppo");
  }

  const properties: Record<string, unknown> = {
    Name: titleValue(name),
    Group: { select: { name: group } },
    Notes: richTextValue(input?.notes ? String(input.notes) : ""),
  };
  if (input?.date) properties.Date = { date: { start: String(input.date) } };

  const page = await createPage(getConfig().releasesDbId, properties);
  await syncGroupComebacks(group);
  return releaseOf(page);
}

export async function updateRelease(
  releaseId: string,
  input: any,
): Promise<Release | null> {
  const page = await findPage(releaseId);
  if (!page) return null;
  const old = releaseOf(page);

  const properties: Record<string, unknown> = {};
  let newName = old.name;
  let newGroup = old.group;

  if (input?.name !== undefined) {
    const name = String(input.name).trim();
    if (name && name !== old.name) {
      newName = name;
      properties.Name = titleValue(name);
    }
  }
  if (input?.group !== undefined) {
    const group = String(input.group).trim();
    if (group && group !== old.group) {
      newGroup = group;
      properties.Group = { select: { name: group } };
    }
  }
  if (input?.date !== undefined) {
    properties.Date = {
      date: input.date ? { start: String(input.date) } : null,
    };
  }
  if (input?.notes !== undefined) {
    properties.Notes = richTextValue(
      input.notes ? String(input.notes) : "",
    );
  }

  if (!Object.keys(properties).length) return old;
  const updated = await updatePage(releaseId, properties);

  if (newName !== old.name || newGroup !== old.group) {
    const claims = await queryDatabaseAll(DBS.unified.id);
    for (const claim of claims) {
      const claimGroup = claim.properties?.Group?.select?.name;
      const claimComeback = claim.properties?.Comeback?.select?.name;
      if (claimGroup === old.group && claimComeback === old.name) {
        const claimProperties: Record<string, unknown> = {};
        if (newGroup !== old.group) {
          claimProperties.Group = { select: { name: newGroup } };
        }
        if (newName !== old.name) {
          claimProperties.Comeback = { select: { name: newName } };
        }
        await updatePage(claim.id, claimProperties);
      }
    }
  }

  await syncGroupComebacks(old.group);
  if (newGroup !== old.group) await syncGroupComebacks(newGroup);
  return releaseOf(updated);
}

export async function deleteRelease(releaseId: string): Promise<boolean> {
  const page = await findPage(releaseId);
  if (!page) return false;
  const old = releaseOf(page);
  await archivePage(releaseId);
  await syncGroupComebacks(old.group);
  return true;
}

async function reconcileReleases(
  group: string,
  comebacks: string[],
): Promise<void> {
  const existing = (await listReleases()).filter((r) => r.group === group);
  const existingNames = new Set(existing.map((r) => r.name));
  const desired = new Set(comebacks);

  for (const name of desired) {
    if (!existingNames.has(name)) await createRelease(group, name);
  }
  for (const release of existing) {
    if (!desired.has(release.name)) await archivePage(release.id);
  }
}

// ---- gruppi ----

function groupOf(page: any, comebacks: string[]): Group {
  return {
    id: page.id,
    name: titleOf(page, "Name"),
    members: multiOf(page, "Members"),
    comebacks,
    followed: checkboxOf(page, "Followed"),
  };
}

export async function listGroups(): Promise<Group[]> {
  const [pages, releases] = await Promise.all([
    queryDatabaseAll(getConfig().groupsDbId),
    listReleases(),
  ]);
  const byGroup = new Map<string, string[]>();
  for (const release of releases) {
    const list = byGroup.get(release.group) || [];
    list.push(release.name);
    byGroup.set(release.group, list);
  }
  return pages
    .map((page) => {
      const name = titleOf(page, "Name");
      const fromGroups = multiOf(page, "Comebacks");
      return groupOf(page, byGroup.get(name) ?? fromGroups);
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}

export async function createGroup(input: any): Promise<Group> {
  const name = String(input?.name ?? "").trim();
  const existing = await listGroups();
  if (existing.some((g) => g.name === name)) throw conflict("Gruppo già esistente");

  const members = normalizeList(input?.members);
  const comebacks = normalizeList(input?.comebacks);
  const followed = input?.followed === undefined ? true : Boolean(input.followed);

  const page = await createPage(getConfig().groupsDbId, {
    Name: titleValue(name),
    Members: multiValue(members),
    Comebacks: multiValue(comebacks),
    Followed: { checkbox: followed },
  });
  await reconcileReleases(name, comebacks);
  return groupOf(page, comebacks);
}

export async function seedGroups(inputs: unknown): Promise<number> {
  const existingGroups = await listGroups();
  const names = new Set(existingGroups.map((g) => g.name));
  const existingReleases = await listReleases();
  const releaseKeys = new Set(
    existingReleases.map((r) => `${r.group}::${r.name}`),
  );

  let created = 0;
  for (const input of Array.isArray(inputs) ? inputs : []) {
    const name = String((input as any)?.name ?? "").trim();
    if (!name || names.has(name)) continue;
    const members = normalizeList((input as any)?.members);
    const comebacks = normalizeList((input as any)?.comebacks);
    const followed =
      (input as any)?.followed === undefined
        ? true
        : Boolean((input as any).followed);

    await createPage(getConfig().groupsDbId, {
      Name: titleValue(name),
      Members: multiValue(members),
      Comebacks: multiValue(comebacks),
      Followed: { checkbox: followed },
    });
    names.add(name);
    created++;

    for (const comeback of comebacks) {
      const key = `${name}::${comeback}`;
      if (releaseKeys.has(key)) continue;
      await createRelease(name, comeback);
      releaseKeys.add(key);
    }
  }
  return created;
}

export async function updateGroup(
  groupId: string,
  input: any,
): Promise<Group | null> {
  const page = await findPage(groupId);
  if (!page) return null;

  const oldName = titleOf(page, "Name");
  const oldComebacks = multiOf(page, "Comebacks");
  const properties: Record<string, unknown> = {};

  let newName = oldName;
  if (input?.name !== undefined) {
    const name = String(input.name).trim();
    if (name) {
      newName = name;
      properties.Name = titleValue(name);
    }
  }
  if (input?.members !== undefined) {
    properties.Members = multiValue(normalizeList(input.members));
  }
  let comebacks: string[] | null = null;
  if (input?.comebacks !== undefined) {
    comebacks = normalizeList(input.comebacks);
    properties.Comebacks = multiValue(comebacks);
  }
  if (input?.followed !== undefined) {
    properties.Followed = { checkbox: Boolean(input.followed) };
  }

  if (Object.keys(properties).length) {
    await updatePage(groupId, properties);
  }

  if (newName !== oldName) {
    const [releases, claims] = await Promise.all([
      listReleases(),
      queryDatabaseAll(DBS.unified.id),
    ]);
    for (const release of releases) {
      if (release.group === oldName) {
        await updatePage(release.id, {
          Group: { select: { name: newName } },
        });
      }
    }
    for (const claim of claims) {
      if (claim.properties?.Group?.select?.name === oldName) {
        await updatePage(claim.id, {
          Group: { select: { name: newName } },
        });
      }
    }
  }
  if (comebacks !== null) {
    await reconcileReleases(newName, comebacks);
  }

  const groups = await listGroups();
  return (
    groups.find((g) => g.id === groupId) ||
    groupOf(page, comebacks ?? oldComebacks)
  );
}

export async function deleteGroup(groupId: string): Promise<boolean> {
  const page = await findPage(groupId);
  if (!page) return false;
  const name = titleOf(page, "Name");
  await archivePage(groupId);
  const releases = await listReleases();
  for (const release of releases) {
    if (release.group === name) await archivePage(release.id);
  }
  return true;
}

// ---- GOM ----

function gomOf(page: any): Gom {
  return {
    id: page.id,
    handle: titleOf(page, "Handle"),
    notes: textOf(page, "Notes"),
  };
}

export async function listGoms(): Promise<Gom[]> {
  const pages = await queryDatabaseAll(getConfig().gomsDbId);
  return pages.map(gomOf).sort((a, b) => a.handle.localeCompare(b.handle));
}

export async function createGom(input: any): Promise<Gom> {
  const handle = String(input?.handle ?? "").trim();
  const existing = await listGoms();
  if (existing.some((g) => g.handle === handle)) {
    throw conflict("GOM già esistente");
  }
  const page = await createPage(getConfig().gomsDbId, {
    Handle: titleValue(handle),
    Notes: richTextValue(input?.notes ? String(input.notes) : ""),
  });
  return gomOf(page);
}

export async function updateGom(
  gomId: string,
  input: any,
): Promise<Gom | null> {
  const page = await findPage(gomId);
  if (!page) return null;

  const oldHandle = titleOf(page, "Handle");
  let newHandle = oldHandle;
  const properties: Record<string, unknown> = {};
  if (input?.handle !== undefined) {
    const handle = String(input.handle).trim();
    if (handle) {
      const existing = await listGoms();
      if (existing.some((g) => g.id !== gomId && g.handle === handle)) {
        throw conflict("GOM già esistente");
      }
      newHandle = handle;
      properties.Handle = titleValue(handle);
    }
  }
  if (input?.notes !== undefined) {
    properties.Notes = richTextValue(input.notes ? String(input.notes) : "");
  }
  if (!Object.keys(properties).length) return gomOf(page);

  const updated = await updatePage(gomId, properties);

  if (newHandle !== oldHandle) {
    const claims = await queryDatabaseAll(DBS.unified.id);
    for (const claim of claims) {
      if (claim.properties?.GOM?.select?.name === oldHandle) {
        await updatePage(claim.id, {
          GOM: { select: { name: newHandle } },
        });
      }
    }
  }

  return gomOf(updated);
}

export async function deleteGom(gomId: string): Promise<boolean> {
  const page = await findPage(gomId);
  if (!page) return false;
  await archivePage(gomId);
  return true;
}

export async function getCatalogs(): Promise<{
  groups: Group[];
  goms: Gom[];
  releases: Release[];
}> {
  const [groupPages, gomPages, releasePages] = await Promise.all([
    queryDatabaseAll(getConfig().groupsDbId),
    queryDatabaseAll(getConfig().gomsDbId),
    queryDatabaseAll(getConfig().releasesDbId),
  ]);

  const releases = releasePages
    .map(releaseOf)
    .sort(
      (a, b) =>
        a.group.localeCompare(b.group) || a.name.localeCompare(b.name),
    );

  const byGroup = new Map<string, string[]>();
  for (const release of releases) {
    const list = byGroup.get(release.group) || [];
    list.push(release.name);
    byGroup.set(release.group, list);
  }

  const groups = groupPages
    .map((page) => {
      const name = titleOf(page, "Name");
      const fromGroups = multiOf(page, "Comebacks");
      return groupOf(page, byGroup.get(name) ?? fromGroups);
    })
    .sort((a, b) => a.name.localeCompare(b.name));

  const goms = gomPages
    .map(gomOf)
    .sort((a, b) => a.handle.localeCompare(b.handle));

  return { groups, goms, releases };
}
