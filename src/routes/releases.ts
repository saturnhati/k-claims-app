import { Router } from "express";
import {
  createReleaseRecord,
  deleteRelease,
  listReleases,
  updateRelease,
} from "../catalogs.js";

const router = Router();

router.get("/", async (_req, res) => {
  res.json({ releases: await listReleases() });
});

router.post("/", async (req, res) => {
  res.status(201).json({ release: await createReleaseRecord(req.body) });
});

router.patch("/:id", async (req, res) => {
  const release = await updateRelease(req.params.id, req.body);
  if (!release) {
    res.status(404).json({ error: "Release non trovata" });
    return;
  }
  res.json({ release });
});

router.delete("/:id", async (req, res) => {
  if (!(await deleteRelease(req.params.id))) {
    res.status(404).json({ error: "Release non trovata" });
    return;
  }
  res.json({ ok: true });
});

export default router;
