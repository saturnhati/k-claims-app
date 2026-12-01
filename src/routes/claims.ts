import { Router } from "express";
import {
  archivePage,
  createPage,
  getPage,
  queryDatabaseAll,
  updatePage,
} from "../notion.js";
import { DBS, claimToProperties, normalizeRow } from "../normalize.js";
import { csvToClaims } from "../claims-csv.js";

const router = Router();
const DB_KEY = "unified";

function deletedAtOf(page: any): string | null {
  return page.properties?.["Deleted at"]?.date?.start ?? null;
}

// GET /api/claims?includeTrash=1
router.get("/", async (req, res) => {
  const rows = await queryDatabaseAll(DBS[DB_KEY].id);
  const claims = rows
    .filter((row) => !deletedAtOf(row))
    .map((row) => normalizeRow(DB_KEY, row))
    .sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));

  if (req.query.includeTrash === "1") {
    const trash = rows
      .filter((row) => Boolean(deletedAtOf(row)))
      .map((row) => normalizeRow(DB_KEY, row))
      .sort((a, b) => String(b.deletedAt).localeCompare(String(a.deletedAt)));
    res.json({ claims, trash });
    return;
  }
  res.json({ claims });
});

// GET /api/claims/trash
router.get("/trash", async (_req, res) => {
  const rows = await queryDatabaseAll(DBS[DB_KEY].id);
  const claims = rows
    .filter((row) => Boolean(deletedAtOf(row)))
    .map((row) => normalizeRow(DB_KEY, row))
    .sort((a, b) => String(b.deletedAt).localeCompare(String(a.deletedAt)));
  res.json({ claims });
});

// POST /api/claims
router.post("/", async (req, res) => {
  const body = req.body ?? {};
  if (!String(body.name ?? "").trim()) {
    res.status(400).json({ error: "Nome mancante" });
    return;
  }
  const page = await createPage(DBS[DB_KEY].id, claimToProperties(DB_KEY, body));
  res.status(201).json({ claim: normalizeRow(DB_KEY, page) });
});

// POST /api/claims/import
router.post("/import", async (req, res) => {
  const csv = req.body?.csv;
  if (typeof csv !== "string" || !csv.trim()) {
    res.status(400).json({ error: "CSV mancante" });
    return;
  }
  const claims = csvToClaims(csv);
  if (!claims.length) {
    res.status(400).json({ error: "CSV vuoto o senza dati" });
    return;
  }
  for (const claim of claims) {
    await createPage(DBS[DB_KEY].id, claimToProperties(DB_KEY, claim));
  }
  res.status(201).json({ imported: claims.length });
});

// PATCH /api/claims/:id
router.patch("/:id", async (req, res) => {
  const body = req.body ?? {};
  if (body.name !== undefined && !String(body.name).trim()) {
    res.status(400).json({ error: "Nome mancante" });
    return;
  }
  const existingPage = body.images !== undefined ? await getPage(req.params.id) : null;
  const properties = claimToProperties(DB_KEY, body, existingPage);
  if (!Object.keys(properties).length) {
    const page = existingPage ?? (await getPage(req.params.id));
    res.json({ claim: normalizeRow(DB_KEY, page) });
    return;
  }
  const page = await updatePage(req.params.id, properties);
  res.json({ claim: normalizeRow(DB_KEY, page) });
});

// DELETE /api/claims/:id — sposta nel cestino (Deleted at)
router.delete("/:id", async (req, res) => {
  await getPage(req.params.id);
  await updatePage(req.params.id, {
    "Deleted at": { date: { start: new Date().toISOString() } },
  });
  res.json({ ok: true });
});

// POST /api/claims/:id/restore
router.post("/:id/restore", async (req, res) => {
  const page = await updatePage(req.params.id, {
    "Deleted at": { date: null },
  });
  res.json({ claim: normalizeRow(DB_KEY, page) });
});

// DELETE /api/claims/:id/permanent — archivia la pagina su Notion
router.delete("/:id/permanent", async (req, res) => {
  await getPage(req.params.id);
  await archivePage(req.params.id);
  res.json({ ok: true });
});

export default router;
