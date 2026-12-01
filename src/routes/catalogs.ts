import { Router } from "express";
import { getCatalogs } from "../catalogs.js";

const router = Router();

router.get("/", async (_req, res) => {
  res.json(await getCatalogs());
});

export default router;
