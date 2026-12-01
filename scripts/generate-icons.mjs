import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

const OUT_DIR = path.join(process.cwd(), "public", "icons");
const GREEN = [177, 255, 8, 255];
const WHITE = [255, 255, 255, 255];
const TRANSPARENT = [0, 0, 0, 0];

// Bounding box / centro del cuore implicito (x²+y²-1)³ - x²y³ = 0
const HEART_HALF_WIDTH = 1.139;
const HEART_CENTER_Y = 0.118;

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buffer) {
  let c = 0xffffffff;
  for (const byte of buffer) c = CRC_TABLE[(c ^ byte) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const typeBuf = Buffer.from(type, "ascii");
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crc]);
}

function encodePng(width, height, rgba) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (stride + 1)] = 0;
    rgba.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  }

  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", zlib.deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

function insideHeart(x, y) {
  const a = x * x + y * y - 1;
  return a * a * a - x * x * y * y * y <= 0;
}

function makeIcon(size, { background, foreground, coverage }) {
  const SS = 4;
  const rgba = Buffer.alloc(size * size * 4);
  const scale = (coverage * size) / (2 * HEART_HALF_WIDTH);
  const transparent = background[3] === 0;

  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      let hits = 0;
      for (let sy = 0; sy < SS; sy++) {
        for (let sx = 0; sx < SS; sx++) {
          const x = (px + (sx + 0.5) / SS - size / 2) / scale;
          const y =
            (size / 2 - (py + (sy + 0.5) / SS)) / scale + HEART_CENTER_Y;
          if (insideHeart(x, y)) hits++;
        }
      }
      const t = hits / (SS * SS);
      const i = (py * size + px) * 4;
      if (transparent) {
        rgba[i] = foreground[0];
        rgba[i + 1] = foreground[1];
        rgba[i + 2] = foreground[2];
        rgba[i + 3] = Math.round(foreground[3] * t);
      } else {
        for (let c = 0; c < 4; c++) {
          rgba[i + c] = Math.round(
            background[c] * (1 - t) + foreground[c] * t,
          );
        }
      }
    }
  }
  return encodePng(size, size, rgba);
}

fs.mkdirSync(OUT_DIR, { recursive: true });

const outputs = [
  ["favicon-16.png", 16, { background: TRANSPARENT, foreground: GREEN, coverage: 0.86 }],
  ["favicon-32.png", 32, { background: TRANSPARENT, foreground: GREEN, coverage: 0.86 }],
  ["favicon-64.png", 64, { background: TRANSPARENT, foreground: GREEN, coverage: 0.86 }],
  ["icon-192.png", 192, { background: GREEN, foreground: WHITE, coverage: 0.62 }],
  ["icon-512.png", 512, { background: GREEN, foreground: WHITE, coverage: 0.62 }],
  ["icon-maskable-512.png", 512, { background: GREEN, foreground: WHITE, coverage: 0.52 }],
  ["apple-touch-icon.png", 180, { background: GREEN, foreground: WHITE, coverage: 0.62 }],
];

for (const [name, size, options] of outputs) {
  fs.writeFileSync(path.join(OUT_DIR, name), makeIcon(size, options));
  console.log("scritto", path.join("public/icons", name));
}

// Varianti colore per l'icona PWA scelta dall'utente.
const PUBLIC_DIR = path.join(process.cwd(), "public");
const ICON_COLORS = {
  green: { background: GREEN, foreground: WHITE },
  pink: { background: [244, 114, 182, 255], foreground: WHITE },
  blue: { background: [56, 189, 248, 255], foreground: WHITE },
  purple: { background: [167, 139, 250, 255], foreground: WHITE },
  graphite: { background: [32, 32, 36, 255], foreground: WHITE },
  cream: { background: [246, 236, 214, 255], foreground: [86, 62, 35, 255] },
};

function variantOutputs(color) {
  const { background, foreground } = ICON_COLORS[color];
  return [
    [`favicon-16-${color}.png`, 16, { background: TRANSPARENT, foreground: background, coverage: 0.86 }],
    [`favicon-32-${color}.png`, 32, { background: TRANSPARENT, foreground: background, coverage: 0.86 }],
    [`favicon-64-${color}.png`, 64, { background: TRANSPARENT, foreground: background, coverage: 0.86 }],
    [`icon-192-${color}.png`, 192, { background, foreground, coverage: 0.62 }],
    [`icon-512-${color}.png`, 512, { background, foreground, coverage: 0.62 }],
    [`icon-maskable-512-${color}.png`, 512, { background, foreground, coverage: 0.52 }],
    [`apple-touch-icon-${color}.png`, 180, { background, foreground, coverage: 0.62 }],
  ];
}

for (const color of Object.keys(ICON_COLORS)) {
  for (const [name, size, options] of variantOutputs(color)) {
    fs.writeFileSync(path.join(OUT_DIR, name), makeIcon(size, options));
  }
  const manifest = {
    name: "K-Claims",
    short_name: "K-Claims",
    description: "Tracker personale per claim K-pop",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#050908",
    theme_color: "#050908",
    icons: [
      { src: `/icons/icon-192-${color}.png?v=3`, sizes: "192x192", type: "image/png", purpose: "any" },
      { src: `/icons/icon-512-${color}.png?v=3`, sizes: "512x512", type: "image/png", purpose: "any" },
      { src: `/icons/icon-maskable-512-${color}.png?v=3`, sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
  fs.writeFileSync(
    path.join(PUBLIC_DIR, `manifest-${color}.webmanifest`),
    `${JSON.stringify(manifest, null, 2)}\n`,
  );
  console.log("scritte varianti", color);
}
