import { parseMemberDetails } from "./normalize.js";

function num(v: unknown): number | null {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

function dateStr(v: unknown): string | null {
  if (!v) return null;
  return String(v).slice(0, 10);
}

export function parseCSV(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(field);
      field = "";
    } else if (ch === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else if (ch === "\r") {
      // skip
    } else {
      field += ch;
    }
  }
  if (field !== "" || row.length) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

function currencyCode(v: string): string {
  const code = String(v || "").trim().toUpperCase();
  return /^[A-Z]{3}$/.test(code) ? code : "EUR";
}

function splitList(v: string): string[] | null {
  const parts = (v || "")
    .split(";")
    .map((s) => s.trim())
    .filter(Boolean);
  return parts.length ? parts : null;
}

export function csvRowToClaim(row: Record<string, string>) {
  return {
    name: row.name ?? "",
    group: row.group || null,
    comeback: row.comeback || null,
    category: row.category || null,
    store: row.shop || null,
    gom: row.gom || null,
    status: row.status || null,
    members: splitList(row.members),
    memberDetails: row.memberDetails ? parseMemberDetails(row.memberDetails) : undefined,
    round: num(row.round),
    itemType: row.itemType || null,
    claimType: row.claimType || null,
    currency: currencyCode(row.currency),
    paymentMethods: splitList(row.paymentMethods),
    masterlist: row.masterlist || null,
    claimed: dateStr(row.claimed),
    batchFilled: /^(sì|si|true|1)$/i.test((row.batchFilled || "").trim()),
    notes: row.notes || null,
    payments: {
      init: { amount: num(row.init), date: dateStr(row.initDate) },
      ems: { amount: num(row.ems), date: dateStr(row.emsDate) },
      customs: { amount: num(row.customs), date: dateStr(row.customsDate) },
      doms: { amount: num(row.doms), date: dateStr(row.domsDate) },
    },
  };
}

export function csvToClaims(text: string) {
  const rows = parseCSV(text);
  if (rows.length < 2) return [];
  const headers = rows[0].map((h) => h.trim());
  const claims = [];
  for (let r = 1; r < rows.length; r++) {
    const obj: Record<string, string> = {};
    headers.forEach((h, i) => {
      obj[h] = (rows[r][i] ?? "").trim();
    });
    if (!obj.name) continue;
    claims.push(csvRowToClaim(obj));
  }
  return claims;
}
