"use strict";
var KCData = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // src/client/main.ts
  var main_exports = {};
  __export(main_exports, {
    configure: () => configure,
    connect: () => connect,
    createSetupQr: () => createSetupQr,
    decodeConfig: () => decodeConfig,
    ensureSchema: () => ensureSchema,
    getConfig: () => getConfig,
    request: () => request
  });

  // src/config.ts
  var current = null;
  function setConfig(config) {
    current = { ...config };
  }
  function getConfig() {
    if (!current) {
      throw new Error("Configurazione Notion non impostata");
    }
    return current;
  }

  // src/notion.ts
  var NOTION_VERSION = "2022-06-28";
  var API = "https://api.notion.com/v1";
  var RETRYABLE = /* @__PURE__ */ new Set([429, 502, 503, 504]);
  var MAX_ATTEMPTS = 5;
  function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
  async function notion(method, urlPath, body) {
    const token = getConfig().token;
    const payload = body === void 0 ? void 0 : JSON.stringify(body);
    for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
      const res = await fetch(API + urlPath, {
        method,
        headers: {
          Authorization: `Bearer ${token}`,
          "Notion-Version": NOTION_VERSION,
          "Content-Type": "application/json"
        },
        body: payload
      });
      const text = await res.text();
      let data;
      try {
        data = text ? JSON.parse(text) : {};
      } catch {
        data = { message: text };
      }
      if (res.ok) return data;
      if (RETRYABLE.has(res.status) && attempt < MAX_ATTEMPTS - 1) {
        const retryAfter = Number(res.headers.get("retry-after"));
        const delay = Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter * 1e3 : Math.min(8e3, 400 * 2 ** attempt);
        await sleep(delay);
        continue;
      }
      const error = new Error(data.message || `Errore Notion ${res.status}`);
      error.statusCode = res.status;
      error.details = data;
      throw error;
    }
    throw new Error("Errore Notion: troppi tentativi");
  }
  function getDatabase(dbId) {
    return notion("GET", `/databases/${dbId}`);
  }
  async function listBlockChildren(blockId) {
    const results = [];
    let cursor;
    do {
      const params = new URLSearchParams({ page_size: "100" });
      if (cursor) params.set("start_cursor", cursor);
      const data = await notion("GET", `/blocks/${blockId}/children?${params}`);
      results.push(...data.results);
      cursor = data.has_more ? data.next_cursor : void 0;
    } while (cursor);
    return results;
  }
  function queryDatabaseAll(dbId) {
    return (async () => {
      const rows = [];
      let cursor;
      do {
        const body = { page_size: 100 };
        if (cursor) body.start_cursor = cursor;
        const data = await notion("POST", `/databases/${dbId}/query`, body);
        rows.push(...data.results);
        cursor = data.has_more ? data.next_cursor : void 0;
      } while (cursor);
      return rows;
    })();
  }
  function createPage(dbId, properties) {
    return notion("POST", "/pages", {
      parent: { database_id: dbId },
      properties
    });
  }
  function getPage(pageId) {
    return notion("GET", `/pages/${pageId}`);
  }
  function updateDatabase(dbId, properties) {
    return notion("PATCH", `/databases/${dbId}`, { properties });
  }
  function updatePage(pageId, properties) {
    return notion("PATCH", `/pages/${pageId}`, { properties });
  }
  function archivePage(pageId) {
    return notion("PATCH", `/pages/${pageId}`, { archived: true });
  }
  async function createFileUpload(filename, contentType) {
    return notion("POST", "/file_uploads", {
      mode: "single_part",
      filename,
      content_type: contentType
    });
  }
  async function sendFileUpload(fileUploadId, content, filename, contentType) {
    const token = getConfig().token;
    const form = new FormData();
    const blob = content instanceof Blob ? content : new Blob([content], { type: contentType });
    form.append("file", blob, filename);
    const res = await fetch(`${API}/file_uploads/${fileUploadId}/send`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Notion-Version": NOTION_VERSION
      },
      body: form
    });
    const text = await res.text();
    let data;
    try {
      data = text ? JSON.parse(text) : {};
    } catch {
      data = { message: text };
    }
    if (!res.ok) {
      const error = new Error(data.message || `Errore upload Notion ${res.status}`);
      error.statusCode = res.status;
      throw error;
    }
    return data;
  }

  // src/normalize.ts
  var FIELDS = {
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
    deletedAt: { key: "Deleted at", type: "date" }
  };
  function resolveDbId() {
    return getConfig().claimsDbId;
  }
  var DBS = {
    unified: {
      label: "K-Claims",
      title: "Item",
      archived: false,
      fields: FIELDS,
      get id() {
        return resolveDbId();
      }
    }
  };
  function getTitle(p) {
    if (!p) return "";
    return (p.title || []).map((t) => t.plain_text || t.text?.content || "").join("");
  }
  function getText(p, field) {
    if (!p?.[field.key]) return "";
    const v = p[field.key];
    if (field.type === "rich_text") {
      return (v.rich_text || []).map((t) => t.plain_text).join("");
    }
    return "";
  }
  function getSelectName(p, field) {
    if (!p?.[field.key]) return null;
    const v = p[field.key];
    if (field.type === "status") return v.status?.name ?? null;
    if (field.type === "select") return v.select?.name ?? null;
    return null;
  }
  function getMulti(p, field) {
    if (!p?.[field.key]) return [];
    const v = p[field.key];
    if (field.type === "multi_select") {
      return (v.multi_select || []).map((o) => o.name);
    }
    return [];
  }
  function getNumber(p, field) {
    if (!p?.[field.key]) return null;
    return p[field.key].number ?? null;
  }
  function getDate(p, field) {
    if (!p?.[field.key]) return null;
    return p[field.key].date?.start ?? null;
  }
  function getUrl(p, field) {
    if (!p?.[field.key]) return null;
    return p[field.key].url ?? null;
  }
  function getCheckbox(p, field) {
    if (!p?.[field.key]) return false;
    return Boolean(p[field.key].checkbox);
  }
  function getFiles(p, field) {
    if (!p?.[field.key]) return [];
    return (p[field.key].files || []).map((f) => {
      if (f.type === "file") return f.file?.url;
      if (f.type === "external") return f.external?.url;
      return null;
    }).filter(Boolean);
  }
  function parseMemberDetails(value) {
    const text = String(value ?? "").trim();
    if (!text) return [];
    return text.split("\n").map((line) => line.trim()).filter(Boolean).map((line) => {
      const match = line.match(/^(.+?)\s*[×x]\s*(\d+)(?:\s*[—–-]\s*(.*))?$/i);
      if (match) {
        return {
          member: match[1].trim(),
          quantity: Math.max(1, Number(match[2]) || 1),
          note: String(match[3] || "").trim()
        };
      }
      const parts = line.split(/\s+[—–-]\s+/);
      return {
        member: parts[0].trim(),
        quantity: 1,
        note: parts.slice(1).join(" - ").trim()
      };
    }).filter((row) => row.member);
  }
  function normalizeMemberDetails(value) {
    if (typeof value === "string") return parseMemberDetails(value);
    if (!Array.isArray(value)) return [];
    return value.map((row) => ({
      member: String(row?.member ?? "").trim(),
      quantity: Math.max(1, Number(row?.quantity) || 1),
      note: String(row?.note ?? "").trim()
    })).filter((row) => row.member);
  }
  function serializeMemberDetails(value) {
    return normalizeMemberDetails(value).map((row) => `${row.member} \xD7${row.quantity}${row.note ? ` \u2014 ${row.note.replace(/\s+/g, " ").trim()}` : ""}`).join("\n");
  }
  function normalizeRow(dbKey, page) {
    const cfg = DBS[dbKey];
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
          date: getDate(p, f.customsDate)
        },
        doms: { amount: getNumber(p, f.doms), date: getDate(p, f.domsDate) }
      }
    };
  }
  function titleValue(s) {
    return { title: [{ type: "text", text: { content: s ?? "" } }] };
  }
  var selectValue = (field, s) => {
    const key = field.type === "status" ? "status" : "select";
    return { [key]: s ? { name: String(s) } : null };
  };
  var multiValue = (field, arr) => ({
    [field.type]: (Array.isArray(arr) ? arr : []).map((n) => ({ name: String(n) }))
  });
  var numberValue = (_f, n) => {
    if (n === null || n === void 0 || n === "") return { number: null };
    const value = Number(n);
    return { number: Number.isFinite(value) ? value : null };
  };
  var dateValue = (_f, d) => ({
    date: d ? { start: String(d) } : null
  });
  var urlValue = (_f, u) => ({ url: u ? String(u) : null });
  var richTextValue = (_f, s) => ({
    rich_text: s ? [{ type: "text", text: { content: String(s) } }] : []
  });
  var checkboxValue = (_f, v) => ({ checkbox: Boolean(v) });
  function fileKey(url) {
    return String(url ?? "").split("?")[0].split("#")[0];
  }
  function existingFileValue(file, fallbackUrl) {
    const name = file?.name || fileKey(fallbackUrl).split("/").pop() || "image";
    if (file?.type === "file" && file.file?.url) {
      return {
        type: "file",
        name,
        file: {
          url: file.file.url,
          ...file.file.expiry_time ? { expiry_time: file.file.expiry_time } : {}
        }
      };
    }
    if (file?.type === "external" && file.external?.url) {
      return { type: "external", name, external: { url: file.external.url } };
    }
    return null;
  }
  function fileValue(images, existingFiles = []) {
    const list = Array.isArray(images) ? images : [];
    const existingByKey = /* @__PURE__ */ new Map();
    for (const file of existingFiles) {
      if (!file) continue;
      const url = file.type === "file" ? file.file?.url : file.type === "external" ? file.external?.url : null;
      if (url) existingByKey.set(fileKey(url), file);
    }
    return {
      files: list.map((item) => {
        const raw = String(item);
        if (raw.startsWith("notion-upload:")) {
          return {
            type: "file_upload",
            file_upload: { id: raw.slice("notion-upload:".length) },
            name: "image"
          };
        }
        const existing = existingByKey.get(fileKey(raw));
        const preserved = existing ? existingFileValue(existing, raw) : null;
        if (preserved) return preserved;
        const clean = raw.split("?")[0];
        const name = clean.split("/").pop() || "image";
        return { type: "external", name, external: { url: raw } };
      })
    };
  }
  function claimToProperties(dbKey, claim, existingPage) {
    const cfg = DBS[dbKey];
    const f = cfg.fields;
    const props = {};
    if (claim.name !== void 0 && claim.name !== null) {
      props[cfg.title] = titleValue(claim.name);
    }
    const set = (field, value, builder) => {
      if (!field || value === void 0) return;
      props[field.key] = builder(field, value);
    };
    set(f.group, claim.group, selectValue);
    set(f.comeback, claim.comeback, selectValue);
    set(f.category, claim.category, selectValue);
    set(f.store, claim.store, selectValue);
    set(f.gom, claim.gom, selectValue);
    set(f.status, claim.status, selectValue);
    set(f.members, claim.members, multiValue);
    if (claim.memberDetails !== void 0) {
      const rows = normalizeMemberDetails(claim.memberDetails);
      props[f.memberDetails.key] = richTextValue(f.memberDetails, serializeMemberDetails(rows));
      if (claim.members === void 0) {
        props[f.members.key] = multiValue(
          f.members,
          [...new Set(rows.map((row) => row.member).filter(Boolean))]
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
    if (claim.images !== void 0) {
      const existingFiles = existingPage?.properties?.[f.images.key]?.files || [];
      props[f.images.key] = fileValue(claim.images, existingFiles);
    }
    return props;
  }
  function buildMeta(schemas) {
    const result = [];
    for (const [dbKey, cfg] of Object.entries(DBS)) {
      const schema = schemas[dbKey];
      const options = {};
      if (schema) {
        for (const [fieldKey, field] of Object.entries(cfg.fields)) {
          const prop = schema.properties?.[field.key];
          if (!prop) continue;
          if (prop.type === "select" || prop.type === "status") {
            options[fieldKey] = (prop[prop.type]?.options || []).map(
              (o) => o.name
            );
          } else if (prop.type === "multi_select") {
            options[fieldKey] = (prop.multi_select?.options || []).map(
              (o) => o.name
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
        options
      });
    }
    return result;
  }

  // src/claims-csv.ts
  function num(v) {
    if (v === null || v === void 0 || v === "") return null;
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  }
  function dateStr(v) {
    if (!v) return null;
    return String(v).slice(0, 10);
  }
  function parseCSV(text) {
    const rows = [];
    let row = [];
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
  function currencyCode(v) {
    const code = String(v || "").trim().toUpperCase();
    return /^[A-Z]{3}$/.test(code) ? code : "EUR";
  }
  function splitList(v) {
    const parts = (v || "").split(";").map((s) => s.trim()).filter(Boolean);
    return parts.length ? parts : null;
  }
  function csvRowToClaim(row) {
    return {
      name: row.name ?? "",
      group: row.group || null,
      comeback: row.comeback || null,
      category: row.category || null,
      store: row.shop || null,
      gom: row.gom || null,
      status: row.status || null,
      members: splitList(row.members),
      memberDetails: row.memberDetails ? parseMemberDetails(row.memberDetails) : void 0,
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
        doms: { amount: num(row.doms), date: dateStr(row.domsDate) }
      }
    };
  }
  function csvToClaims(text) {
    const rows = parseCSV(text);
    if (rows.length < 2) return [];
    const headers = rows[0].map((h) => h.trim());
    const claims = [];
    for (let r = 1; r < rows.length; r++) {
      const obj = {};
      headers.forEach((h, i) => {
        obj[h] = (rows[r][i] ?? "").trim();
      });
      if (!obj.name) continue;
      claims.push(csvRowToClaim(obj));
    }
    return claims;
  }

  // src/catalogs.ts
  function normalizeList(value) {
    if (!Array.isArray(value)) return [];
    return value.map((v) => String(v).trim()).filter(Boolean);
  }
  function conflict(message) {
    const error = new Error(message);
    error.statusCode = 409;
    return error;
  }
  async function findPage(pageId) {
    try {
      return await getPage(pageId);
    } catch (error) {
      if (error?.statusCode === 404) return null;
      throw error;
    }
  }
  function titleOf(page, property) {
    return (page.properties?.[property]?.title || []).map((t) => t.plain_text).join("");
  }
  function multiOf(page, property) {
    return (page.properties?.[property]?.multi_select || []).map(
      (o) => o.name
    );
  }
  function checkboxOf(page, property) {
    return Boolean(page.properties?.[property]?.checkbox);
  }
  function selectOf(page, property) {
    return page.properties?.[property]?.select?.name || "";
  }
  function dateOf(page, property) {
    return page.properties?.[property]?.date?.start ?? null;
  }
  function textOf(page, property) {
    return (page.properties?.[property]?.rich_text || []).map((t) => t.plain_text).join("");
  }
  var titleValue2 = (s) => ({
    title: [{ type: "text", text: { content: s } }]
  });
  var multiValue2 = (list) => ({
    multi_select: list.map((name) => ({ name }))
  });
  var richTextValue2 = (s) => ({
    rich_text: s ? [{ type: "text", text: { content: s } }] : []
  });
  function releaseOf(page) {
    return {
      id: page.id,
      name: titleOf(page, "Name"),
      group: selectOf(page, "Group"),
      date: dateOf(page, "Date"),
      notes: textOf(page, "Notes")
    };
  }
  async function listReleases() {
    const pages = await queryDatabaseAll(getConfig().releasesDbId);
    return pages.map(releaseOf).sort(
      (a, b) => a.group.localeCompare(b.group) || a.name.localeCompare(b.name)
    );
  }
  async function createRelease(group, name) {
    const page = await createPage(getConfig().releasesDbId, {
      Name: titleValue2(name),
      Group: { select: { name: group } }
    });
    return releaseOf(page);
  }
  async function findGroupPageByName(name) {
    const pages = await queryDatabaseAll(getConfig().groupsDbId);
    return pages.find((page) => titleOf(page, "Name") === name) ?? null;
  }
  async function syncGroupComebacks(groupName) {
    if (!groupName) return;
    const [page, releases] = await Promise.all([
      findGroupPageByName(groupName),
      listReleases()
    ]);
    if (!page) return;
    const comebacks = releases.filter((release) => release.group === groupName).map((release) => release.name).filter((name) => !name.includes(","));
    await updatePage(page.id, { Comebacks: multiValue2(comebacks) });
  }
  async function createReleaseRecord(input) {
    const name = String(input?.name ?? "").trim();
    const group = String(input?.group ?? "").trim();
    if (!name) {
      const error = new Error("Nome release mancante");
      error.statusCode = 400;
      throw error;
    }
    if (!group) {
      const error = new Error("Gruppo mancante");
      error.statusCode = 400;
      throw error;
    }
    const existing = await listReleases();
    if (existing.some((r) => r.group === group && r.name === name)) {
      throw conflict("Release gi\xE0 esistente per questo gruppo");
    }
    const properties = {
      Name: titleValue2(name),
      Group: { select: { name: group } },
      Notes: richTextValue2(input?.notes ? String(input.notes) : "")
    };
    if (input?.date) properties.Date = { date: { start: String(input.date) } };
    const page = await createPage(getConfig().releasesDbId, properties);
    await syncGroupComebacks(group);
    return releaseOf(page);
  }
  async function updateRelease(releaseId, input) {
    const page = await findPage(releaseId);
    if (!page) return null;
    const old = releaseOf(page);
    const properties = {};
    let newName = old.name;
    let newGroup = old.group;
    if (input?.name !== void 0) {
      const name = String(input.name).trim();
      if (name && name !== old.name) {
        newName = name;
        properties.Name = titleValue2(name);
      }
    }
    if (input?.group !== void 0) {
      const group = String(input.group).trim();
      if (group && group !== old.group) {
        newGroup = group;
        properties.Group = { select: { name: group } };
      }
    }
    if (input?.date !== void 0) {
      properties.Date = {
        date: input.date ? { start: String(input.date) } : null
      };
    }
    if (input?.notes !== void 0) {
      properties.Notes = richTextValue2(
        input.notes ? String(input.notes) : ""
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
          const claimProperties = {};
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
  async function deleteRelease(releaseId) {
    const page = await findPage(releaseId);
    if (!page) return false;
    const old = releaseOf(page);
    await archivePage(releaseId);
    await syncGroupComebacks(old.group);
    return true;
  }
  async function reconcileReleases(group, comebacks) {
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
  function groupOf(page, comebacks) {
    return {
      id: page.id,
      name: titleOf(page, "Name"),
      members: multiOf(page, "Members"),
      comebacks,
      followed: checkboxOf(page, "Followed")
    };
  }
  async function listGroups() {
    const [pages, releases] = await Promise.all([
      queryDatabaseAll(getConfig().groupsDbId),
      listReleases()
    ]);
    const byGroup = /* @__PURE__ */ new Map();
    for (const release of releases) {
      const list = byGroup.get(release.group) || [];
      list.push(release.name);
      byGroup.set(release.group, list);
    }
    return pages.map((page) => {
      const name = titleOf(page, "Name");
      const fromGroups = multiOf(page, "Comebacks");
      return groupOf(page, byGroup.get(name) ?? fromGroups);
    }).sort((a, b) => a.name.localeCompare(b.name));
  }
  async function createGroup(input) {
    const name = String(input?.name ?? "").trim();
    const existing = await listGroups();
    if (existing.some((g) => g.name === name)) throw conflict("Gruppo gi\xE0 esistente");
    const members = normalizeList(input?.members);
    const comebacks = normalizeList(input?.comebacks);
    const followed = input?.followed === void 0 ? true : Boolean(input.followed);
    const page = await createPage(getConfig().groupsDbId, {
      Name: titleValue2(name),
      Members: multiValue2(members),
      Comebacks: multiValue2(comebacks),
      Followed: { checkbox: followed }
    });
    await reconcileReleases(name, comebacks);
    return groupOf(page, comebacks);
  }
  async function seedGroups(inputs) {
    const existingGroups = await listGroups();
    const names = new Set(existingGroups.map((g) => g.name));
    const existingReleases = await listReleases();
    const releaseKeys = new Set(
      existingReleases.map((r) => `${r.group}::${r.name}`)
    );
    let created = 0;
    for (const input of Array.isArray(inputs) ? inputs : []) {
      const name = String(input?.name ?? "").trim();
      if (!name || names.has(name)) continue;
      const members = normalizeList(input?.members);
      const comebacks = normalizeList(input?.comebacks);
      const followed = input?.followed === void 0 ? true : Boolean(input.followed);
      await createPage(getConfig().groupsDbId, {
        Name: titleValue2(name),
        Members: multiValue2(members),
        Comebacks: multiValue2(comebacks),
        Followed: { checkbox: followed }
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
  async function updateGroup(groupId, input) {
    const page = await findPage(groupId);
    if (!page) return null;
    const oldName = titleOf(page, "Name");
    const oldComebacks = multiOf(page, "Comebacks");
    const properties = {};
    let newName = oldName;
    if (input?.name !== void 0) {
      const name = String(input.name).trim();
      if (name) {
        newName = name;
        properties.Name = titleValue2(name);
      }
    }
    if (input?.members !== void 0) {
      properties.Members = multiValue2(normalizeList(input.members));
    }
    let comebacks = null;
    if (input?.comebacks !== void 0) {
      comebacks = normalizeList(input.comebacks);
      properties.Comebacks = multiValue2(comebacks);
    }
    if (input?.followed !== void 0) {
      properties.Followed = { checkbox: Boolean(input.followed) };
    }
    if (Object.keys(properties).length) {
      await updatePage(groupId, properties);
    }
    if (newName !== oldName) {
      const [releases, claims] = await Promise.all([
        listReleases(),
        queryDatabaseAll(DBS.unified.id)
      ]);
      for (const release of releases) {
        if (release.group === oldName) {
          await updatePage(release.id, {
            Group: { select: { name: newName } }
          });
        }
      }
      for (const claim of claims) {
        if (claim.properties?.Group?.select?.name === oldName) {
          await updatePage(claim.id, {
            Group: { select: { name: newName } }
          });
        }
      }
    }
    if (comebacks !== null) {
      await reconcileReleases(newName, comebacks);
    }
    const groups = await listGroups();
    return groups.find((g) => g.id === groupId) || groupOf(page, comebacks ?? oldComebacks);
  }
  async function deleteGroup(groupId) {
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
  function gomOf(page) {
    return {
      id: page.id,
      handle: titleOf(page, "Handle"),
      notes: textOf(page, "Notes")
    };
  }
  async function listGoms() {
    const pages = await queryDatabaseAll(getConfig().gomsDbId);
    return pages.map(gomOf).sort((a, b) => a.handle.localeCompare(b.handle));
  }
  async function createGom(input) {
    const handle = String(input?.handle ?? "").trim();
    const existing = await listGoms();
    if (existing.some((g) => g.handle === handle)) {
      throw conflict("GOM gi\xE0 esistente");
    }
    const page = await createPage(getConfig().gomsDbId, {
      Handle: titleValue2(handle),
      Notes: richTextValue2(input?.notes ? String(input.notes) : "")
    });
    return gomOf(page);
  }
  async function updateGom(gomId, input) {
    const page = await findPage(gomId);
    if (!page) return null;
    const oldHandle = titleOf(page, "Handle");
    let newHandle = oldHandle;
    const properties = {};
    if (input?.handle !== void 0) {
      const handle = String(input.handle).trim();
      if (handle) {
        const existing = await listGoms();
        if (existing.some((g) => g.id !== gomId && g.handle === handle)) {
          throw conflict("GOM gi\xE0 esistente");
        }
        newHandle = handle;
        properties.Handle = titleValue2(handle);
      }
    }
    if (input?.notes !== void 0) {
      properties.Notes = richTextValue2(input.notes ? String(input.notes) : "");
    }
    if (!Object.keys(properties).length) return gomOf(page);
    const updated = await updatePage(gomId, properties);
    if (newHandle !== oldHandle) {
      const claims = await queryDatabaseAll(DBS.unified.id);
      for (const claim of claims) {
        if (claim.properties?.GOM?.select?.name === oldHandle) {
          await updatePage(claim.id, {
            GOM: { select: { name: newHandle } }
          });
        }
      }
    }
    return gomOf(updated);
  }
  async function deleteGom(gomId) {
    const page = await findPage(gomId);
    if (!page) return false;
    await archivePage(gomId);
    return true;
  }
  async function getCatalogs() {
    const [groupPages, gomPages, releasePages] = await Promise.all([
      queryDatabaseAll(getConfig().groupsDbId),
      queryDatabaseAll(getConfig().gomsDbId),
      queryDatabaseAll(getConfig().releasesDbId)
    ]);
    const releases = releasePages.map(releaseOf).sort(
      (a, b) => a.group.localeCompare(b.group) || a.name.localeCompare(b.name)
    );
    const byGroup = /* @__PURE__ */ new Map();
    for (const release of releases) {
      const list = byGroup.get(release.group) || [];
      list.push(release.name);
      byGroup.set(release.group, list);
    }
    const groups = groupPages.map((page) => {
      const name = titleOf(page, "Name");
      const fromGroups = multiOf(page, "Comebacks");
      return groupOf(page, byGroup.get(name) ?? fromGroups);
    }).sort((a, b) => a.name.localeCompare(b.name));
    const goms = gomPages.map(gomOf).sort((a, b) => a.handle.localeCompare(b.handle));
    return { groups, goms, releases };
  }

  // src/collection.ts
  function titleOf2(page, property) {
    return (page.properties?.[property]?.title || []).map((t) => t.plain_text).join("");
  }
  function selectOf2(page, property) {
    return page.properties?.[property]?.select?.name || "";
  }
  function multiOf2(page, property) {
    return (page.properties?.[property]?.multi_select || []).map(
      (o) => o.name
    );
  }
  function numberOf(page, property) {
    return page.properties?.[property]?.number ?? null;
  }
  function checkboxOf2(page, property) {
    return Boolean(page.properties?.[property]?.checkbox);
  }
  function textOf2(page, property) {
    return (page.properties?.[property]?.rich_text || []).map((t) => t.plain_text).join("");
  }
  function filesOf(page, property) {
    return (page.properties?.[property]?.files || []).map(
      (f) => f.type === "file" ? f.file?.url : f.type === "external" ? f.external?.url : null
    ).filter(Boolean);
  }
  function relationIds(page, property) {
    return (page.properties?.[property]?.relation || []).map((r) => r.id);
  }
  async function findPage2(pageId) {
    try {
      return await getPage(pageId);
    } catch (error) {
      if (error?.statusCode === 404) return null;
      throw error;
    }
  }
  function normalizeList2(value) {
    if (!Array.isArray(value)) return [];
    return value.map((v) => String(v).trim()).filter(Boolean);
  }
  var titleValue3 = (s) => ({
    title: [{ type: "text", text: { content: s } }]
  });
  var selectValue2 = (s) => ({
    select: s ? { name: String(s) } : null
  });
  var multiValue3 = (list) => ({
    multi_select: list.map((name) => ({ name }))
  });
  var numberValue2 = (n) => {
    if (n === null || n === void 0 || n === "") return { number: null };
    const value = Number(n);
    return { number: Number.isFinite(value) ? value : null };
  };
  var richTextValue3 = (s) => ({
    rich_text: s ? [{ type: "text", text: { content: String(s) } }] : []
  });
  function normalizeAlbum(page) {
    return {
      id: page.id,
      name: titleOf2(page, "Name"),
      artist: selectOf2(page, "Artist"),
      type: selectOf2(page, "Type") || selectOf2(page, "Format"),
      images: filesOf(page, "Image"),
      hashtags: multiOf2(page, "Hashtags"),
      quantity: numberOf(page, "Quantity") ?? 1,
      iso: checkboxOf2(page, "ISO") || checkboxOf2(page, "Wishlist"),
      wtt: checkboxOf2(page, "WTT"),
      wts: checkboxOf2(page, "WTS"),
      otw: checkboxOf2(page, "OTW"),
      notes: textOf2(page, "Notes"),
      createdAt: page.created_time,
      updatedAt: page.last_edited_time
    };
  }
  async function listAlbums() {
    const pages = await queryDatabaseAll(getConfig().albumsDbId);
    return pages.map(normalizeAlbum).sort((a, b) => a.name.localeCompare(b.name));
  }
  function albumProperties(input, existingPage) {
    const properties = {};
    if (input?.name !== void 0) properties.Name = titleValue3(String(input.name));
    if (input?.artist !== void 0) properties.Artist = selectValue2(input.artist);
    const albumType = input?.type !== void 0 ? input.type : input?.format;
    if (albumType !== void 0) properties.Type = selectValue2(albumType);
    if (input?.images !== void 0) {
      const existingFiles = existingPage?.properties?.Image?.files || [];
      properties.Image = fileValue(input.images, existingFiles);
    }
    if (input?.hashtags !== void 0) {
      properties.Hashtags = multiValue3(normalizeList2(input.hashtags));
    }
    if (input?.quantity !== void 0) properties.Quantity = numberValue2(input.quantity);
    const iso = input?.iso !== void 0 ? input.iso : input?.wishlist;
    if (iso !== void 0) properties.ISO = { checkbox: Boolean(iso) };
    if (input?.wtt !== void 0) properties.WTT = { checkbox: Boolean(input.wtt) };
    if (input?.wts !== void 0) properties.WTS = { checkbox: Boolean(input.wts) };
    if (input?.otw !== void 0) {
      properties.OTW = { checkbox: Boolean(input.otw) };
    }
    if (input?.notes !== void 0) properties.Notes = richTextValue3(input.notes);
    return properties;
  }
  async function createAlbum(input) {
    const name = String(input?.name ?? "").trim();
    if (!name) {
      const error = new Error("Nome album mancante");
      error.statusCode = 400;
      throw error;
    }
    const page = await createPage(getConfig().albumsDbId, albumProperties({ ...input, name }));
    return normalizeAlbum(page);
  }
  async function updateAlbum(albumId, input) {
    const page = await findPage2(albumId);
    if (!page) return null;
    const properties = albumProperties(input, page);
    if (!Object.keys(properties).length) return normalizeAlbum(page);
    const updated = await updatePage(albumId, properties);
    return normalizeAlbum(updated);
  }
  async function deleteAlbum(albumId) {
    const page = await findPage2(albumId);
    if (!page) return false;
    await archivePage(albumId);
    return true;
  }
  function normalizePhotocardType(type) {
    if (type === "POB" || type === "Lucky Draw") return "POB/LD";
    if (type === "Event") return "Broadcast/Event";
    return type;
  }
  function normalizePhotocard(page) {
    const type = normalizePhotocardType(selectOf2(page, "Type") || "Album");
    const legacyEvent = [selectOf2(page, "Event"), selectOf2(page, "Venue"), selectOf2(page, "Shop")].filter(Boolean).join(" \xB7 ");
    return {
      id: page.id,
      name: titleOf2(page, "Name"),
      group: selectOf2(page, "Group"),
      members: multiOf2(page, "Member(s)"),
      shop: selectOf2(page, "Shop"),
      round: numberOf(page, "Round"),
      event: selectOf2(page, "Event"),
      venue: selectOf2(page, "Venue"),
      eventVenueShop: textOf2(page, "Event / Venue / Shop") || (type === "Broadcast/Event" ? legacyEvent : ""),
      merchType: textOf2(page, "Merch type"),
      type,
      releaseId: relationIds(page, "Release")[0] || null,
      hashtags: multiOf2(page, "Hashtags"),
      images: filesOf(page, "Image"),
      quantity: numberOf(page, "Quantity") ?? 1,
      iso: checkboxOf2(page, "ISO") || checkboxOf2(page, "Wishlist"),
      wtt: checkboxOf2(page, "WTT"),
      wts: checkboxOf2(page, "WTS"),
      otw: checkboxOf2(page, "OTW"),
      notes: textOf2(page, "Notes"),
      createdAt: page.created_time,
      updatedAt: page.last_edited_time
    };
  }
  async function listPhotocards() {
    const pages = await queryDatabaseAll(getConfig().photocardsDbId);
    return pages.map(normalizePhotocard).sort((a, b) => a.name.localeCompare(b.name));
  }
  function photocardProperties(input, existingPage) {
    const properties = {};
    if (input?.name !== void 0) properties.Name = titleValue3(String(input.name));
    if (input?.group !== void 0) properties.Group = selectValue2(input.group);
    if (input?.members !== void 0) {
      properties["Member(s)"] = multiValue3(normalizeList2(input.members));
    }
    if (input?.shop !== void 0) properties.Shop = selectValue2(input.shop);
    if (input?.round !== void 0) properties.Round = numberValue2(input.round);
    if (input?.event !== void 0) properties.Event = selectValue2(input.event);
    if (input?.venue !== void 0) properties.Venue = selectValue2(input.venue);
    if (input?.merchType !== void 0) {
      properties["Merch type"] = richTextValue3(input.merchType);
    }
    const type = input?.type !== void 0 ? normalizePhotocardType(String(input.type)) : void 0;
    if (type !== void 0) properties.Type = selectValue2(type);
    if (type === "Broadcast/Event") {
      if (input?.eventVenueShop !== void 0) {
        properties["Event / Venue / Shop"] = richTextValue3(input.eventVenueShop);
      } else if (input?.event !== void 0 || input?.venue !== void 0 || input?.shop !== void 0) {
        const merged = [input?.event, input?.venue, input?.shop].map((value) => String(value ?? "").trim()).filter(Boolean).join(" \xB7 ");
        properties["Event / Venue / Shop"] = richTextValue3(merged);
      }
      if (input?.eventVenueShop !== void 0 || input?.event !== void 0 || input?.venue !== void 0 || input?.shop !== void 0) {
        properties.Shop = selectValue2(null);
        properties.Event = selectValue2(null);
        properties.Venue = selectValue2(null);
      }
    }
    if (type !== void 0 && type !== "Album" && type !== "POB/LD") {
      properties.Release = { relation: [] };
    } else if (input?.releaseId !== void 0) {
      properties.Release = {
        relation: input.releaseId ? [{ id: String(input.releaseId) }] : []
      };
    }
    if (input?.hashtags !== void 0) {
      properties.Hashtags = multiValue3(normalizeList2(input.hashtags));
    }
    if (input?.images !== void 0) {
      const existingFiles = existingPage?.properties?.Image?.files || [];
      properties.Image = fileValue(input.images, existingFiles);
    }
    if (input?.quantity !== void 0) properties.Quantity = numberValue2(input.quantity);
    const iso = input?.iso !== void 0 ? input.iso : input?.wishlist;
    if (iso !== void 0) properties.ISO = { checkbox: Boolean(iso) };
    if (input?.wtt !== void 0) properties.WTT = { checkbox: Boolean(input.wtt) };
    if (input?.wts !== void 0) properties.WTS = { checkbox: Boolean(input.wts) };
    if (input?.otw !== void 0) {
      properties.OTW = { checkbox: Boolean(input.otw) };
    }
    if (input?.notes !== void 0) properties.Notes = richTextValue3(input.notes);
    return properties;
  }
  async function createPhotocard(input) {
    const name = String(input?.name ?? "").trim();
    if (!name) {
      const error = new Error("Nome photocard mancante");
      error.statusCode = 400;
      throw error;
    }
    const page = await createPage(
      getConfig().photocardsDbId,
      photocardProperties({ ...input, name })
    );
    return normalizePhotocard(page);
  }
  async function updatePhotocard(photocardId, input) {
    const page = await findPage2(photocardId);
    if (!page) return null;
    const properties = photocardProperties(input, page);
    if (!Object.keys(properties).length) return normalizePhotocard(page);
    const updated = await updatePage(photocardId, properties);
    return normalizePhotocard(updated);
  }
  async function deletePhotocard(photocardId) {
    const page = await findPage2(photocardId);
    if (!page) return false;
    await archivePage(photocardId);
    return true;
  }

  // src/backup.ts
  var DB_KEY = "unified";
  function claimKey(claim) {
    return [claim.name || "", claim.group || "", claim.comeback || "", claim.claimed || ""].join("|");
  }
  function deletedAtOf(page) {
    return page.properties?.["Deleted at"]?.date?.start ?? null;
  }
  async function buildBackup(profileName) {
    const [pages, groups, goms, releases, albums, photocards] = await Promise.all([
      queryDatabaseAll(DBS[DB_KEY].id),
      listGroups(),
      listGoms(),
      listReleases(),
      listAlbums(),
      listPhotocards()
    ]);
    const claims = pages.filter((page) => !deletedAtOf(page)).map((page) => normalizeRow(DB_KEY, page));
    const trash = pages.filter((page) => Boolean(deletedAtOf(page))).map((page) => normalizeRow(DB_KEY, page));
    return {
      version: 1,
      exportedAt: (/* @__PURE__ */ new Date()).toISOString(),
      profile: { name: profileName },
      groups,
      goms,
      releases,
      albums,
      photocards,
      claims,
      trash
    };
  }
  async function restoreBackup(backup, profileName) {
    if (!backup || backup.version !== 1) {
      throw new Error("Backup non valido o versione non supportata");
    }
    const [existingGroups, existingGoms, releasesBefore, pages] = await Promise.all([
      listGroups(),
      listGoms(),
      listReleases(),
      queryDatabaseAll(DBS[DB_KEY].id)
    ]);
    const groupNames = new Set(existingGroups.map((group) => group.name));
    const groupsToSeed = (Array.isArray(backup.groups) ? backup.groups : []).filter(
      (group) => group?.name && !groupNames.has(group.name)
    );
    const createdGroups = groupsToSeed.length ? await seedGroups(groupsToSeed) : 0;
    const currentReleases = await listReleases();
    const releaseKeys = new Set(
      currentReleases.map((release) => `${release.group}::${release.name}`)
    );
    const missingReleases = (Array.isArray(backup.releases) ? backup.releases : []).map((release) => ({
      name: String(release?.name ?? "").trim(),
      group: String(release?.group ?? "").trim(),
      date: release?.date,
      notes: release?.notes
    })).filter(
      (release) => release.name && release.group && !releaseKeys.has(`${release.group}::${release.name}`)
    );
    for (const release of missingReleases) {
      const key = `${release.group}::${release.name}`;
      if (releaseKeys.has(key)) continue;
      await createReleaseRecord(release);
      releaseKeys.add(key);
    }
    const createdReleases = (await listReleases()).length - releasesBefore.length;
    const finalReleases = await listReleases();
    const releaseByKey = new Map(
      finalReleases.map((release) => [`${release.group}::${release.name}`, release.id])
    );
    const releaseMap = /* @__PURE__ */ new Map();
    for (const release of Array.isArray(backup.releases) ? backup.releases : []) {
      if (!release?.id) continue;
      const newId = releaseByKey.get(`${release.group}::${release.name}`);
      if (newId) releaseMap.set(String(release.id), newId);
    }
    const handles = new Set(existingGoms.map((gom) => gom.handle));
    let createdGoms = 0;
    for (const gom of Array.isArray(backup.goms) ? backup.goms : []) {
      const handle = String(gom?.handle ?? "").trim();
      if (!handle || handles.has(handle)) continue;
      await createGom({ handle, notes: gom.notes });
      handles.add(handle);
      createdGoms++;
    }
    const existingAlbums = await listAlbums();
    const albumKeys = new Set(
      existingAlbums.map((album) => `${album.name}|${album.artist}`)
    );
    let createdAlbums = 0;
    for (const album of Array.isArray(backup.albums) ? backup.albums : []) {
      const name = String(album?.name ?? "").trim();
      if (!name) continue;
      const key = `${name}|${String(album?.artist ?? "").trim()}`;
      if (albumKeys.has(key)) continue;
      await createAlbum({
        name,
        artist: album.artist,
        type: album.type ?? album.format,
        images: album.images,
        hashtags: album.hashtags,
        quantity: album.quantity,
        iso: album.iso ?? album.wishlist,
        wtt: album.wtt,
        wts: album.wts,
        otw: album.otw,
        notes: album.notes
      });
      albumKeys.add(key);
      createdAlbums++;
    }
    const existingPhotocards = await listPhotocards();
    const photocardKeys = new Set(
      existingPhotocards.map(
        (item) => `${item.name}|${item.group}|${item.members.join(",")}`
      )
    );
    let createdPhotocards = 0;
    for (const photocard of Array.isArray(backup.photocards) ? backup.photocards : []) {
      const name = String(photocard?.name ?? "").trim();
      if (!name) continue;
      const members = Array.isArray(photocard.members) ? photocard.members : [];
      const key = `${name}|${String(photocard.group ?? "").trim()}|${members.join(",")}`;
      if (photocardKeys.has(key)) continue;
      await createPhotocard({
        name,
        group: photocard.group,
        members,
        shop: photocard.shop,
        round: photocard.round,
        event: photocard.event,
        venue: photocard.venue,
        eventVenueShop: photocard.eventVenueShop || [photocard.event, photocard.venue, photocard.shop].filter(Boolean).join(" \xB7 "),
        merchType: photocard.merchType,
        type: photocard.type,
        releaseId: photocard.releaseId ? releaseMap.get(String(photocard.releaseId)) || null : null,
        images: photocard.images,
        hashtags: photocard.hashtags,
        quantity: photocard.quantity,
        iso: photocard.iso ?? photocard.wishlist,
        wtt: photocard.wtt,
        wts: photocard.wts,
        otw: photocard.otw,
        notes: photocard.notes
      });
      photocardKeys.add(key);
      createdPhotocards++;
    }
    const existingClaims = pages.map((page) => normalizeRow(DB_KEY, page));
    const keys = new Set(existingClaims.map(claimKey));
    async function restoreClaim(claim, deletedAt) {
      if (!claim?.name || keys.has(claimKey(claim))) return false;
      const properties = claimToProperties(DB_KEY, claim);
      if (deletedAt) {
        properties["Deleted at"] = { date: { start: deletedAt } };
      }
      await createPage(DBS[DB_KEY].id, properties);
      keys.add(claimKey(claim));
      return true;
    }
    let createdClaims = 0;
    for (const claim of Array.isArray(backup.claims) ? backup.claims : []) {
      if (await restoreClaim(claim, null)) createdClaims++;
    }
    let createdTrash = 0;
    for (const claim of Array.isArray(backup.trash) ? backup.trash : []) {
      if (await restoreClaim(claim, claim.deletedAt || (/* @__PURE__ */ new Date()).toISOString())) {
        createdTrash++;
      }
    }
    return {
      restored: {
        groups: createdGroups,
        goms: createdGoms,
        releases: createdReleases,
        albums: createdAlbums,
        photocards: createdPhotocards,
        claims: createdClaims,
        trash: createdTrash
      },
      profileName: backup.profile?.name ? String(backup.profile.name) : profileName
    };
  }

  // src/image-type.ts
  function ascii(bytes, start, end) {
    let out = "";
    for (let i = start; i < end && i < bytes.length; i += 1) {
      out += String.fromCharCode(bytes[i]);
    }
    return out;
  }
  function isoBrands(bytes) {
    const brands = [];
    const end = Math.min(bytes.length, 64);
    for (let offset = 8; offset + 4 <= end; offset += 4) {
      brands.push(ascii(bytes, offset, offset + 4));
    }
    return brands;
  }
  function sniffImageMime(bytes) {
    if (!(bytes instanceof Uint8Array) || bytes.length < 12) return null;
    if (bytes[0] === 137 && bytes[1] === 80 && bytes[2] === 78 && bytes[3] === 71 && bytes[4] === 13 && bytes[5] === 10 && bytes[6] === 26 && bytes[7] === 10) {
      return "image/png";
    }
    if (bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255) {
      return "image/jpeg";
    }
    const header = ascii(bytes, 0, 6);
    if (header === "GIF87a" || header === "GIF89a") {
      return "image/gif";
    }
    if (ascii(bytes, 0, 4) === "RIFF" && ascii(bytes, 8, 12) === "WEBP") {
      return "image/webp";
    }
    if (ascii(bytes, 4, 8) === "ftyp") {
      const brands = isoBrands(bytes);
      if (brands.some((brand) => brand === "avif" || brand === "avis")) {
        return "image/avif";
      }
      if (brands.some(
        (brand) => ["heic", "heix", "hevc", "hevx", "heim", "heis", "hevm", "hevs"].includes(brand)
      )) {
        return "image/heic";
      }
      if (brands.some((brand) => brand === "mif1" || brand === "msf1")) {
        return "image/heic";
      }
    }
    return null;
  }

  // src/client/api.ts
  var DB_KEY2 = "unified";
  var TITLES = {
    Claims: "claimsDbId",
    Groups: "groupsDbId",
    Releases: "releasesDbId",
    GOMs: "gomsDbId",
    Albums: "albumsDbId",
    Photocards: "photocardsDbId"
  };
  var TITLE_ALIASES = {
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
    kclaims: "claimsDbId"
  };
  var NESTED_BLOCK_TYPES = /* @__PURE__ */ new Set([
    "column_list",
    "column",
    "toggle",
    "callout",
    "synced_block"
  ]);
  function normalizeDatabaseTitle(value) {
    let text = String(value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
    text = text.replace(/\s+(copia|copy|duplicate|duplicato|backup)\b.*$/, "").trim();
    text = text.replace(/\s+\d+$/, "").trim();
    return text;
  }
  function databaseKeyForTitle(value) {
    const normalized = normalizeDatabaseTitle(value);
    if (!normalized) return null;
    const direct = TITLE_ALIASES[normalized];
    if (direct) return direct;
    for (const [alias, key] of Object.entries(TITLE_ALIASES)) {
      if (normalized.startsWith(`${alias} `)) return key;
    }
    return null;
  }
  function pageIdFromInput(value) {
    const raw = String(value || "").trim();
    if (!raw) throw new Error("URL pagina Notion mancante");
    const dashed = raw.match(
      /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i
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
  function databaseKeyFromSchema(schema) {
    const properties = schema?.properties || {};
    const has = (name) => Boolean(properties[name]);
    if (has("Item") && (has("Init") || has("EMS") || has("Customs") || has("Doms") || has("Status") || has("Comeback"))) {
      return "claimsDbId";
    }
    if (has("Handle")) return "gomsDbId";
    if (has("Name") && has("Artist")) return "albumsDbId";
    if (has("Name") && has("Type") && (has("Member(s)") || has("Event / Venue / Shop") || has("Merch type") || has("Release") || has("Group"))) {
      return "photocardsDbId";
    }
    if (has("Name") && has("Members")) return "groupsDbId";
    if (has("Name") && has("Group") && has("Date")) return "releasesDbId";
    return null;
  }
  async function findChildDatabases(blockId, depth = 0) {
    const blocks = await listBlockChildren(blockId);
    const found = [];
    for (const block of blocks) {
      if (block.type === "child_database") {
        found.push({
          id: block.id,
          title: String(block.child_database?.title || "").trim()
        });
        continue;
      }
      if (depth < 3 && NESTED_BLOCK_TYPES.has(block.type)) {
        try {
          found.push(...await findChildDatabases(block.id, depth + 1));
        } catch {
        }
      }
    }
    return found;
  }
  function parseBody(body) {
    if (typeof body === "string") {
      try {
        return JSON.parse(body);
      } catch {
        return {};
      }
    }
    return body ?? {};
  }
  function deletedAtOf2(page) {
    return page.properties?.["Deleted at"]?.date?.start ?? null;
  }
  async function listClaims(includeTrash) {
    const rows = await queryDatabaseAll(DBS[DB_KEY2].id);
    const claims = rows.filter((row) => !deletedAtOf2(row)).map((row) => normalizeRow(DB_KEY2, row)).sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
    if (!includeTrash) return { claims };
    const trash = rows.filter((row) => Boolean(deletedAtOf2(row))).map((row) => normalizeRow(DB_KEY2, row)).sort((a, b) => String(b.deletedAt).localeCompare(String(a.deletedAt)));
    return { claims, trash };
  }
  async function uploadFile(file, requestedName) {
    if (!(file instanceof Blob) || file.size === 0) {
      throw new Error("File mancante");
    }
    if (file.size > 20 * 1024 * 1024) {
      throw new Error("Immagine troppo grande (max 20 MB)");
    }
    const rawName = requestedName || (file instanceof File ? file.name : "") || "image";
    const filename = rawName.split(/[\\/]/).pop()?.replace(/["\r\n]/g, "").slice(0, 120) || "image";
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
  async function connect(input) {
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
      profileName
    });
    const databases = await findChildDatabases(parentPageId);
    const found = {};
    for (const database of databases) {
      const key = databaseKeyForTitle(database.title);
      if (key && !found[key]) found[key] = database.id;
    }
    let missing = Object.keys(TITLES).filter((title) => !found[TITLES[title]]);
    if (missing.length) {
      const matchedIds = new Set(Object.values(found));
      for (const database of databases) {
        if (matchedIds.has(database.id)) continue;
        let schema = null;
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
      const titles = databases.map((database) => database.title || "(senza titolo)").filter(Boolean);
      const detail = titles.length ? `Trovati: ${titles.join(", ")}.` : "Non ho trovato database dentro questa pagina.";
      throw new Error(
        `Database non trovati nella pagina: ${missing.join(", ")}. ${detail} Usa il link della pagina che contiene i 6 database (non quello di una singola vista) e condividila con l'integrazione.`
      );
    }
    const config = {
      token,
      claimsDbId: found.claimsDbId,
      groupsDbId: found.groupsDbId,
      releasesDbId: found.releasesDbId,
      gomsDbId: found.gomsDbId,
      albumsDbId: found.albumsDbId,
      photocardsDbId: found.photocardsDbId,
      parentPageId,
      profileName
    };
    for (const key of Object.values(TITLES)) {
      await getDatabase(config[key]);
    }
    setConfig(config);
    return config;
  }
  var SCHEMA_VERSION = 5;
  var schemaChecks = /* @__PURE__ */ new Set();
  async function ensureSchema() {
    const config = getConfig();
    if (!config.claimsDbId) return;
    const key = `kc-schema:${config.claimsDbId}`;
    try {
      if (localStorage.getItem(key) === String(SCHEMA_VERSION)) return;
    } catch {
    }
    if (schemaChecks.has(key)) return;
    schemaChecks.add(key);
    const claimsDb = await getDatabase(config.claimsDbId);
    const claimsAdditions = {};
    if (!claimsDb.properties?.["Members detail"]) {
      claimsAdditions["Members detail"] = { rich_text: {} };
    }
    if (!claimsDb.properties?.["Currency"]) {
      claimsAdditions["Currency"] = {
        select: { options: [{ name: "EUR" }, { name: "USD" }, { name: "GBP" }] }
      };
    }
    if (Object.keys(claimsAdditions).length) {
      await updateDatabase(config.claimsDbId, claimsAdditions);
    }
    for (const dbId of [config.albumsDbId, config.photocardsDbId]) {
      const db = await getDatabase(dbId);
      const properties = db.properties || {};
      const additions = {};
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
            (name) => !options.some((option) => option.name === name)
          );
          if (missingTypes.length) {
            additions.Type = {
              select: {
                options: [
                  ...options.map((option) => ({
                    name: option.name,
                    ...option.color ? { color: option.color } : {}
                  })),
                  ...missingTypes.map((name) => ({ name }))
                ]
              }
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
    } catch {
    }
  }
  function configure(config) {
    setConfig(config);
  }
  async function request(path, opts = {}) {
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
      const schemas = {};
      for (const [key, cfg] of Object.entries(DBS)) {
        try {
          schemas[key] = await getDatabase(cfg.id);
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
      const rows = await queryDatabaseAll(DBS[DB_KEY2].id);
      const claims = rows.filter((row) => Boolean(deletedAtOf2(row))).map((row) => normalizeRow(DB_KEY2, row)).sort((a, b) => String(b.deletedAt).localeCompare(String(a.deletedAt)));
      return { claims };
    }
    if (route === "/claims" && method === "POST") {
      if (!String(body?.name ?? "").trim()) throw new Error("Nome mancante");
      const page = await createPage(
        DBS[DB_KEY2].id,
        claimToProperties(DB_KEY2, body)
      );
      return { claim: normalizeRow(DB_KEY2, page) };
    }
    if (route === "/claims/import" && method === "POST") {
      const csv = body?.csv;
      if (typeof csv !== "string" || !csv.trim()) throw new Error("CSV mancante");
      const claims = csvToClaims(csv);
      if (!claims.length) throw new Error("CSV vuoto o senza dati");
      for (const claim of claims) {
        await createPage(DBS[DB_KEY2].id, claimToProperties(DB_KEY2, claim));
      }
      return { imported: claims.length };
    }
    const claimMatch = route.match(/^\/claims\/([^/]+)(\/restore|\/permanent)?$/);
    if (claimMatch) {
      const id = claimMatch[1];
      const action = claimMatch[2];
      if (action === "/restore" && method === "POST") {
        const page = await updatePage(id, { "Deleted at": { date: null } });
        return { claim: normalizeRow(DB_KEY2, page) };
      }
      if (action === "/permanent" && method === "DELETE") {
        await getPage(id);
        await archivePage(id);
        return { ok: true };
      }
      if (!action && method === "PATCH") {
        if (body.name !== void 0 && !String(body.name).trim()) {
          throw new Error("Nome mancante");
        }
        const existingPage = body.images !== void 0 ? await getPage(id) : null;
        const properties = claimToProperties(DB_KEY2, body, existingPage);
        if (!Object.keys(properties).length) {
          const page2 = existingPage ?? await getPage(id);
          return { claim: normalizeRow(DB_KEY2, page2) };
        }
        const page = await updatePage(id, properties);
        return { claim: normalizeRow(DB_KEY2, page) };
      }
      if (!action && method === "DELETE") {
        await getPage(id);
        await updatePage(id, {
          "Deleted at": { date: { start: (/* @__PURE__ */ new Date()).toISOString() } }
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
        if (!await deleteGroup(groupMatch[1])) throw new Error("Gruppo non trovato");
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
        if (!await deleteGom(gomMatch[1])) throw new Error("GOM non trovata");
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
        if (!await deleteRelease(releaseMatch[1])) throw new Error("Release non trovata");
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
        if (!await deleteAlbum(albumMatch[1])) throw new Error("Album non trovato");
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
        if (!await deletePhotocard(photocardMatch[1])) {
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
        getConfig().profileName || "K-Claims"
      );
      if (result.profileName) {
        setConfig({ ...getConfig(), profileName: result.profileName });
      }
      return { restored: result.restored };
    }
    throw new Error(`Endpoint non supportato: ${method} ${route}`);
  }

  // node_modules/.pnpm/qrcode-generator@2.0.4/node_modules/qrcode-generator/dist/qrcode.mjs
  var qrcode = function(typeNumber, errorCorrectionLevel) {
    const PAD0 = 236;
    const PAD1 = 17;
    let _typeNumber = typeNumber;
    const _errorCorrectionLevel = QRErrorCorrectionLevel[errorCorrectionLevel];
    let _modules = null;
    let _moduleCount = 0;
    let _dataCache = null;
    const _dataList = [];
    const _this = {};
    const makeImpl = function(test, maskPattern) {
      _moduleCount = _typeNumber * 4 + 17;
      _modules = (function(moduleCount) {
        const modules = new Array(moduleCount);
        for (let row = 0; row < moduleCount; row += 1) {
          modules[row] = new Array(moduleCount);
          for (let col = 0; col < moduleCount; col += 1) {
            modules[row][col] = null;
          }
        }
        return modules;
      })(_moduleCount);
      setupPositionProbePattern(0, 0);
      setupPositionProbePattern(_moduleCount - 7, 0);
      setupPositionProbePattern(0, _moduleCount - 7);
      setupPositionAdjustPattern();
      setupTimingPattern();
      setupTypeInfo(test, maskPattern);
      if (_typeNumber >= 7) {
        setupTypeNumber(test);
      }
      if (_dataCache == null) {
        _dataCache = createData(_typeNumber, _errorCorrectionLevel, _dataList);
      }
      mapData(_dataCache, maskPattern);
    };
    const setupPositionProbePattern = function(row, col) {
      for (let r = -1; r <= 7; r += 1) {
        if (row + r <= -1 || _moduleCount <= row + r) continue;
        for (let c = -1; c <= 7; c += 1) {
          if (col + c <= -1 || _moduleCount <= col + c) continue;
          if (0 <= r && r <= 6 && (c == 0 || c == 6) || 0 <= c && c <= 6 && (r == 0 || r == 6) || 2 <= r && r <= 4 && 2 <= c && c <= 4) {
            _modules[row + r][col + c] = true;
          } else {
            _modules[row + r][col + c] = false;
          }
        }
      }
    };
    const getBestMaskPattern = function() {
      let minLostPoint = 0;
      let pattern = 0;
      for (let i = 0; i < 8; i += 1) {
        makeImpl(true, i);
        const lostPoint = QRUtil.getLostPoint(_this);
        if (i == 0 || minLostPoint > lostPoint) {
          minLostPoint = lostPoint;
          pattern = i;
        }
      }
      return pattern;
    };
    const setupTimingPattern = function() {
      for (let r = 8; r < _moduleCount - 8; r += 1) {
        if (_modules[r][6] != null) {
          continue;
        }
        _modules[r][6] = r % 2 == 0;
      }
      for (let c = 8; c < _moduleCount - 8; c += 1) {
        if (_modules[6][c] != null) {
          continue;
        }
        _modules[6][c] = c % 2 == 0;
      }
    };
    const setupPositionAdjustPattern = function() {
      const pos = QRUtil.getPatternPosition(_typeNumber);
      for (let i = 0; i < pos.length; i += 1) {
        for (let j = 0; j < pos.length; j += 1) {
          const row = pos[i];
          const col = pos[j];
          if (_modules[row][col] != null) {
            continue;
          }
          for (let r = -2; r <= 2; r += 1) {
            for (let c = -2; c <= 2; c += 1) {
              if (r == -2 || r == 2 || c == -2 || c == 2 || r == 0 && c == 0) {
                _modules[row + r][col + c] = true;
              } else {
                _modules[row + r][col + c] = false;
              }
            }
          }
        }
      }
    };
    const setupTypeNumber = function(test) {
      const bits = QRUtil.getBCHTypeNumber(_typeNumber);
      for (let i = 0; i < 18; i += 1) {
        const mod = !test && (bits >> i & 1) == 1;
        _modules[Math.floor(i / 3)][i % 3 + _moduleCount - 8 - 3] = mod;
      }
      for (let i = 0; i < 18; i += 1) {
        const mod = !test && (bits >> i & 1) == 1;
        _modules[i % 3 + _moduleCount - 8 - 3][Math.floor(i / 3)] = mod;
      }
    };
    const setupTypeInfo = function(test, maskPattern) {
      const data = _errorCorrectionLevel << 3 | maskPattern;
      const bits = QRUtil.getBCHTypeInfo(data);
      for (let i = 0; i < 15; i += 1) {
        const mod = !test && (bits >> i & 1) == 1;
        if (i < 6) {
          _modules[i][8] = mod;
        } else if (i < 8) {
          _modules[i + 1][8] = mod;
        } else {
          _modules[_moduleCount - 15 + i][8] = mod;
        }
      }
      for (let i = 0; i < 15; i += 1) {
        const mod = !test && (bits >> i & 1) == 1;
        if (i < 8) {
          _modules[8][_moduleCount - i - 1] = mod;
        } else if (i < 9) {
          _modules[8][15 - i - 1 + 1] = mod;
        } else {
          _modules[8][15 - i - 1] = mod;
        }
      }
      _modules[_moduleCount - 8][8] = !test;
    };
    const mapData = function(data, maskPattern) {
      let inc = -1;
      let row = _moduleCount - 1;
      let bitIndex = 7;
      let byteIndex = 0;
      const maskFunc = QRUtil.getMaskFunction(maskPattern);
      for (let col = _moduleCount - 1; col > 0; col -= 2) {
        if (col == 6) col -= 1;
        while (true) {
          for (let c = 0; c < 2; c += 1) {
            if (_modules[row][col - c] == null) {
              let dark = false;
              if (byteIndex < data.length) {
                dark = (data[byteIndex] >>> bitIndex & 1) == 1;
              }
              const mask = maskFunc(row, col - c);
              if (mask) {
                dark = !dark;
              }
              _modules[row][col - c] = dark;
              bitIndex -= 1;
              if (bitIndex == -1) {
                byteIndex += 1;
                bitIndex = 7;
              }
            }
          }
          row += inc;
          if (row < 0 || _moduleCount <= row) {
            row -= inc;
            inc = -inc;
            break;
          }
        }
      }
    };
    const createBytes = function(buffer, rsBlocks) {
      let offset = 0;
      let maxDcCount = 0;
      let maxEcCount = 0;
      const dcdata = new Array(rsBlocks.length);
      const ecdata = new Array(rsBlocks.length);
      for (let r = 0; r < rsBlocks.length; r += 1) {
        const dcCount = rsBlocks[r].dataCount;
        const ecCount = rsBlocks[r].totalCount - dcCount;
        maxDcCount = Math.max(maxDcCount, dcCount);
        maxEcCount = Math.max(maxEcCount, ecCount);
        dcdata[r] = new Array(dcCount);
        for (let i = 0; i < dcdata[r].length; i += 1) {
          dcdata[r][i] = 255 & buffer.getBuffer()[i + offset];
        }
        offset += dcCount;
        const rsPoly = QRUtil.getErrorCorrectPolynomial(ecCount);
        const rawPoly = qrPolynomial(dcdata[r], rsPoly.getLength() - 1);
        const modPoly = rawPoly.mod(rsPoly);
        ecdata[r] = new Array(rsPoly.getLength() - 1);
        for (let i = 0; i < ecdata[r].length; i += 1) {
          const modIndex = i + modPoly.getLength() - ecdata[r].length;
          ecdata[r][i] = modIndex >= 0 ? modPoly.getAt(modIndex) : 0;
        }
      }
      let totalCodeCount = 0;
      for (let i = 0; i < rsBlocks.length; i += 1) {
        totalCodeCount += rsBlocks[i].totalCount;
      }
      const data = new Array(totalCodeCount);
      let index = 0;
      for (let i = 0; i < maxDcCount; i += 1) {
        for (let r = 0; r < rsBlocks.length; r += 1) {
          if (i < dcdata[r].length) {
            data[index] = dcdata[r][i];
            index += 1;
          }
        }
      }
      for (let i = 0; i < maxEcCount; i += 1) {
        for (let r = 0; r < rsBlocks.length; r += 1) {
          if (i < ecdata[r].length) {
            data[index] = ecdata[r][i];
            index += 1;
          }
        }
      }
      return data;
    };
    const createData = function(typeNumber2, errorCorrectionLevel2, dataList) {
      const rsBlocks = QRRSBlock.getRSBlocks(typeNumber2, errorCorrectionLevel2);
      const buffer = qrBitBuffer();
      for (let i = 0; i < dataList.length; i += 1) {
        const data = dataList[i];
        buffer.put(data.getMode(), 4);
        buffer.put(data.getLength(), QRUtil.getLengthInBits(data.getMode(), typeNumber2));
        data.write(buffer);
      }
      let totalDataCount = 0;
      for (let i = 0; i < rsBlocks.length; i += 1) {
        totalDataCount += rsBlocks[i].dataCount;
      }
      if (buffer.getLengthInBits() > totalDataCount * 8) {
        throw "code length overflow. (" + buffer.getLengthInBits() + ">" + totalDataCount * 8 + ")";
      }
      if (buffer.getLengthInBits() + 4 <= totalDataCount * 8) {
        buffer.put(0, 4);
      }
      while (buffer.getLengthInBits() % 8 != 0) {
        buffer.putBit(false);
      }
      while (true) {
        if (buffer.getLengthInBits() >= totalDataCount * 8) {
          break;
        }
        buffer.put(PAD0, 8);
        if (buffer.getLengthInBits() >= totalDataCount * 8) {
          break;
        }
        buffer.put(PAD1, 8);
      }
      return createBytes(buffer, rsBlocks);
    };
    _this.addData = function(data, mode) {
      mode = mode || "Byte";
      let newData = null;
      switch (mode) {
        case "Numeric":
          newData = qrNumber(data);
          break;
        case "Alphanumeric":
          newData = qrAlphaNum(data);
          break;
        case "Byte":
          newData = qr8BitByte(data);
          break;
        case "Kanji":
          newData = qrKanji(data);
          break;
        default:
          throw "mode:" + mode;
      }
      _dataList.push(newData);
      _dataCache = null;
    };
    _this.isDark = function(row, col) {
      if (row < 0 || _moduleCount <= row || col < 0 || _moduleCount <= col) {
        throw row + "," + col;
      }
      return _modules[row][col];
    };
    _this.getModuleCount = function() {
      return _moduleCount;
    };
    _this.make = function() {
      if (_typeNumber < 1) {
        let typeNumber2 = 1;
        for (; typeNumber2 < 40; typeNumber2++) {
          const rsBlocks = QRRSBlock.getRSBlocks(typeNumber2, _errorCorrectionLevel);
          const buffer = qrBitBuffer();
          for (let i = 0; i < _dataList.length; i++) {
            const data = _dataList[i];
            buffer.put(data.getMode(), 4);
            buffer.put(data.getLength(), QRUtil.getLengthInBits(data.getMode(), typeNumber2));
            data.write(buffer);
          }
          let totalDataCount = 0;
          for (let i = 0; i < rsBlocks.length; i++) {
            totalDataCount += rsBlocks[i].dataCount;
          }
          if (buffer.getLengthInBits() <= totalDataCount * 8) {
            break;
          }
        }
        _typeNumber = typeNumber2;
      }
      makeImpl(false, getBestMaskPattern());
    };
    _this.createTableTag = function(cellSize, margin) {
      cellSize = cellSize || 2;
      margin = typeof margin == "undefined" ? cellSize * 4 : margin;
      let qrHtml = "";
      qrHtml += '<table style="';
      qrHtml += " border-width: 0px; border-style: none;";
      qrHtml += " border-collapse: collapse;";
      qrHtml += " padding: 0px; margin: " + margin + "px;";
      qrHtml += '">';
      qrHtml += "<tbody>";
      for (let r = 0; r < _this.getModuleCount(); r += 1) {
        qrHtml += "<tr>";
        for (let c = 0; c < _this.getModuleCount(); c += 1) {
          qrHtml += '<td style="';
          qrHtml += " border-width: 0px; border-style: none;";
          qrHtml += " border-collapse: collapse;";
          qrHtml += " padding: 0px; margin: 0px;";
          qrHtml += " width: " + cellSize + "px;";
          qrHtml += " height: " + cellSize + "px;";
          qrHtml += " background-color: ";
          qrHtml += _this.isDark(r, c) ? "#000000" : "#ffffff";
          qrHtml += ";";
          qrHtml += '"/>';
        }
        qrHtml += "</tr>";
      }
      qrHtml += "</tbody>";
      qrHtml += "</table>";
      return qrHtml;
    };
    _this.createSvgTag = function(cellSize, margin, alt, title) {
      let opts = {};
      if (typeof arguments[0] == "object") {
        opts = arguments[0];
        cellSize = opts.cellSize;
        margin = opts.margin;
        alt = opts.alt;
        title = opts.title;
      }
      cellSize = cellSize || 2;
      margin = typeof margin == "undefined" ? cellSize * 4 : margin;
      alt = typeof alt === "string" ? { text: alt } : alt || {};
      alt.text = alt.text || null;
      alt.id = alt.text ? alt.id || "qrcode-description" : null;
      title = typeof title === "string" ? { text: title } : title || {};
      title.text = title.text || null;
      title.id = title.text ? title.id || "qrcode-title" : null;
      const size = _this.getModuleCount() * cellSize + margin * 2;
      let c, mc, r, mr, qrSvg = "", rect;
      rect = "l" + cellSize + ",0 0," + cellSize + " -" + cellSize + ",0 0,-" + cellSize + "z ";
      qrSvg += '<svg version="1.1" xmlns="http://www.w3.org/2000/svg"';
      qrSvg += !opts.scalable ? ' width="' + size + 'px" height="' + size + 'px"' : "";
      qrSvg += ' viewBox="0 0 ' + size + " " + size + '" ';
      qrSvg += ' preserveAspectRatio="xMinYMin meet"';
      qrSvg += title.text || alt.text ? ' role="img" aria-labelledby="' + escapeXml([title.id, alt.id].join(" ").trim()) + '"' : "";
      qrSvg += ">";
      qrSvg += title.text ? '<title id="' + escapeXml(title.id) + '">' + escapeXml(title.text) + "</title>" : "";
      qrSvg += alt.text ? '<description id="' + escapeXml(alt.id) + '">' + escapeXml(alt.text) + "</description>" : "";
      qrSvg += '<rect width="100%" height="100%" fill="white" cx="0" cy="0"/>';
      qrSvg += '<path d="';
      for (r = 0; r < _this.getModuleCount(); r += 1) {
        mr = r * cellSize + margin;
        for (c = 0; c < _this.getModuleCount(); c += 1) {
          if (_this.isDark(r, c)) {
            mc = c * cellSize + margin;
            qrSvg += "M" + mc + "," + mr + rect;
          }
        }
      }
      qrSvg += '" stroke="transparent" fill="black"/>';
      qrSvg += "</svg>";
      return qrSvg;
    };
    _this.createDataURL = function(cellSize, margin) {
      cellSize = cellSize || 2;
      margin = typeof margin == "undefined" ? cellSize * 4 : margin;
      const size = _this.getModuleCount() * cellSize + margin * 2;
      const min = margin;
      const max = size - margin;
      return createDataURL(size, size, function(x, y) {
        if (min <= x && x < max && min <= y && y < max) {
          const c = Math.floor((x - min) / cellSize);
          const r = Math.floor((y - min) / cellSize);
          return _this.isDark(r, c) ? 0 : 1;
        } else {
          return 1;
        }
      });
    };
    _this.createImgTag = function(cellSize, margin, alt) {
      cellSize = cellSize || 2;
      margin = typeof margin == "undefined" ? cellSize * 4 : margin;
      const size = _this.getModuleCount() * cellSize + margin * 2;
      let img = "";
      img += "<img";
      img += ' src="';
      img += _this.createDataURL(cellSize, margin);
      img += '"';
      img += ' width="';
      img += size;
      img += '"';
      img += ' height="';
      img += size;
      img += '"';
      if (alt) {
        img += ' alt="';
        img += escapeXml(alt);
        img += '"';
      }
      img += "/>";
      return img;
    };
    const escapeXml = function(s) {
      let escaped = "";
      for (let i = 0; i < s.length; i += 1) {
        const c = s.charAt(i);
        switch (c) {
          case "<":
            escaped += "&lt;";
            break;
          case ">":
            escaped += "&gt;";
            break;
          case "&":
            escaped += "&amp;";
            break;
          case '"':
            escaped += "&quot;";
            break;
          default:
            escaped += c;
            break;
        }
      }
      return escaped;
    };
    const _createHalfASCII = function(margin) {
      const cellSize = 1;
      margin = typeof margin == "undefined" ? cellSize * 2 : margin;
      const size = _this.getModuleCount() * cellSize + margin * 2;
      const min = margin;
      const max = size - margin;
      let y, x, r1, r2, p;
      const blocks = {
        "\u2588\u2588": "\u2588",
        "\u2588 ": "\u2580",
        " \u2588": "\u2584",
        "  ": " "
      };
      const blocksLastLineNoMargin = {
        "\u2588\u2588": "\u2580",
        "\u2588 ": "\u2580",
        " \u2588": " ",
        "  ": " "
      };
      let ascii2 = "";
      for (y = 0; y < size; y += 2) {
        r1 = Math.floor((y - min) / cellSize);
        r2 = Math.floor((y + 1 - min) / cellSize);
        for (x = 0; x < size; x += 1) {
          p = "\u2588";
          if (min <= x && x < max && min <= y && y < max && _this.isDark(r1, Math.floor((x - min) / cellSize))) {
            p = " ";
          }
          if (min <= x && x < max && min <= y + 1 && y + 1 < max && _this.isDark(r2, Math.floor((x - min) / cellSize))) {
            p += " ";
          } else {
            p += "\u2588";
          }
          ascii2 += margin < 1 && y + 1 >= max ? blocksLastLineNoMargin[p] : blocks[p];
        }
        ascii2 += "\n";
      }
      if (size % 2 && margin > 0) {
        return ascii2.substring(0, ascii2.length - size - 1) + Array(size + 1).join("\u2580");
      }
      return ascii2.substring(0, ascii2.length - 1);
    };
    _this.createASCII = function(cellSize, margin) {
      cellSize = cellSize || 1;
      if (cellSize < 2) {
        return _createHalfASCII(margin);
      }
      cellSize -= 1;
      margin = typeof margin == "undefined" ? cellSize * 2 : margin;
      const size = _this.getModuleCount() * cellSize + margin * 2;
      const min = margin;
      const max = size - margin;
      let y, x, r, p;
      const white = Array(cellSize + 1).join("\u2588\u2588");
      const black = Array(cellSize + 1).join("  ");
      let ascii2 = "";
      let line = "";
      for (y = 0; y < size; y += 1) {
        r = Math.floor((y - min) / cellSize);
        line = "";
        for (x = 0; x < size; x += 1) {
          p = 1;
          if (min <= x && x < max && min <= y && y < max && _this.isDark(r, Math.floor((x - min) / cellSize))) {
            p = 0;
          }
          line += p ? white : black;
        }
        for (r = 0; r < cellSize; r += 1) {
          ascii2 += line + "\n";
        }
      }
      return ascii2.substring(0, ascii2.length - 1);
    };
    _this.renderTo2dContext = function(context, cellSize) {
      cellSize = cellSize || 2;
      const length = _this.getModuleCount();
      for (let row = 0; row < length; row++) {
        for (let col = 0; col < length; col++) {
          context.fillStyle = _this.isDark(row, col) ? "black" : "white";
          context.fillRect(col * cellSize, row * cellSize, cellSize, cellSize);
        }
      }
    };
    return _this;
  };
  qrcode.stringToBytes = function(s) {
    const bytes = [];
    for (let i = 0; i < s.length; i += 1) {
      const c = s.charCodeAt(i);
      bytes.push(c & 255);
    }
    return bytes;
  };
  qrcode.createStringToBytes = function(unicodeData, numChars) {
    const unicodeMap = (function() {
      const bin = base64DecodeInputStream(unicodeData);
      const read = function() {
        const b = bin.read();
        if (b == -1) throw "eof";
        return b;
      };
      let count = 0;
      const unicodeMap2 = {};
      while (true) {
        const b0 = bin.read();
        if (b0 == -1) break;
        const b1 = read();
        const b2 = read();
        const b3 = read();
        const k = String.fromCharCode(b0 << 8 | b1);
        const v = b2 << 8 | b3;
        unicodeMap2[k] = v;
        count += 1;
      }
      if (count != numChars) {
        throw count + " != " + numChars;
      }
      return unicodeMap2;
    })();
    const unknownChar = "?".charCodeAt(0);
    return function(s) {
      const bytes = [];
      for (let i = 0; i < s.length; i += 1) {
        const c = s.charCodeAt(i);
        if (c < 128) {
          bytes.push(c);
        } else {
          const b = unicodeMap[s.charAt(i)];
          if (typeof b == "number") {
            if ((b & 255) == b) {
              bytes.push(b);
            } else {
              bytes.push(b >>> 8);
              bytes.push(b & 255);
            }
          } else {
            bytes.push(unknownChar);
          }
        }
      }
      return bytes;
    };
  };
  var QRMode = {
    MODE_NUMBER: 1 << 0,
    MODE_ALPHA_NUM: 1 << 1,
    MODE_8BIT_BYTE: 1 << 2,
    MODE_KANJI: 1 << 3
  };
  var QRErrorCorrectionLevel = {
    L: 1,
    M: 0,
    Q: 3,
    H: 2
  };
  var QRMaskPattern = {
    PATTERN000: 0,
    PATTERN001: 1,
    PATTERN010: 2,
    PATTERN011: 3,
    PATTERN100: 4,
    PATTERN101: 5,
    PATTERN110: 6,
    PATTERN111: 7
  };
  var QRUtil = (function() {
    const PATTERN_POSITION_TABLE = [
      [],
      [6, 18],
      [6, 22],
      [6, 26],
      [6, 30],
      [6, 34],
      [6, 22, 38],
      [6, 24, 42],
      [6, 26, 46],
      [6, 28, 50],
      [6, 30, 54],
      [6, 32, 58],
      [6, 34, 62],
      [6, 26, 46, 66],
      [6, 26, 48, 70],
      [6, 26, 50, 74],
      [6, 30, 54, 78],
      [6, 30, 56, 82],
      [6, 30, 58, 86],
      [6, 34, 62, 90],
      [6, 28, 50, 72, 94],
      [6, 26, 50, 74, 98],
      [6, 30, 54, 78, 102],
      [6, 28, 54, 80, 106],
      [6, 32, 58, 84, 110],
      [6, 30, 58, 86, 114],
      [6, 34, 62, 90, 118],
      [6, 26, 50, 74, 98, 122],
      [6, 30, 54, 78, 102, 126],
      [6, 26, 52, 78, 104, 130],
      [6, 30, 56, 82, 108, 134],
      [6, 34, 60, 86, 112, 138],
      [6, 30, 58, 86, 114, 142],
      [6, 34, 62, 90, 118, 146],
      [6, 30, 54, 78, 102, 126, 150],
      [6, 24, 50, 76, 102, 128, 154],
      [6, 28, 54, 80, 106, 132, 158],
      [6, 32, 58, 84, 110, 136, 162],
      [6, 26, 54, 82, 110, 138, 166],
      [6, 30, 58, 86, 114, 142, 170]
    ];
    const G15 = 1 << 10 | 1 << 8 | 1 << 5 | 1 << 4 | 1 << 2 | 1 << 1 | 1 << 0;
    const G18 = 1 << 12 | 1 << 11 | 1 << 10 | 1 << 9 | 1 << 8 | 1 << 5 | 1 << 2 | 1 << 0;
    const G15_MASK = 1 << 14 | 1 << 12 | 1 << 10 | 1 << 4 | 1 << 1;
    const _this = {};
    const getBCHDigit = function(data) {
      let digit = 0;
      while (data != 0) {
        digit += 1;
        data >>>= 1;
      }
      return digit;
    };
    _this.getBCHTypeInfo = function(data) {
      let d = data << 10;
      while (getBCHDigit(d) - getBCHDigit(G15) >= 0) {
        d ^= G15 << getBCHDigit(d) - getBCHDigit(G15);
      }
      return (data << 10 | d) ^ G15_MASK;
    };
    _this.getBCHTypeNumber = function(data) {
      let d = data << 12;
      while (getBCHDigit(d) - getBCHDigit(G18) >= 0) {
        d ^= G18 << getBCHDigit(d) - getBCHDigit(G18);
      }
      return data << 12 | d;
    };
    _this.getPatternPosition = function(typeNumber) {
      return PATTERN_POSITION_TABLE[typeNumber - 1];
    };
    _this.getMaskFunction = function(maskPattern) {
      switch (maskPattern) {
        case QRMaskPattern.PATTERN000:
          return function(i, j) {
            return (i + j) % 2 == 0;
          };
        case QRMaskPattern.PATTERN001:
          return function(i, j) {
            return i % 2 == 0;
          };
        case QRMaskPattern.PATTERN010:
          return function(i, j) {
            return j % 3 == 0;
          };
        case QRMaskPattern.PATTERN011:
          return function(i, j) {
            return (i + j) % 3 == 0;
          };
        case QRMaskPattern.PATTERN100:
          return function(i, j) {
            return (Math.floor(i / 2) + Math.floor(j / 3)) % 2 == 0;
          };
        case QRMaskPattern.PATTERN101:
          return function(i, j) {
            return i * j % 2 + i * j % 3 == 0;
          };
        case QRMaskPattern.PATTERN110:
          return function(i, j) {
            return (i * j % 2 + i * j % 3) % 2 == 0;
          };
        case QRMaskPattern.PATTERN111:
          return function(i, j) {
            return (i * j % 3 + (i + j) % 2) % 2 == 0;
          };
        default:
          throw "bad maskPattern:" + maskPattern;
      }
    };
    _this.getErrorCorrectPolynomial = function(errorCorrectLength) {
      let a = qrPolynomial([1], 0);
      for (let i = 0; i < errorCorrectLength; i += 1) {
        a = a.multiply(qrPolynomial([1, QRMath.gexp(i)], 0));
      }
      return a;
    };
    _this.getLengthInBits = function(mode, type) {
      if (1 <= type && type < 10) {
        switch (mode) {
          case QRMode.MODE_NUMBER:
            return 10;
          case QRMode.MODE_ALPHA_NUM:
            return 9;
          case QRMode.MODE_8BIT_BYTE:
            return 8;
          case QRMode.MODE_KANJI:
            return 8;
          default:
            throw "mode:" + mode;
        }
      } else if (type < 27) {
        switch (mode) {
          case QRMode.MODE_NUMBER:
            return 12;
          case QRMode.MODE_ALPHA_NUM:
            return 11;
          case QRMode.MODE_8BIT_BYTE:
            return 16;
          case QRMode.MODE_KANJI:
            return 10;
          default:
            throw "mode:" + mode;
        }
      } else if (type < 41) {
        switch (mode) {
          case QRMode.MODE_NUMBER:
            return 14;
          case QRMode.MODE_ALPHA_NUM:
            return 13;
          case QRMode.MODE_8BIT_BYTE:
            return 16;
          case QRMode.MODE_KANJI:
            return 12;
          default:
            throw "mode:" + mode;
        }
      } else {
        throw "type:" + type;
      }
    };
    _this.getLostPoint = function(qrcode2) {
      const moduleCount = qrcode2.getModuleCount();
      let lostPoint = 0;
      for (let row = 0; row < moduleCount; row += 1) {
        for (let col = 0; col < moduleCount; col += 1) {
          let sameCount = 0;
          const dark = qrcode2.isDark(row, col);
          for (let r = -1; r <= 1; r += 1) {
            if (row + r < 0 || moduleCount <= row + r) {
              continue;
            }
            for (let c = -1; c <= 1; c += 1) {
              if (col + c < 0 || moduleCount <= col + c) {
                continue;
              }
              if (r == 0 && c == 0) {
                continue;
              }
              if (dark == qrcode2.isDark(row + r, col + c)) {
                sameCount += 1;
              }
            }
          }
          if (sameCount > 5) {
            lostPoint += 3 + sameCount - 5;
          }
        }
      }
      ;
      for (let row = 0; row < moduleCount - 1; row += 1) {
        for (let col = 0; col < moduleCount - 1; col += 1) {
          let count = 0;
          if (qrcode2.isDark(row, col)) count += 1;
          if (qrcode2.isDark(row + 1, col)) count += 1;
          if (qrcode2.isDark(row, col + 1)) count += 1;
          if (qrcode2.isDark(row + 1, col + 1)) count += 1;
          if (count == 0 || count == 4) {
            lostPoint += 3;
          }
        }
      }
      for (let row = 0; row < moduleCount; row += 1) {
        for (let col = 0; col < moduleCount - 6; col += 1) {
          if (qrcode2.isDark(row, col) && !qrcode2.isDark(row, col + 1) && qrcode2.isDark(row, col + 2) && qrcode2.isDark(row, col + 3) && qrcode2.isDark(row, col + 4) && !qrcode2.isDark(row, col + 5) && qrcode2.isDark(row, col + 6)) {
            lostPoint += 40;
          }
        }
      }
      for (let col = 0; col < moduleCount; col += 1) {
        for (let row = 0; row < moduleCount - 6; row += 1) {
          if (qrcode2.isDark(row, col) && !qrcode2.isDark(row + 1, col) && qrcode2.isDark(row + 2, col) && qrcode2.isDark(row + 3, col) && qrcode2.isDark(row + 4, col) && !qrcode2.isDark(row + 5, col) && qrcode2.isDark(row + 6, col)) {
            lostPoint += 40;
          }
        }
      }
      let darkCount = 0;
      for (let col = 0; col < moduleCount; col += 1) {
        for (let row = 0; row < moduleCount; row += 1) {
          if (qrcode2.isDark(row, col)) {
            darkCount += 1;
          }
        }
      }
      const ratio = Math.abs(100 * darkCount / moduleCount / moduleCount - 50) / 5;
      lostPoint += ratio * 10;
      return lostPoint;
    };
    return _this;
  })();
  var QRMath = (function() {
    const EXP_TABLE = new Array(256);
    const LOG_TABLE = new Array(256);
    for (let i = 0; i < 8; i += 1) {
      EXP_TABLE[i] = 1 << i;
    }
    for (let i = 8; i < 256; i += 1) {
      EXP_TABLE[i] = EXP_TABLE[i - 4] ^ EXP_TABLE[i - 5] ^ EXP_TABLE[i - 6] ^ EXP_TABLE[i - 8];
    }
    for (let i = 0; i < 255; i += 1) {
      LOG_TABLE[EXP_TABLE[i]] = i;
    }
    const _this = {};
    _this.glog = function(n) {
      if (n < 1) {
        throw "glog(" + n + ")";
      }
      return LOG_TABLE[n];
    };
    _this.gexp = function(n) {
      while (n < 0) {
        n += 255;
      }
      while (n >= 256) {
        n -= 255;
      }
      return EXP_TABLE[n];
    };
    return _this;
  })();
  var qrPolynomial = function(num2, shift) {
    if (typeof num2.length == "undefined") {
      throw num2.length + "/" + shift;
    }
    const _num = (function() {
      let offset = 0;
      while (offset < num2.length && num2[offset] == 0) {
        offset += 1;
      }
      const _num2 = new Array(num2.length - offset + shift);
      for (let i = 0; i < num2.length - offset; i += 1) {
        _num2[i] = num2[i + offset];
      }
      return _num2;
    })();
    const _this = {};
    _this.getAt = function(index) {
      return _num[index];
    };
    _this.getLength = function() {
      return _num.length;
    };
    _this.multiply = function(e) {
      const num3 = new Array(_this.getLength() + e.getLength() - 1);
      for (let i = 0; i < _this.getLength(); i += 1) {
        for (let j = 0; j < e.getLength(); j += 1) {
          num3[i + j] ^= QRMath.gexp(QRMath.glog(_this.getAt(i)) + QRMath.glog(e.getAt(j)));
        }
      }
      return qrPolynomial(num3, 0);
    };
    _this.mod = function(e) {
      if (_this.getLength() - e.getLength() < 0) {
        return _this;
      }
      const ratio = QRMath.glog(_this.getAt(0)) - QRMath.glog(e.getAt(0));
      const num3 = new Array(_this.getLength());
      for (let i = 0; i < _this.getLength(); i += 1) {
        num3[i] = _this.getAt(i);
      }
      for (let i = 0; i < e.getLength(); i += 1) {
        num3[i] ^= QRMath.gexp(QRMath.glog(e.getAt(i)) + ratio);
      }
      return qrPolynomial(num3, 0).mod(e);
    };
    return _this;
  };
  var QRRSBlock = (function() {
    const RS_BLOCK_TABLE = [
      // L
      // M
      // Q
      // H
      // 1
      [1, 26, 19],
      [1, 26, 16],
      [1, 26, 13],
      [1, 26, 9],
      // 2
      [1, 44, 34],
      [1, 44, 28],
      [1, 44, 22],
      [1, 44, 16],
      // 3
      [1, 70, 55],
      [1, 70, 44],
      [2, 35, 17],
      [2, 35, 13],
      // 4
      [1, 100, 80],
      [2, 50, 32],
      [2, 50, 24],
      [4, 25, 9],
      // 5
      [1, 134, 108],
      [2, 67, 43],
      [2, 33, 15, 2, 34, 16],
      [2, 33, 11, 2, 34, 12],
      // 6
      [2, 86, 68],
      [4, 43, 27],
      [4, 43, 19],
      [4, 43, 15],
      // 7
      [2, 98, 78],
      [4, 49, 31],
      [2, 32, 14, 4, 33, 15],
      [4, 39, 13, 1, 40, 14],
      // 8
      [2, 121, 97],
      [2, 60, 38, 2, 61, 39],
      [4, 40, 18, 2, 41, 19],
      [4, 40, 14, 2, 41, 15],
      // 9
      [2, 146, 116],
      [3, 58, 36, 2, 59, 37],
      [4, 36, 16, 4, 37, 17],
      [4, 36, 12, 4, 37, 13],
      // 10
      [2, 86, 68, 2, 87, 69],
      [4, 69, 43, 1, 70, 44],
      [6, 43, 19, 2, 44, 20],
      [6, 43, 15, 2, 44, 16],
      // 11
      [4, 101, 81],
      [1, 80, 50, 4, 81, 51],
      [4, 50, 22, 4, 51, 23],
      [3, 36, 12, 8, 37, 13],
      // 12
      [2, 116, 92, 2, 117, 93],
      [6, 58, 36, 2, 59, 37],
      [4, 46, 20, 6, 47, 21],
      [7, 42, 14, 4, 43, 15],
      // 13
      [4, 133, 107],
      [8, 59, 37, 1, 60, 38],
      [8, 44, 20, 4, 45, 21],
      [12, 33, 11, 4, 34, 12],
      // 14
      [3, 145, 115, 1, 146, 116],
      [4, 64, 40, 5, 65, 41],
      [11, 36, 16, 5, 37, 17],
      [11, 36, 12, 5, 37, 13],
      // 15
      [5, 109, 87, 1, 110, 88],
      [5, 65, 41, 5, 66, 42],
      [5, 54, 24, 7, 55, 25],
      [11, 36, 12, 7, 37, 13],
      // 16
      [5, 122, 98, 1, 123, 99],
      [7, 73, 45, 3, 74, 46],
      [15, 43, 19, 2, 44, 20],
      [3, 45, 15, 13, 46, 16],
      // 17
      [1, 135, 107, 5, 136, 108],
      [10, 74, 46, 1, 75, 47],
      [1, 50, 22, 15, 51, 23],
      [2, 42, 14, 17, 43, 15],
      // 18
      [5, 150, 120, 1, 151, 121],
      [9, 69, 43, 4, 70, 44],
      [17, 50, 22, 1, 51, 23],
      [2, 42, 14, 19, 43, 15],
      // 19
      [3, 141, 113, 4, 142, 114],
      [3, 70, 44, 11, 71, 45],
      [17, 47, 21, 4, 48, 22],
      [9, 39, 13, 16, 40, 14],
      // 20
      [3, 135, 107, 5, 136, 108],
      [3, 67, 41, 13, 68, 42],
      [15, 54, 24, 5, 55, 25],
      [15, 43, 15, 10, 44, 16],
      // 21
      [4, 144, 116, 4, 145, 117],
      [17, 68, 42],
      [17, 50, 22, 6, 51, 23],
      [19, 46, 16, 6, 47, 17],
      // 22
      [2, 139, 111, 7, 140, 112],
      [17, 74, 46],
      [7, 54, 24, 16, 55, 25],
      [34, 37, 13],
      // 23
      [4, 151, 121, 5, 152, 122],
      [4, 75, 47, 14, 76, 48],
      [11, 54, 24, 14, 55, 25],
      [16, 45, 15, 14, 46, 16],
      // 24
      [6, 147, 117, 4, 148, 118],
      [6, 73, 45, 14, 74, 46],
      [11, 54, 24, 16, 55, 25],
      [30, 46, 16, 2, 47, 17],
      // 25
      [8, 132, 106, 4, 133, 107],
      [8, 75, 47, 13, 76, 48],
      [7, 54, 24, 22, 55, 25],
      [22, 45, 15, 13, 46, 16],
      // 26
      [10, 142, 114, 2, 143, 115],
      [19, 74, 46, 4, 75, 47],
      [28, 50, 22, 6, 51, 23],
      [33, 46, 16, 4, 47, 17],
      // 27
      [8, 152, 122, 4, 153, 123],
      [22, 73, 45, 3, 74, 46],
      [8, 53, 23, 26, 54, 24],
      [12, 45, 15, 28, 46, 16],
      // 28
      [3, 147, 117, 10, 148, 118],
      [3, 73, 45, 23, 74, 46],
      [4, 54, 24, 31, 55, 25],
      [11, 45, 15, 31, 46, 16],
      // 29
      [7, 146, 116, 7, 147, 117],
      [21, 73, 45, 7, 74, 46],
      [1, 53, 23, 37, 54, 24],
      [19, 45, 15, 26, 46, 16],
      // 30
      [5, 145, 115, 10, 146, 116],
      [19, 75, 47, 10, 76, 48],
      [15, 54, 24, 25, 55, 25],
      [23, 45, 15, 25, 46, 16],
      // 31
      [13, 145, 115, 3, 146, 116],
      [2, 74, 46, 29, 75, 47],
      [42, 54, 24, 1, 55, 25],
      [23, 45, 15, 28, 46, 16],
      // 32
      [17, 145, 115],
      [10, 74, 46, 23, 75, 47],
      [10, 54, 24, 35, 55, 25],
      [19, 45, 15, 35, 46, 16],
      // 33
      [17, 145, 115, 1, 146, 116],
      [14, 74, 46, 21, 75, 47],
      [29, 54, 24, 19, 55, 25],
      [11, 45, 15, 46, 46, 16],
      // 34
      [13, 145, 115, 6, 146, 116],
      [14, 74, 46, 23, 75, 47],
      [44, 54, 24, 7, 55, 25],
      [59, 46, 16, 1, 47, 17],
      // 35
      [12, 151, 121, 7, 152, 122],
      [12, 75, 47, 26, 76, 48],
      [39, 54, 24, 14, 55, 25],
      [22, 45, 15, 41, 46, 16],
      // 36
      [6, 151, 121, 14, 152, 122],
      [6, 75, 47, 34, 76, 48],
      [46, 54, 24, 10, 55, 25],
      [2, 45, 15, 64, 46, 16],
      // 37
      [17, 152, 122, 4, 153, 123],
      [29, 74, 46, 14, 75, 47],
      [49, 54, 24, 10, 55, 25],
      [24, 45, 15, 46, 46, 16],
      // 38
      [4, 152, 122, 18, 153, 123],
      [13, 74, 46, 32, 75, 47],
      [48, 54, 24, 14, 55, 25],
      [42, 45, 15, 32, 46, 16],
      // 39
      [20, 147, 117, 4, 148, 118],
      [40, 75, 47, 7, 76, 48],
      [43, 54, 24, 22, 55, 25],
      [10, 45, 15, 67, 46, 16],
      // 40
      [19, 148, 118, 6, 149, 119],
      [18, 75, 47, 31, 76, 48],
      [34, 54, 24, 34, 55, 25],
      [20, 45, 15, 61, 46, 16]
    ];
    const qrRSBlock = function(totalCount, dataCount) {
      const _this2 = {};
      _this2.totalCount = totalCount;
      _this2.dataCount = dataCount;
      return _this2;
    };
    const _this = {};
    const getRsBlockTable = function(typeNumber, errorCorrectionLevel) {
      switch (errorCorrectionLevel) {
        case QRErrorCorrectionLevel.L:
          return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 0];
        case QRErrorCorrectionLevel.M:
          return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 1];
        case QRErrorCorrectionLevel.Q:
          return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 2];
        case QRErrorCorrectionLevel.H:
          return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 3];
        default:
          return void 0;
      }
    };
    _this.getRSBlocks = function(typeNumber, errorCorrectionLevel) {
      const rsBlock = getRsBlockTable(typeNumber, errorCorrectionLevel);
      if (typeof rsBlock == "undefined") {
        throw "bad rs block @ typeNumber:" + typeNumber + "/errorCorrectionLevel:" + errorCorrectionLevel;
      }
      const length = rsBlock.length / 3;
      const list = [];
      for (let i = 0; i < length; i += 1) {
        const count = rsBlock[i * 3 + 0];
        const totalCount = rsBlock[i * 3 + 1];
        const dataCount = rsBlock[i * 3 + 2];
        for (let j = 0; j < count; j += 1) {
          list.push(qrRSBlock(totalCount, dataCount));
        }
      }
      return list;
    };
    return _this;
  })();
  var qrBitBuffer = function() {
    const _buffer = [];
    let _length = 0;
    const _this = {};
    _this.getBuffer = function() {
      return _buffer;
    };
    _this.getAt = function(index) {
      const bufIndex = Math.floor(index / 8);
      return (_buffer[bufIndex] >>> 7 - index % 8 & 1) == 1;
    };
    _this.put = function(num2, length) {
      for (let i = 0; i < length; i += 1) {
        _this.putBit((num2 >>> length - i - 1 & 1) == 1);
      }
    };
    _this.getLengthInBits = function() {
      return _length;
    };
    _this.putBit = function(bit) {
      const bufIndex = Math.floor(_length / 8);
      if (_buffer.length <= bufIndex) {
        _buffer.push(0);
      }
      if (bit) {
        _buffer[bufIndex] |= 128 >>> _length % 8;
      }
      _length += 1;
    };
    return _this;
  };
  var qrNumber = function(data) {
    const _mode = QRMode.MODE_NUMBER;
    const _data = data;
    const _this = {};
    _this.getMode = function() {
      return _mode;
    };
    _this.getLength = function(buffer) {
      return _data.length;
    };
    _this.write = function(buffer) {
      const data2 = _data;
      let i = 0;
      while (i + 2 < data2.length) {
        buffer.put(strToNum(data2.substring(i, i + 3)), 10);
        i += 3;
      }
      if (i < data2.length) {
        if (data2.length - i == 1) {
          buffer.put(strToNum(data2.substring(i, i + 1)), 4);
        } else if (data2.length - i == 2) {
          buffer.put(strToNum(data2.substring(i, i + 2)), 7);
        }
      }
    };
    const strToNum = function(s) {
      let num2 = 0;
      for (let i = 0; i < s.length; i += 1) {
        num2 = num2 * 10 + chatToNum(s.charAt(i));
      }
      return num2;
    };
    const chatToNum = function(c) {
      if ("0" <= c && c <= "9") {
        return c.charCodeAt(0) - "0".charCodeAt(0);
      }
      throw "illegal char :" + c;
    };
    return _this;
  };
  var qrAlphaNum = function(data) {
    const _mode = QRMode.MODE_ALPHA_NUM;
    const _data = data;
    const _this = {};
    _this.getMode = function() {
      return _mode;
    };
    _this.getLength = function(buffer) {
      return _data.length;
    };
    _this.write = function(buffer) {
      const s = _data;
      let i = 0;
      while (i + 1 < s.length) {
        buffer.put(
          getCode(s.charAt(i)) * 45 + getCode(s.charAt(i + 1)),
          11
        );
        i += 2;
      }
      if (i < s.length) {
        buffer.put(getCode(s.charAt(i)), 6);
      }
    };
    const getCode = function(c) {
      if ("0" <= c && c <= "9") {
        return c.charCodeAt(0) - "0".charCodeAt(0);
      } else if ("A" <= c && c <= "Z") {
        return c.charCodeAt(0) - "A".charCodeAt(0) + 10;
      } else {
        switch (c) {
          case " ":
            return 36;
          case "$":
            return 37;
          case "%":
            return 38;
          case "*":
            return 39;
          case "+":
            return 40;
          case "-":
            return 41;
          case ".":
            return 42;
          case "/":
            return 43;
          case ":":
            return 44;
          default:
            throw "illegal char :" + c;
        }
      }
    };
    return _this;
  };
  var qr8BitByte = function(data) {
    const _mode = QRMode.MODE_8BIT_BYTE;
    const _data = data;
    const _bytes = qrcode.stringToBytes(data);
    const _this = {};
    _this.getMode = function() {
      return _mode;
    };
    _this.getLength = function(buffer) {
      return _bytes.length;
    };
    _this.write = function(buffer) {
      for (let i = 0; i < _bytes.length; i += 1) {
        buffer.put(_bytes[i], 8);
      }
    };
    return _this;
  };
  var qrKanji = function(data) {
    const _mode = QRMode.MODE_KANJI;
    const _data = data;
    const stringToBytes2 = qrcode.stringToBytes;
    !(function(c, code) {
      const test = stringToBytes2(c);
      if (test.length != 2 || (test[0] << 8 | test[1]) != code) {
        throw "sjis not supported.";
      }
    })("\u53CB", 38726);
    const _bytes = stringToBytes2(data);
    const _this = {};
    _this.getMode = function() {
      return _mode;
    };
    _this.getLength = function(buffer) {
      return ~~(_bytes.length / 2);
    };
    _this.write = function(buffer) {
      const data2 = _bytes;
      let i = 0;
      while (i + 1 < data2.length) {
        let c = (255 & data2[i]) << 8 | 255 & data2[i + 1];
        if (33088 <= c && c <= 40956) {
          c -= 33088;
        } else if (57408 <= c && c <= 60351) {
          c -= 49472;
        } else {
          throw "illegal char at " + (i + 1) + "/" + c;
        }
        c = (c >>> 8 & 255) * 192 + (c & 255);
        buffer.put(c, 13);
        i += 2;
      }
      if (i < data2.length) {
        throw "illegal char at " + (i + 1);
      }
    };
    return _this;
  };
  var byteArrayOutputStream = function() {
    const _bytes = [];
    const _this = {};
    _this.writeByte = function(b) {
      _bytes.push(b & 255);
    };
    _this.writeShort = function(i) {
      _this.writeByte(i);
      _this.writeByte(i >>> 8);
    };
    _this.writeBytes = function(b, off, len) {
      off = off || 0;
      len = len || b.length;
      for (let i = 0; i < len; i += 1) {
        _this.writeByte(b[i + off]);
      }
    };
    _this.writeString = function(s) {
      for (let i = 0; i < s.length; i += 1) {
        _this.writeByte(s.charCodeAt(i));
      }
    };
    _this.toByteArray = function() {
      return _bytes;
    };
    _this.toString = function() {
      let s = "";
      s += "[";
      for (let i = 0; i < _bytes.length; i += 1) {
        if (i > 0) {
          s += ",";
        }
        s += _bytes[i];
      }
      s += "]";
      return s;
    };
    return _this;
  };
  var base64EncodeOutputStream = function() {
    let _buffer = 0;
    let _buflen = 0;
    let _length = 0;
    let _base64 = "";
    const _this = {};
    const writeEncoded = function(b) {
      _base64 += String.fromCharCode(encode(b & 63));
    };
    const encode = function(n) {
      if (n < 0) {
        throw "n:" + n;
      } else if (n < 26) {
        return 65 + n;
      } else if (n < 52) {
        return 97 + (n - 26);
      } else if (n < 62) {
        return 48 + (n - 52);
      } else if (n == 62) {
        return 43;
      } else if (n == 63) {
        return 47;
      } else {
        throw "n:" + n;
      }
    };
    _this.writeByte = function(n) {
      _buffer = _buffer << 8 | n & 255;
      _buflen += 8;
      _length += 1;
      while (_buflen >= 6) {
        writeEncoded(_buffer >>> _buflen - 6);
        _buflen -= 6;
      }
    };
    _this.flush = function() {
      if (_buflen > 0) {
        writeEncoded(_buffer << 6 - _buflen);
        _buffer = 0;
        _buflen = 0;
      }
      if (_length % 3 != 0) {
        const padlen = 3 - _length % 3;
        for (let i = 0; i < padlen; i += 1) {
          _base64 += "=";
        }
      }
    };
    _this.toString = function() {
      return _base64;
    };
    return _this;
  };
  var base64DecodeInputStream = function(str) {
    const _str = str;
    let _pos = 0;
    let _buffer = 0;
    let _buflen = 0;
    const _this = {};
    _this.read = function() {
      while (_buflen < 8) {
        if (_pos >= _str.length) {
          if (_buflen == 0) {
            return -1;
          }
          throw "unexpected end of file./" + _buflen;
        }
        const c = _str.charAt(_pos);
        _pos += 1;
        if (c == "=") {
          _buflen = 0;
          return -1;
        } else if (c.match(/^\s$/)) {
          continue;
        }
        _buffer = _buffer << 6 | decode(c.charCodeAt(0));
        _buflen += 6;
      }
      const n = _buffer >>> _buflen - 8 & 255;
      _buflen -= 8;
      return n;
    };
    const decode = function(c) {
      if (65 <= c && c <= 90) {
        return c - 65;
      } else if (97 <= c && c <= 122) {
        return c - 97 + 26;
      } else if (48 <= c && c <= 57) {
        return c - 48 + 52;
      } else if (c == 43) {
        return 62;
      } else if (c == 47) {
        return 63;
      } else {
        throw "c:" + c;
      }
    };
    return _this;
  };
  var gifImage = function(width, height) {
    const _width = width;
    const _height = height;
    const _data = new Array(width * height);
    const _this = {};
    _this.setPixel = function(x, y, pixel) {
      _data[y * _width + x] = pixel;
    };
    _this.write = function(out) {
      out.writeString("GIF87a");
      out.writeShort(_width);
      out.writeShort(_height);
      out.writeByte(128);
      out.writeByte(0);
      out.writeByte(0);
      out.writeByte(0);
      out.writeByte(0);
      out.writeByte(0);
      out.writeByte(255);
      out.writeByte(255);
      out.writeByte(255);
      out.writeString(",");
      out.writeShort(0);
      out.writeShort(0);
      out.writeShort(_width);
      out.writeShort(_height);
      out.writeByte(0);
      const lzwMinCodeSize = 2;
      const raster = getLZWRaster(lzwMinCodeSize);
      out.writeByte(lzwMinCodeSize);
      let offset = 0;
      while (raster.length - offset > 255) {
        out.writeByte(255);
        out.writeBytes(raster, offset, 255);
        offset += 255;
      }
      out.writeByte(raster.length - offset);
      out.writeBytes(raster, offset, raster.length - offset);
      out.writeByte(0);
      out.writeString(";");
    };
    const bitOutputStream = function(out) {
      const _out = out;
      let _bitLength = 0;
      let _bitBuffer = 0;
      const _this2 = {};
      _this2.write = function(data, length) {
        if (data >>> length != 0) {
          throw "length over";
        }
        while (_bitLength + length >= 8) {
          _out.writeByte(255 & (data << _bitLength | _bitBuffer));
          length -= 8 - _bitLength;
          data >>>= 8 - _bitLength;
          _bitBuffer = 0;
          _bitLength = 0;
        }
        _bitBuffer = data << _bitLength | _bitBuffer;
        _bitLength = _bitLength + length;
      };
      _this2.flush = function() {
        if (_bitLength > 0) {
          _out.writeByte(_bitBuffer);
        }
      };
      return _this2;
    };
    const getLZWRaster = function(lzwMinCodeSize) {
      const clearCode = 1 << lzwMinCodeSize;
      const endCode = (1 << lzwMinCodeSize) + 1;
      let bitLength = lzwMinCodeSize + 1;
      const table = lzwTable();
      for (let i = 0; i < clearCode; i += 1) {
        table.add(String.fromCharCode(i));
      }
      table.add(String.fromCharCode(clearCode));
      table.add(String.fromCharCode(endCode));
      const byteOut = byteArrayOutputStream();
      const bitOut = bitOutputStream(byteOut);
      bitOut.write(clearCode, bitLength);
      let dataIndex = 0;
      let s = String.fromCharCode(_data[dataIndex]);
      dataIndex += 1;
      while (dataIndex < _data.length) {
        const c = String.fromCharCode(_data[dataIndex]);
        dataIndex += 1;
        if (table.contains(s + c)) {
          s = s + c;
        } else {
          bitOut.write(table.indexOf(s), bitLength);
          if (table.size() < 4095) {
            if (table.size() == 1 << bitLength) {
              bitLength += 1;
            }
            table.add(s + c);
          }
          s = c;
        }
      }
      bitOut.write(table.indexOf(s), bitLength);
      bitOut.write(endCode, bitLength);
      bitOut.flush();
      return byteOut.toByteArray();
    };
    const lzwTable = function() {
      const _map = {};
      let _size = 0;
      const _this2 = {};
      _this2.add = function(key) {
        if (_this2.contains(key)) {
          throw "dup key:" + key;
        }
        _map[key] = _size;
        _size += 1;
      };
      _this2.size = function() {
        return _size;
      };
      _this2.indexOf = function(key) {
        return _map[key];
      };
      _this2.contains = function(key) {
        return typeof _map[key] != "undefined";
      };
      return _this2;
    };
    return _this;
  };
  var createDataURL = function(width, height, getPixel) {
    const gif = gifImage(width, height);
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        gif.setPixel(x, y, getPixel(x, y));
      }
    }
    const b = byteArrayOutputStream();
    gif.write(b);
    const base64 = base64EncodeOutputStream();
    const bytes = b.toByteArray();
    for (let i = 0; i < bytes.length; i += 1) {
      base64.writeByte(bytes[i]);
    }
    base64.flush();
    return "data:image/gif;base64," + base64;
  };
  var qrcode_default = qrcode;
  var stringToBytes = qrcode.stringToBytes;

  // src/client/qr.ts
  function toBase64Url(value) {
    const bytes = new TextEncoder().encode(value);
    let binary = "";
    for (const byte of bytes) binary += String.fromCharCode(byte);
    return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
  }
  function fromBase64Url(value) {
    const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64 + "===".slice((base64.length + 3) % 4);
    const binary = atob(padded);
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  }
  function encodeConfig(config) {
    return toBase64Url(JSON.stringify(config));
  }
  function decodeConfig(value) {
    return JSON.parse(fromBase64Url(value));
  }
  function createSetupQr(config, origin) {
    const url = `${origin.replace(/\/$/, "")}/#setup=${encodeConfig(config)}`;
    const qr = qrcode_default(0, "M");
    qr.addData(url);
    qr.make();
    return {
      url,
      svg: qr.createSvgTag({ cellSize: 4, margin: 4, scalable: true })
    };
  }
  return __toCommonJS(main_exports);
})();
