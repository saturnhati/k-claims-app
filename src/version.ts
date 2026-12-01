import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

let version = "0.0.0";
try {
  const raw = fs.readFileSync(
    path.join(__dirname, "..", "package.json"),
    "utf8",
  );
  const parsed = JSON.parse(raw);
  if (parsed?.version) version = String(parsed.version);
} catch {
  // package.json non leggibile: mantieni il fallback
}

export default version;
