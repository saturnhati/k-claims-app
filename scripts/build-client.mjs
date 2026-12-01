import { build } from "esbuild";

await build({
  entryPoints: ["src/client/main.ts"],
  bundle: true,
  format: "iife",
  globalName: "KCData",
  platform: "browser",
  target: "es2022",
  outfile: "public/public-data.js",
});
