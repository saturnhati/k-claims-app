import { getConfig, hasConfig } from "./config.js";

const NOTION_VERSION = "2022-06-28";
const API = "https://api.notion.com/v1";

export interface NotionResult {
  [key: string]: any;
}

const RETRYABLE = new Set([429, 502, 503, 504]);
const MAX_ATTEMPTS = 5;

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function notion(
  method: string,
  urlPath: string,
  body?: unknown,
): Promise<NotionResult> {
  const token = getConfig().token;
  const payload = body === undefined ? undefined : JSON.stringify(body);

  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const res = await fetch(API + urlPath, {
      method,
      headers: {
        Authorization: `Bearer ${token}`,
        "Notion-Version": NOTION_VERSION,
        "Content-Type": "application/json",
      },
      body: payload,
    });

    const text = await res.text();
    let data: any;
    try {
      data = text ? JSON.parse(text) : {};
    } catch {
      data = { message: text };
    }

    if (res.ok) return data;

    if (RETRYABLE.has(res.status) && attempt < MAX_ATTEMPTS - 1) {
      const retryAfter = Number(res.headers.get("retry-after"));
      const delay =
        Number.isFinite(retryAfter) && retryAfter > 0
          ? retryAfter * 1000
          : Math.min(8000, 400 * 2 ** attempt);
      await sleep(delay);
      continue;
    }

    const error = new Error(data.message || `Errore Notion ${res.status}`);
    (error as any).statusCode = res.status;
    (error as any).details = data;
    throw error;
  }

  throw new Error("Errore Notion: troppi tentativi");
}

export function getDatabase(dbId: string) {
  return notion("GET", `/databases/${dbId}`);
}

export async function listBlockChildren(blockId: string) {
  const results: any[] = [];
  let cursor: string | undefined;
  do {
    const params = new URLSearchParams({ page_size: "100" });
    if (cursor) params.set("start_cursor", cursor);
    const data = await notion("GET", `/blocks/${blockId}/children?${params}`);
    results.push(...data.results);
    cursor = data.has_more ? data.next_cursor : undefined;
  } while (cursor);
  return results;
}

export function queryDatabaseAll(dbId: string) {
  return (async () => {
    const rows: any[] = [];
    let cursor: string | undefined;
    do {
      const body: any = { page_size: 100 };
      if (cursor) body.start_cursor = cursor;
      const data = await notion("POST", `/databases/${dbId}/query`, body);
      rows.push(...data.results);
      cursor = data.has_more ? data.next_cursor : undefined;
    } while (cursor);
    return rows;
  })();
}

export function createPage(dbId: string, properties: unknown) {
  return notion("POST", "/pages", {
    parent: { database_id: dbId },
    properties,
  });
}

export function getPage(pageId: string) {
  return notion("GET", `/pages/${pageId}`);
}

export function updateDatabase(dbId: string, properties: unknown) {
  return notion("PATCH", `/databases/${dbId}`, { properties });
}

export function updatePage(pageId: string, properties: unknown) {
  return notion("PATCH", `/pages/${pageId}`, { properties });
}

export function archivePage(pageId: string) {
  return notion("PATCH", `/pages/${pageId}`, { archived: true });
}

export function restorePage(pageId: string) {
  return notion("PATCH", `/pages/${pageId}`, { archived: false });
}

export async function createFileUpload(filename: string, contentType: string) {
  return notion("POST", "/file_uploads", {
    mode: "single_part",
    filename,
    content_type: contentType,
  });
}

export async function sendFileUpload(
  fileUploadId: string,
  content: Blob | Uint8Array,
  filename: string,
  contentType: string,
) {
  const token = getConfig().token;
  const form = new FormData();
  const blob =
    content instanceof Blob
      ? content
      : new Blob([content as unknown as BlobPart], { type: contentType });
  form.append("file", blob, filename);

  const res = await fetch(`${API}/file_uploads/${fileUploadId}/send`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Notion-Version": NOTION_VERSION,
    },
    body: form,
  });

  const text = await res.text();
  let data: any;
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = { message: text };
  }

  if (!res.ok) {
    const error = new Error(data.message || `Errore upload Notion ${res.status}`);
    (error as any).statusCode = res.status;
    throw error;
  }
  return data;
}

export function notionConfigured(): boolean {
  return hasConfig();
}
