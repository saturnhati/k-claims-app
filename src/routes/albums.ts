import { Router } from "express";
import {
  createAlbum,
  deleteAlbum,
  listAlbums,
  updateAlbum,
} from "../collection.js";

const router = Router();

router.get("/", async (_req, res) => {
  res.json({ albums: await listAlbums() });
});

router.post("/", async (req, res) => {
  res.status(201).json({ album: await createAlbum(req.body) });
});

router.patch("/:id", async (req, res) => {
  const album = await updateAlbum(req.params.id, req.body);
  if (!album) {
    res.status(404).json({ error: "Album non trovato" });
    return;
  }
  res.json({ album });
});

router.delete("/:id", async (req, res) => {
  if (!(await deleteAlbum(req.params.id))) {
    res.status(404).json({ error: "Album non trovato" });
    return;
  }
  res.json({ ok: true });
});

export default router;
