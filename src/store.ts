import fs from "node:fs";
import path from "node:path";
import { env } from "./env.js";

interface Store {
  profile: { name: string };
}

const DATA_DIR = process.env.DATA_DIR
  ? path.resolve(process.env.DATA_DIR)
  : path.join(process.cwd(), "data");
const FILE = path.join(DATA_DIR, "store.json");

function defaultName(): string {
  return env("OWNER_NAME") || "Satu";
}

function load(): Store {
  try {
    const data = JSON.parse(fs.readFileSync(FILE, "utf8"));
    return { profile: { name: data.profile?.name || defaultName() } };
  } catch {
    return { profile: { name: defaultName() } };
  }
}

function save(data: Store): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmp = `${FILE}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2));
  fs.renameSync(tmp, FILE);
}

export function getProfileName(): string {
  return load().profile.name || defaultName();
}

export function setProfileName(name: string): void {
  const data = load();
  data.profile.name = name;
  save(data);
}
