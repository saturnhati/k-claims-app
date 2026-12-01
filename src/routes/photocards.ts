import { Router } from "express";
import {
  createPhotocard,
  deletePhotocard,
  listPhotocards,
  updatePhotocard,
} from "../collection.js";

const router = Router();

router.get("/", async (_req, res) => {
  res.json({ photocards: await listPhotocards() });
});

router.post("/", async (req, res) => {
  res.status(201).json({ photocard: await createPhotocard(req.body) });
});

router.patch("/:id", async (req, res) => {
  const photocard = await updatePhotocard(req.params.id, req.body);
  if (!photocard) {
    res.status(404).json({ error: "Photocard non trovata" });
    return;
  }
  res.json({ photocard });
});

router.delete("/:id", async (req, res) => {
  if (!(await deletePhotocard(req.params.id))) {
    res.status(404).json({ error: "Photocard non trovata" });
    return;
  }
  res.json({ ok: true });
});

export default router;
