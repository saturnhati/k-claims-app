import { Router } from "express";
import { createGom, deleteGom, listGoms, updateGom } from "../catalogs.js";

const router = Router();

router.get("/", async (_req, res) => {
  res.json({ goms: await listGoms() });
});

router.post("/", async (req, res) => {
  if (!String(req.body?.handle ?? "").trim()) {
    res.status(400).json({ error: "Nick mancante" });
    return;
  }
  res.status(201).json({ gom: await createGom(req.body) });
});

router.patch("/:id", async (req, res) => {
  const gom = await updateGom(req.params.id, req.body);
  if (!gom) {
    res.status(404).json({ error: "GOM non trovata" });
    return;
  }
  res.json({ gom });
});

router.delete("/:id", async (req, res) => {
  if (!(await deleteGom(req.params.id))) {
    res.status(404).json({ error: "GOM non trovata" });
    return;
  }
  res.json({ ok: true });
});

export default router;
