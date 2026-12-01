import type { Request, Response } from "express";
import path from "node:path";
import { createFileUpload, sendFileUpload } from "../notion.js";
import { sniffImageMime } from "../image-type.js";

export async function uploadImage(req: Request, res: Response) {
  const buffered = req.body;
  if (!Buffer.isBuffer(buffered) || buffered.length === 0) {
    res.status(400).json({ error: "File mancante" });
    return;
  }

  const rawName = String(req.query.name || "image");
  const filename =
    path.basename(rawName).replace(/["\r\n]/g, "").slice(0, 120) || "image";

  const contentType = sniffImageMime(buffered);
  if (!contentType) {
    res.status(400).json({ error: "Formato immagine non supportato" });
    return;
  }

  const upload = await createFileUpload(filename, contentType);
  const sent = await sendFileUpload(upload.id, buffered, filename, contentType);
  if (sent.status !== "uploaded") {
    res.status(502).json({ error: "Upload su Notion non completato" });
    return;
  }

  res.json({ url: `notion-upload:${upload.id}` });
}
