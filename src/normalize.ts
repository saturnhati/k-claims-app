import { getConfig } from "./config.js";

type FieldType =
  | "select"
  | "status"
  | "multi_select"
  | "number"
  | "date"
  | "url"
  | "rich_text"
  | "checkbox"
  | "files";

interface Field {
  key: string;
  type: FieldType;
}

const FIELDS: Record<string, Field> = {
  group: { key: "Group", type: "select" },
  comeback: { key: "Comeback", type: "select" },
  category: { key: "Category", type: "select" },
  store: { key: "Shop", type: "select" },
  gom: { key: "GOM", type: "select" },
  status: { key: "Status", type: "select" },
  members: { key: "Member(s)", type: "multi_select" },
  memberDetails: { key: "Members detail", type: "rich_text" },
  round: { key: "Round", type: "number" },
  itemType: { key: "Item type", type: "select" },
  claimType: { key: "Claim type", type: "select" },
  currency: { key: "Currency", type: "select" },
  init: { key: "Init", type: "number" },
  initDate: { key: "Init date", type: "date" },
  ems: { key: "EMS", type: "number" },
  emsDate: { key: "EMS date", type: "date" },
  customs: { key: "Customs", type: "number" },
  customsDate: { key: "Customs date", type: "date" },
  doms: { key: "Doms", type: "number" },
  domsDate: { key: "Doms date", type: "date" },
  paymentMethods: { key: "Payment method", type: "multi_select" },
  masterlist: { key: "Masterlist", type: "url" },
  claimed: { key: "Claimed", type: "date" },
  batchFilled: { key: "Batch filled?", type: "checkbox" },
  notes: { key: "Notes", type: "rich_text" },
  images: { key: "IMG", type: "files" },
  deletedAt: { key: "Deleted at", type: "date" },
};

function resolveDbId(): string {
  return getConfig().claimsDbId;
}

export const DBS = {
  unified: {
    label: "K-Claims",
    title: "Item",
    archived: false,
    fields: FIELDS,
    get id(): string {
      return resolveDbId();
    },
  },
};

function getTitle(p: any): string {
  if (!p) return "";
  return (p.title || [])
    .map((t: any) => t.plain_text || t.text?.content || "")
    .join("");
}

function getText(p: any, field: Field): string {
  if (!p?.[field.key]) return "";
  const v = p[field.key];
  if (field.type === "rich_text") {
    return (v.rich_text || []).map((t: any) => t.plain_text).join("");
  }
  return "";
}

function getSelectName(p: any, field: Field): string | null {
  if (!p?.[field.key]) return null;
  const v = p[field.key];
  if (field.type === "status") return v.status?.name ?? null;
  if (field.type === "select") return v.select?.name ?? null;
  return null;
}

function getMulti(p: any, field: Field): string[] {
  if (!p?.[field.key]) return [];
  const v = p[field.key];
  if (field.type === "multi_select") {
    return (v.multi_select || []).map((o: any) => o.name);
  }
  return [];
}

function getNumber(p: any, field: Field): number | null {
  if (!p?.[field.key]) return null;
  return p[field.key].number ?? null;
}

function getDate(p: any, field: Field): string | null {
  if (!p?.[field.key]) return null;
  return p[field.key].date?.start ?? null;
}

function getUrl(p: any, field: Field): string | null {
  if (!p?.[field.key]) return null;
  return p[field.key].url ?? null;
}

function getCheckbox(p: any, field: Field): boolean {
  if (!p?.[field.key]) return false;
  return Boolean(p[field.key].checkbox);
}

function getFiles(p: any, field: Field): string[] {
  if (!p?.[field.key]) return [];
  return (p[field.key].files || [])
    .map((f: any) => {
      if (f.type === "file") return f.file?.url;
      if (f.type === "external") return f.external?.url;
      return null;
    })
    .filter(Boolean);
}

export interface MemberDetail {
  member: string;
  quantity: number;
  note: string;
}

export function parseMemberDetails(value: unknown): MemberDetail[] {
  const text = String(value ?? "").trim();
  if (!text) return [];
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const match = line.match(/^(.+?)\s*[×x]\s*(\d+)(?:\s*[—–-]\s*(.*))?$/i);
      if (match) {
        return {
          member: match[1].trim(),
          quantity: Math.max(1, Number(match[2]) || 1),
          note: String(match[3] || "").trim(),
        };
      }
      const parts = line.split(/\s+[—–-]\s+/);
      return {
        member: parts[0].trim(),
        quantity: 1,
        note: parts.slice(1).join(" - ").trim(),
      };
    })
    .filter((row) => row.member);
}

export function normalizeMemberDetails(value: unknown): MemberDetail[] {
  if (typeof value === "string") return parseMemberDetails(value);
  if (!Array.isArray(value)) return [];
  return value
    .map((row: any) => ({
      member: String(row?.member ?? "").trim(),
      quantity: Math.max(1, Number(row?.quantity) || 1),
      note: String(row?.note ?? "").trim(),
    }))
    .filter((row) => row.member);
}

export function serializeMemberDetails(value: unknown): string {
  return normalizeMemberDetails(value)
    .map((row) => `${row.member} ×${row.quantity}${row.note ? ` — ${row.note.replace(/\s+/g, " ").trim()}` : ""}`)
    .join("\n");
}

export function normalizeRow(dbKey: string, page: any) {
  const cfg = (DBS as any)[dbKey];
  const p = page.properties || {};
  const f = cfg.fields;

  return {
    id: page.id,
    db: dbKey,
    dbLabel: cfg.label,
    archived: Boolean(page.archived),
    url: page.url,
    lastEdited: page.last_edited_time,
    createdAt: page.created_time,
    updatedAt: page.last_edited_time,
    deletedAt: getDate(p, f.deletedAt),
    name: getTitle(p[cfg.title]),
    group: getSelectName(p, f.group) || "",
    comeback: getSelectName(p, f.comeback) || "",
    category: getSelectName(p, f.category) || "",
    store: getSelectName(p, f.store) || "",
    gom: getSelectName(p, f.gom) || "",
    status: getSelectName(p, f.status),
    members: getMulti(p, f.members),
    memberDetails: parseMemberDetails(getText(p, f.memberDetails)),
    round: getNumber(p, f.round),
    itemType: getSelectName(p, f.itemType),
    claimType: getSelectName(p, f.claimType),
    currency: getSelectName(p, f.currency) || "EUR",
    paymentMethods: getMulti(p, f.paymentMethods),
    masterlist: getUrl(p, f.masterlist),
    claimed: getDate(p, f.claimed),
    batchFilled: getCheckbox(p, f.batchFilled),
    notes: getText(p, f.notes),
    images: getFiles(p, f.images),
    payments: {
      init: { amount: getNumber(p, f.init), date: getDate(p, f.initDate) },
      ems: { amount: getNumber(p, f.ems), date: getDate(p, f.emsDate) },
      customs: {
        amount: getNumber(p, f.customs),
        date: getDate(p, f.customsDate),
      },
      doms: { amount: getNumber(p, f.doms), date: getDate(p, f.domsDate) },
    },
  };
}

// ---- builders per la scrittura ----

function titleValue(s: string) {
  return { title: [{ type: "text", text: { content: s ?? "" } }] };
}

const selectValue = (field: Field, s: unknown) => {
  const key = field.type === "status" ? "status" : "select";
  return { [key]: s ? { name: String(s) } : null };
};

const multiValue = (field: Field, arr: unknown) => ({
  [field.type]: (Array.isArray(arr) ? arr : []).map((n) => ({ name: String(n) })),
});

const numberValue = (_f: Field, n: unknown) => {
  if (n === null || n === undefined || n === "") return { number: null };
  const value = Number(n);
  return { number: Number.isFinite(value) ? value : null };
};

const dateValue = (_f: Field, d: unknown) => ({
  date: d ? { start: String(d) } : null,
});
const urlValue = (_f: Field, u: unknown) => ({ url: u ? String(u) : null });
const richTextValue = (_f: Field, s: unknown) => ({
  rich_text: s ? [{ type: "text", text: { content: String(s) } }] : [],
});
const checkboxValue = (_f: Field, v: unknown) => ({ checkbox: Boolean(v) });

function fileKey(url: unknown): string {
  return String(url ?? "").split("?")[0].split("#")[0];
}

function existingFileValue(file: any, fallbackUrl: string) {
  const name = file?.name || fileKey(fallbackUrl).split("/").pop() || "image";
  if (file?.type === "file" && file.file?.url) {
    return {
      type: "file",
      name,
      file: {
        url: file.file.url,
        ...(file.file.expiry_time ? { expiry_time: file.file.expiry_time } : {}),
      },
    };
  }
  if (file?.type === "external" && file.external?.url) {
    return { type: "external", name, external: { url: file.external.url } };
  }
  return null;
}

export function fileValue(images: unknown, existingFiles: any[] = []) {
  const list = Array.isArray(images) ? images : [];
  const existingByKey = new Map<string, any>();
  for (const file of existingFiles) {
    if (!file) continue;
    const url =
      file.type === "file" ? file.file?.url : file.type === "external" ? file.external?.url : null;
    if (url) existingByKey.set(fileKey(url), file);
  }

  return {
    files: list.map((item) => {
      const raw = String(item);
      if (raw.startsWith("notion-upload:")) {
        return {
          type: "file_upload",
          file_upload: { id: raw.slice("notion-upload:".length) },
          name: "image",
        };
      }
      // Mantiene i file già presenti su Notion (incluso l'ordine/copertina)
      // invece di trasformarli in URL esterni temporanei.
      const existing = existingByKey.get(fileKey(raw));
      const preserved = existing ? existingFileValue(existing, raw) : null;
      if (preserved) return preserved;

      const clean = raw.split("?")[0];
      const name = clean.split("/").pop() || "image";
      return { type: "external", name, external: { url: raw } };
    }),
  };
}

// Costruisce l'oggetto properties Notion a partire da un claim (parziale o completo).
export function claimToProperties(dbKey: string, claim: any, existingPage?: any) {
  const cfg = (DBS as any)[dbKey];
  const f = cfg.fields;
  const props: Record<string, unknown> = {};

  if (claim.name !== undefined && claim.name !== null) {
    props[cfg.title] = titleValue(claim.name);
  }

  const set = (field: Field | undefined, value: unknown, builder: (f: Field, v: unknown) => unknown) => {
    if (!field || value === undefined) return;
    props[field.key] = builder(field, value);
  };

  set(f.group, claim.group, selectValue);
  set(f.comeback, claim.comeback, selectValue);
  set(f.category, claim.category, selectValue);
  set(f.store, claim.store, selectValue);
  set(f.gom, claim.gom, selectValue);
  set(f.status, claim.status, selectValue);
  set(f.members, claim.members, multiValue);
  if (claim.memberDetails !== undefined) {
    const rows = normalizeMemberDetails(claim.memberDetails);
    props[f.memberDetails.key] = richTextValue(f.memberDetails, serializeMemberDetails(rows));
    if (claim.members === undefined) {
      props[f.members.key] = multiValue(
        f.members,
        [...new Set(rows.map((row) => row.member).filter(Boolean))],
      );
    }
  }
  set(f.round, claim.round, numberValue);
  set(f.itemType, claim.itemType, selectValue);
  set(f.claimType, claim.claimType, selectValue);
  set(f.currency, claim.currency, selectValue);
  set(f.init, claim.payments?.init?.amount, numberValue);
  set(f.initDate, claim.payments?.init?.date, dateValue);
  set(f.ems, claim.payments?.ems?.amount, numberValue);
  set(f.emsDate, claim.payments?.ems?.date, dateValue);
  set(f.customs, claim.payments?.customs?.amount, numberValue);
  set(f.customsDate, claim.payments?.customs?.date, dateValue);
  set(f.doms, claim.payments?.doms?.amount, numberValue);
  set(f.domsDate, claim.payments?.doms?.date, dateValue);
  set(f.paymentMethods, claim.paymentMethods, multiValue);
  set(f.masterlist, claim.masterlist, urlValue);
  set(f.claimed, claim.claimed, dateValue);
  set(f.batchFilled, claim.batchFilled, checkboxValue);
  set(f.notes, claim.notes, richTextValue);

  if (claim.images !== undefined) {
    const existingFiles = existingPage?.properties?.[f.images.key]?.files || [];
    props[f.images.key] = fileValue(claim.images, existingFiles);
  }

  return props;
}

export function buildMeta(schemas: Record<string, any>) {
  const result = [];
  for (const [dbKey, cfg] of Object.entries(DBS)) {
    const schema = schemas[dbKey];
    const options: Record<string, string[]> = {};
    if (schema) {
      for (const [fieldKey, field] of Object.entries(cfg.fields)) {
        const prop = schema.properties?.[field.key];
        if (!prop) continue;
        if (prop.type === "select" || prop.type === "status") {
          options[fieldKey] = (prop[prop.type]?.options || []).map(
            (o: any) => o.name,
          );
        } else if (prop.type === "multi_select") {
          options[fieldKey] = (prop.multi_select?.options || []).map(
            (o: any) => o.name,
          );
        }
      }
    }
    result.push({
      key: dbKey,
      id: cfg.id,
      label: cfg.label,
      title: cfg.title,
      archived: cfg.archived,
      options,
    });
  }
  return result;
}
