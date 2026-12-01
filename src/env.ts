import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import type { AppConfig } from "./config.js";

function loadDotEnv(): void {
  try {
    const explicit = Boolean(process.env.ENV_FILE);
    const envFile = process.env.ENV_FILE || ".env";
    const content = fs.readFileSync(path.join(process.cwd(), envFile), "utf8");
    for (const line of content.split("\n")) {
      const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
      if (!match) continue;
      const key = match[1];
      let value = match[2];
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1);
      }
      if (explicit || !process.env[key]) process.env[key] = value;
    }
  } catch {
    // .env non presente
  }
}

loadDotEnv();

function readFromShell(name: string): string | null {
  const home = os.homedir();
  const files = [".zshenv", ".zshrc", ".zprofile", ".bash_profile", ".bashrc", ".profile"];
  const re = new RegExp(
    `^\\s*(?:export\\s+)?${name}\\s*=\\s*["']?([^"'\\n]+)["']?\\s*$`,
    "m",
  );
  for (const file of files) {
    try {
      const content = fs.readFileSync(path.join(home, file), "utf8");
      const match = content.match(re);
      if (match) return match[1].trim();
    } catch {
      // file non esistente, continua
    }
  }
  return null;
}

export function env(name: string): string | null {
  const value = process.env[name];
  if (value && value.trim()) return value.trim();
  return readFromShell(name);
}

export function requiredEnv(name: string): string {
  const value = env(name);
  if (!value) {
    throw new Error(
      `${name} non trovato. Impostalo nell'ambiente o in ~/.zshenv.`,
    );
  }
  return value;
}

export const isProduction = process.env.NODE_ENV === "production";

export function loadServerConfig(): AppConfig {
  return {
    token: requiredEnv("NOTION_TOKEN"),
    claimsDbId: requiredEnv("NOTION_DB_ID"),
    groupsDbId: requiredEnv("NOTION_GROUPS_DB_ID"),
    releasesDbId: requiredEnv("NOTION_RELEASES_DB_ID"),
    gomsDbId: requiredEnv("NOTION_GOMS_DB_ID"),
    albumsDbId: requiredEnv("NOTION_ALBUMS_DB_ID"),
    photocardsDbId: requiredEnv("NOTION_PHOTOCARDS_DB_ID"),
    parentPageId: env("NOTION_PARENT_PAGE_ID") || undefined,
  };
}
