import { Router } from "express";
import { buildBackup, restoreBackup } from "../backup.js";
import { getProfileName, setProfileName } from "../store.js";

const router = Router();

router.get("/", async (_req, res) => {
  res.json(await buildBackup(getProfileName()));
});

router.post("/restore", async (req, res) => {
  const result = await restoreBackup(req.body?.backup, getProfileName());
  if (result.profileName) setProfileName(result.profileName);
  res.json({ restored: result.restored });
});

export default router;
