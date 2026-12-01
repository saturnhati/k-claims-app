import {
  archivePage,
  createPage,
  getPage,
  queryDatabaseAll,
  updatePage,
} from "./notion.js";
import { getConfig } from "./config.js";
import { fileValue } from "./normalize.js";

export interface Album {
  id: string;
  name: string;
  artist: string;
  type: string;
  images: string[];
  hashtags: string[];
  quantity: number;
  iso: boolean;
  wtt: boolean;
  wts: boolean;
  otw: boolean;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface Photocard {
  id: string;
  name: string;
  group: string;
  members: string[];
  shop: string;
  round: number | null;
  event: string;
  venue: string;
  eventVenueShop: string;
  merchType: string;
  type: string;
  releaseId: string | null;
  hashtags: string[];
  images: string[];
  quantity: number;
  iso: boolean;
  wtt: boolean;
  wts: boolean;
  otw: boolean;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

function titleOf(page: any, property: string): string {
  return (page.properties?.[property]?.title || [])
    .map((t: any) => t.plain_text)
    .join("");
}

function selectOf(page: any, property: string): string {
  return page.properties?.[property]?.select?.name || "";
}

function multiOf(page: any, property: string): string[] {
  return (page.properties?.[property]?.multi_select || []).map(
    (o: any) => o.name,
  );
}

function numberOf(page: any, property: string): number | null {
  return page.properties?.[property]?.number ?? null;
}

function checkboxOf(page: any, property: string): boolean {
  return Boolean(page.properties?.[property]?.checkbox);
}

function textOf(page: any, property: string): string {
  return (page.properties?.[property]?.rich_text || [])
    .map((t: any) => t.plain_text)
    .join("");
}

function filesOf(page: any, property: string): string[] {
  return (page.properties?.[property]?.files || [])
    .map((f: any) =>
      f.type === "file" ? f.file?.url : f.type === "external" ? f.external?.url : null,
    )
    .filter(Boolean);
}

function relationIds(page: any, property: string): string[] {
  return (page.properties?.[property]?.relation || []).map((r: any) => r.id);
}

async function findPage(pageId: string): Promise<any | null> {
  try {
    return await getPage(pageId);
  } catch (error: any) {
    if (error?.statusCode === 404) return null;
    throw error;
  }
}

function normalizeList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.map((v) => String(v).trim()).filter(Boolean);
}

const titleValue = (s: string) => ({
  title: [{ type: "text", text: { content: s } }],
});
const selectValue = (s: unknown) => ({
  select: s ? { name: String(s) } : null,
});
const multiValue = (list: string[]) => ({
  multi_select: list.map((name) => ({ name })),
});
const numberValue = (n: unknown) => {
  if (n === null || n === undefined || n === "") return { number: null };
  const value = Number(n);
  return { number: Number.isFinite(value) ? value : null };
};
const richTextValue = (s: unknown) => ({
  rich_text: s ? [{ type: "text", text: { content: String(s) } }] : [],
});

// ---- Albums ----

export function normalizeAlbum(page: any): Album {
  return {
    id: page.id,
    name: titleOf(page, "Name"),
    artist: selectOf(page, "Artist"),
    type: selectOf(page, "Type") || selectOf(page, "Format"),
    images: filesOf(page, "Image"),
    hashtags: multiOf(page, "Hashtags"),
    quantity: numberOf(page, "Quantity") ?? 1,
    iso: checkboxOf(page, "ISO") || checkboxOf(page, "Wishlist"),
    wtt: checkboxOf(page, "WTT"),
    wts: checkboxOf(page, "WTS"),
    otw: checkboxOf(page, "OTW"),
    notes: textOf(page, "Notes"),
    createdAt: page.created_time,
    updatedAt: page.last_edited_time,
  };
}

export async function listAlbums(): Promise<Album[]> {
  const pages = await queryDatabaseAll(getConfig().albumsDbId);
  return pages
    .map(normalizeAlbum)
    .sort((a, b) => a.name.localeCompare(b.name));
}

function albumProperties(input: any, existingPage?: any): Record<string, unknown> {
  const properties: Record<string, unknown> = {};
  if (input?.name !== undefined) properties.Name = titleValue(String(input.name));
  if (input?.artist !== undefined) properties.Artist = selectValue(input.artist);
  const albumType = input?.type !== undefined ? input.type : input?.format;
  if (albumType !== undefined) properties.Type = selectValue(albumType);
  if (input?.images !== undefined) {
    const existingFiles = existingPage?.properties?.Image?.files || [];
    properties.Image = fileValue(input.images, existingFiles);
  }
  if (input?.hashtags !== undefined) {
    properties.Hashtags = multiValue(normalizeList(input.hashtags));
  }
  if (input?.quantity !== undefined) properties.Quantity = numberValue(input.quantity);
  const iso = input?.iso !== undefined ? input.iso : input?.wishlist;
  if (iso !== undefined) properties.ISO = { checkbox: Boolean(iso) };
  if (input?.wtt !== undefined) properties.WTT = { checkbox: Boolean(input.wtt) };
  if (input?.wts !== undefined) properties.WTS = { checkbox: Boolean(input.wts) };
  if (input?.otw !== undefined) {
    properties.OTW = { checkbox: Boolean(input.otw) };
  }
  if (input?.notes !== undefined) properties.Notes = richTextValue(input.notes);
  return properties;
}

export async function createAlbum(input: any): Promise<Album> {
  const name = String(input?.name ?? "").trim();
  if (!name) {
    const error = new Error("Nome album mancante");
    (error as any).statusCode = 400;
    throw error;
  }
  const page = await createPage(getConfig().albumsDbId, albumProperties({ ...input, name }));
  return normalizeAlbum(page);
}

export async function updateAlbum(
  albumId: string,
  input: any,
): Promise<Album | null> {
  const page = await findPage(albumId);
  if (!page) return null;
  const properties = albumProperties(input, page);
  if (!Object.keys(properties).length) return normalizeAlbum(page);
  const updated = await updatePage(albumId, properties);
  return normalizeAlbum(updated);
}

export async function deleteAlbum(albumId: string): Promise<boolean> {
  const page = await findPage(albumId);
  if (!page) return false;
  await archivePage(albumId);
  return true;
}

// ---- Photocards ----

export function normalizePhotocardType(type: string): string {
  if (type === "POB" || type === "Lucky Draw") return "POB/LD";
  if (type === "Event") return "Broadcast/Event";
  return type;
}

export function normalizePhotocard(page: any): Photocard {
  const type = normalizePhotocardType(selectOf(page, "Type") || "Album");
  const legacyEvent = [selectOf(page, "Event"), selectOf(page, "Venue"), selectOf(page, "Shop")]
    .filter(Boolean)
    .join(" · ");
  return {
    id: page.id,
    name: titleOf(page, "Name"),
    group: selectOf(page, "Group"),
    members: multiOf(page, "Member(s)"),
    shop: selectOf(page, "Shop"),
    round: numberOf(page, "Round"),
    event: selectOf(page, "Event"),
    venue: selectOf(page, "Venue"),
    eventVenueShop:
      textOf(page, "Event / Venue / Shop") ||
      (type === "Broadcast/Event" ? legacyEvent : ""),
    merchType: textOf(page, "Merch type"),
    type,
    releaseId: relationIds(page, "Release")[0] || null,
    hashtags: multiOf(page, "Hashtags"),
    images: filesOf(page, "Image"),
    quantity: numberOf(page, "Quantity") ?? 1,
    iso: checkboxOf(page, "ISO") || checkboxOf(page, "Wishlist"),
    wtt: checkboxOf(page, "WTT"),
    wts: checkboxOf(page, "WTS"),
    otw: checkboxOf(page, "OTW"),
    notes: textOf(page, "Notes"),
    createdAt: page.created_time,
    updatedAt: page.last_edited_time,
  };
}

export async function listPhotocards(): Promise<Photocard[]> {
  const pages = await queryDatabaseAll(getConfig().photocardsDbId);
  return pages
    .map(normalizePhotocard)
    .sort((a, b) => a.name.localeCompare(b.name));
}

function photocardProperties(input: any, existingPage?: any): Record<string, unknown> {
  const properties: Record<string, unknown> = {};
  if (input?.name !== undefined) properties.Name = titleValue(String(input.name));
  if (input?.group !== undefined) properties.Group = selectValue(input.group);
  if (input?.members !== undefined) {
    properties["Member(s)"] = multiValue(normalizeList(input.members));
  }
  if (input?.shop !== undefined) properties.Shop = selectValue(input.shop);
  if (input?.round !== undefined) properties.Round = numberValue(input.round);
  if (input?.event !== undefined) properties.Event = selectValue(input.event);
  if (input?.venue !== undefined) properties.Venue = selectValue(input.venue);
  if (input?.merchType !== undefined) {
    properties["Merch type"] = richTextValue(input.merchType);
  }
  const type = input?.type !== undefined ? normalizePhotocardType(String(input.type)) : undefined;
  if (type !== undefined) properties.Type = selectValue(type);
  if (type === "Broadcast/Event") {
    if (input?.eventVenueShop !== undefined) {
      properties["Event / Venue / Shop"] = richTextValue(input.eventVenueShop);
    } else if (
      input?.event !== undefined ||
      input?.venue !== undefined ||
      input?.shop !== undefined
    ) {
      const merged = [input?.event, input?.venue, input?.shop]
        .map((value) => String(value ?? "").trim())
        .filter(Boolean)
        .join(" · ");
      properties["Event / Venue / Shop"] = richTextValue(merged);
    }
    if (
      input?.eventVenueShop !== undefined ||
      input?.event !== undefined ||
      input?.venue !== undefined ||
      input?.shop !== undefined
    ) {
      properties.Shop = selectValue(null);
      properties.Event = selectValue(null);
      properties.Venue = selectValue(null);
    }
  }
  if (type !== undefined && type !== "Album" && type !== "POB/LD") {
    properties.Release = { relation: [] };
  } else if (input?.releaseId !== undefined) {
    properties.Release = {
      relation: input.releaseId ? [{ id: String(input.releaseId) }] : [],
    };
  }
  if (input?.hashtags !== undefined) {
    properties.Hashtags = multiValue(normalizeList(input.hashtags));
  }
  if (input?.images !== undefined) {
    const existingFiles = existingPage?.properties?.Image?.files || [];
    properties.Image = fileValue(input.images, existingFiles);
  }
  if (input?.quantity !== undefined) properties.Quantity = numberValue(input.quantity);
  const iso = input?.iso !== undefined ? input.iso : input?.wishlist;
  if (iso !== undefined) properties.ISO = { checkbox: Boolean(iso) };
  if (input?.wtt !== undefined) properties.WTT = { checkbox: Boolean(input.wtt) };
  if (input?.wts !== undefined) properties.WTS = { checkbox: Boolean(input.wts) };
  if (input?.otw !== undefined) {
    properties.OTW = { checkbox: Boolean(input.otw) };
  }
  if (input?.notes !== undefined) properties.Notes = richTextValue(input.notes);
  return properties;
}

export async function createPhotocard(input: any): Promise<Photocard> {
  const name = String(input?.name ?? "").trim();
  if (!name) {
    const error = new Error("Nome photocard mancante");
    (error as any).statusCode = 400;
    throw error;
  }
  const page = await createPage(
    getConfig().photocardsDbId,
    photocardProperties({ ...input, name }),
  );
  return normalizePhotocard(page);
}

export async function updatePhotocard(
  photocardId: string,
  input: any,
): Promise<Photocard | null> {
  const page = await findPage(photocardId);
  if (!page) return null;
  const properties = photocardProperties(input, page);
  if (!Object.keys(properties).length) return normalizePhotocard(page);
  const updated = await updatePage(photocardId, properties);
  return normalizePhotocard(updated);
}

export async function deletePhotocard(photocardId: string): Promise<boolean> {
  const page = await findPage(photocardId);
  if (!page) return false;
  await archivePage(photocardId);
  return true;
}
