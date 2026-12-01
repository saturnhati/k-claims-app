import qrcode from "qrcode-generator";
import type { AppConfig } from "../config.js";

function toBase64Url(value: string): string {
  const bytes = new TextEncoder().encode(value);
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function fromBase64Url(value: string): string {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64 + "===".slice((base64.length + 3) % 4);
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export function encodeConfig(config: AppConfig): string {
  return toBase64Url(JSON.stringify(config));
}

export function decodeConfig(value: string): AppConfig {
  return JSON.parse(fromBase64Url(value));
}

export function createSetupQr(config: AppConfig, origin: string) {
  const url = `${origin.replace(/\/$/, "")}/#setup=${encodeConfig(config)}`;
  const qr = qrcode(0, "M");
  qr.addData(url);
  qr.make();
  return {
    url,
    svg: qr.createSvgTag({ cellSize: 4, margin: 4, scalable: true }),
  };
}
