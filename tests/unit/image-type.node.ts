import test from "node:test";
import assert from "node:assert/strict";
import { sniffImageMime } from "../../src/image-type.js";

function padded(bytes: number[]): Uint8Array {
  const out = new Uint8Array(64);
  out.set(bytes, 0);
  return out;
}

function ascii(value: string): number[] {
  return [...value].map((char) => char.charCodeAt(0));
}

test("recognizes PNG", () => {
  const bytes = padded([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  assert.equal(sniffImageMime(bytes), "image/png");
});

test("recognizes JPEG", () => {
  const bytes = padded([0xff, 0xd8, 0xff, 0xe0]);
  assert.equal(sniffImageMime(bytes), "image/jpeg");
});

test("recognizes GIF87a and GIF89a", () => {
  assert.equal(sniffImageMime(padded(ascii("GIF87a"))), "image/gif");
  assert.equal(sniffImageMime(padded(ascii("GIF89a"))), "image/gif");
});

test("recognizes WebP", () => {
  const bytes = padded([...ascii("RIFF"), 0, 0, 0, 0, ...ascii("WEBP")]);
  assert.equal(sniffImageMime(bytes), "image/webp");
});

test("recognizes AVIF and HEIC brands", () => {
  const avif = padded([0, 0, 0, 0, ...ascii("ftyp"), ...ascii("avif")]);
  assert.equal(sniffImageMime(avif), "image/avif");

  const heic = padded([0, 0, 0, 0, ...ascii("ftyp"), ...ascii("heic")]);
  assert.equal(sniffImageMime(heic), "image/heic");
});

test("rejects non-images and unsupported formats", () => {
  assert.equal(sniffImageMime(padded(ascii("hello world"))), null);
  assert.equal(sniffImageMime(padded(ascii("<svg xmlns"))), null);
  assert.equal(sniffImageMime(new Uint8Array()), null);
});
