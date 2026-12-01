import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { env, isProduction, loadServerConfig } from "./env.js";
import { setConfig } from "./config.js";
import { getDatabase } from "./notion.js";
import { DBS, buildMeta } from "./normalize.js";
import { requireAuth } from "./session.js";
import authRouter from "./routes/auth.js";
import claimsRouter from "./routes/claims.js";
import groupsRouter from "./routes/groups.js";
import gomsRouter from "./routes/goms.js";
import releasesRouter from "./routes/releases.js";
import catalogsRouter from "./routes/catalogs.js";
import albumsRouter from "./routes/albums.js";
import photocardsRouter from "./routes/photocards.js";
import backupRouter from "./routes/backup.js";
import { uploadImage } from "./routes/upload.js";
import appVersion from "./version.js";
import { securityHeaders } from "./security.js";
import { uploadRateLimit } from "./rate-limit.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.join(__dirname, "..", "public");

if (isProduction) {
  for (const name of ["NOTION_TOKEN", "NOTION_DB_ID", "APP_PASSWORD", "APP_SECRET"]) {
    if (!env(name)) {
      console.error(`Variabile obbligatoria mancante: ${name}`);
      process.exit(1);
    }
  }
}

setConfig(loadServerConfig());

const app = express();
app.set("trust proxy", 1);
app.use(securityHeaders);
app.use(express.json({ limit: "2mb" }));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, version: appVersion });
});

app.use("/api/auth", authRouter);

app.post(
  "/api/upload",
  requireAuth,
  uploadRateLimit,
  express.raw({ type: "*/*", limit: "20mb" }),
  uploadImage,
);

app.get("/api/meta", requireAuth, async (_req, res) => {
  const schemas: Record<string, any> = {};
  for (const [key, cfg] of Object.entries(DBS)) {
    try {
      schemas[key] = await getDatabase((cfg as any).id);
    } catch {
      schemas[key] = null;
    }
  }
  res.json({ dbs: buildMeta(schemas) });
});

app.use("/api/claims", requireAuth, claimsRouter);
app.use("/api/groups", requireAuth, groupsRouter);
app.use("/api/goms", requireAuth, gomsRouter);
app.use("/api/releases", requireAuth, releasesRouter);
app.use("/api/catalogs", requireAuth, catalogsRouter);
app.use("/api/albums", requireAuth, albumsRouter);
app.use("/api/photocards", requireAuth, photocardsRouter);
app.use("/api/backup", requireAuth, backupRouter);

app.use("/uploads", (_req, res) => {
  res.status(404).type("text/plain").send("Not found");
});

app.use(express.static(PUBLIC_DIR, { dotfiles: "deny" }));

app.use(
  (
    err: any,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction,
  ) => {
    console.error("[api]", err?.message || err);
    res.status(err?.statusCode || 500).json({
      error: err?.message || "Errore interno",
    });
  },
);

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || (isProduction ? "127.0.0.1" : "0.0.0.0");
app.listen(PORT, HOST, () => {
  console.log(`K-Claims v3 in esecuzione su http://${HOST}:${PORT}`);
});
