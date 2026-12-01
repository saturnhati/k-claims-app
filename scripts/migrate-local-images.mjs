import fs from "node:fs";
import path from "node:path";
import { env } from "../dist/env.js";
import {
  createFileUpload,
  queryDatabaseAll,
  sendFileUpload,
  updatePage,
} from "../dist/notion.js";

const APPLY = process.argv.includes("--yes");
const UPLOADS_DIR = path.join(process.cwd(), "public", "uploads");

const MIME_BY_EXT = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
};

function localPathFromUrl(url) {
  const match = String(url || "").match(/\/uploads\/([^/?#]+)/);
  if (!match) return null;
  return path.join(UPLOADS_DIR, decodeURIComponent(match[1]));
}

function titleOf(page) {
  return (page.properties?.Item?.title || [])
    .map((t) => t.plain_text)
    .join("");
}

const dbId = env("NOTION_DB_ID");
if (!dbId) {
  console.error("NOTION_DB_ID mancante");
  process.exit(1);
}

const pages = await queryDatabaseAll(dbId);
let found = 0;
let migrated = 0;
const skipped = [];

for (const page of pages) {
  const files = page.properties?.IMG?.files || [];
  const localFiles = files.filter((f) => {
    const url = f.type === "external" ? f.external?.url : null;
    return Boolean(localPathFromUrl(url));
  });
  if (!localFiles.length) continue;

  found++;
  const title = titleOf(page) || page.id;

  if (localFiles.length !== files.length) {
    skipped.push([title, "contiene immagini non locali, salto per non perderle"]);
    continue;
  }

  const uploaded = [];
  let failed = false;
  for (const file of files) {
    const url = file.external?.url;
    const localPath = localPathFromUrl(url);
    if (!localPath || !fs.existsSync(localPath)) {
      skipped.push([title, `file locale mancante: ${localPath}`]);
      failed = true;
      break;
    }
    const filename = path.basename(localPath);
    const contentType = MIME_BY_EXT[path.extname(filename).toLowerCase()];
    if (!contentType) {
      skipped.push([title, `tipo non supportato: ${filename}`]);
      failed = true;
      break;
    }
    if (!APPLY) {
      uploaded.push({ filename, contentType });
      continue;
    }
    const upload = await createFileUpload(filename, contentType);
    await sendFileUpload(
      upload.id,
      fs.readFileSync(localPath),
      filename,
      contentType,
    );
    uploaded.push({
      type: "file_upload",
      file_upload: { id: upload.id },
      name: filename,
    });
    console.log(`  upload ${filename} -> ${upload.id}`);
  }

  if (failed) continue;

  if (APPLY) {
    await updatePage(page.id, { IMG: { files: uploaded } });
    migrated++;
    console.log(`✓ ${title}`);
  } else {
    console.log(`(dry) ${title}: ${uploaded.map((u) => u.filename).join(", ")}`);
  }
}

console.log(
  `\n${APPLY ? "Migrate" : "Da migrare"}: ${APPLY ? migrated : found} pagine.`,
);
if (skipped.length) {
  console.log("Saltate:");
  for (const [title, reason] of skipped) console.log(`- ${title}: ${reason}`);
}
if (!APPLY && found) console.log("\nRilancia con --yes per applicare.");
