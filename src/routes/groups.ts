import { Router } from "express";
import {
  createGroup,
  deleteGroup,
  listGroups,
  seedGroups,
  updateGroup,
} from "../catalogs.js";

const router = Router();

router.get("/", async (_req, res) => {
  res.json({ groups: await listGroups() });
});

router.post("/", async (req, res) => {
  if (!String(req.body?.name ?? "").trim()) {
    res.status(400).json({ error: "Nome gruppo mancante" });
    return;
  }
  res.status(201).json({ group: await createGroup(req.body) });
});

router.post("/seed", async (req, res) => {
  res.status(201).json({ created: await seedGroups(req.body?.groups) });
});

router.patch("/:id", async (req, res) => {
  const group = await updateGroup(req.params.id, req.body);
  if (!group) {
    res.status(404).json({ error: "Gruppo non trovato" });
    return;
  }
  res.json({ group });
});

router.delete("/:id", async (req, res) => {
  if (!(await deleteGroup(req.params.id))) {
    res.status(404).json({ error: "Gruppo non trovato" });
    return;
  }
  res.json({ ok: true });
});

export default router;
