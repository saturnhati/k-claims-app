const SUPPORTED_IMAGE_MIMES = new Set([
  "image/png",
  "image/jpeg",
  "image/gif",
  "image/webp",
  "image/heic",
  "image/avif",
]);

function ascii(bytes: Uint8Array, start: number, end: number): string {
  let out = "";
  for (let i = start; i < end && i < bytes.length; i += 1) {
    out += String.fromCharCode(bytes[i]);
  }
  return out;
}

function isoBrands(bytes: Uint8Array): string[] {
  const brands: string[] = [];
  const end = Math.min(bytes.length, 64);
  for (let offset = 8; offset + 4 <= end; offset += 4) {
    brands.push(ascii(bytes, offset, offset + 4));
  }
  return brands;
}

/**
 * Riconosce il tipo reale di un'immagine dai magic bytes.
 * Restituisce null se il contenuto non è un formato raster supportato.
 */
export function sniffImageMime(bytes: Uint8Array): string | null {
  if (!(bytes instanceof Uint8Array) || bytes.length < 12) return null;

  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return "image/png";
  }

  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "image/jpeg";
  }

  const header = ascii(bytes, 0, 6);
  if (header === "GIF87a" || header === "GIF89a") {
    return "image/gif";
  }

  if (ascii(bytes, 0, 4) === "RIFF" && ascii(bytes, 8, 12) === "WEBP") {
    return "image/webp";
  }

  if (ascii(bytes, 4, 8) === "ftyp") {
    const brands = isoBrands(bytes);
    if (brands.some((brand) => brand === "avif" || brand === "avis")) {
      return "image/avif";
    }
    if (
      brands.some((brand) =>
        ["heic", "heix", "hevc", "hevx", "heim", "heis", "hevm", "hevs"].includes(brand),
      )
    ) {
      return "image/heic";
    }
    if (brands.some((brand) => brand === "mif1" || brand === "msf1")) {
      return "image/heic";
    }
  }

  return null;
}

export function isSupportedImageMime(mime: string): boolean {
  return SUPPORTED_IMAGE_MIMES.has(mime);
}
