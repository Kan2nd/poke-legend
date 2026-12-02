// Draws the app icons (a Poke Ball on red) as PNG files in public/icons.
// Run with: node tools/make-icons.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { deflateSync } from 'node:zlib';
import { ROOT } from './content.mjs';

const CRC = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc32 = (buffer) => {
  let c = 0xffffffff;
  for (const byte of buffer) c = CRC[(c ^ byte) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
function chunk(type, data) {
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, 'ascii');
  data.copy(out, 8);
  out.writeUInt32BE(crc32(out.subarray(4, 8 + data.length)), 8 + data.length);
  return out;
}
function png(size, pixel) {
  const raw = Buffer.alloc(size * (size * 4 + 1));
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0;
    for (let x = 0; x < size; x++) {
      const [r, g, b, a] = pixel(x + 0.5, y + 0.5);
      raw.set([r, g, b, a], y * (size * 4 + 1) + 1 + x * 4);
    }
  }
  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0);
  header.writeUInt32BE(size, 4);
  header.set([8, 6, 0, 0, 0], 8);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', header), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}

const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16), 255];
const INK = hex('#1b2340');
const RED = hex('#e3350d');
const WHITE = hex('#fffaf0');
const GOLD = hex('#ffcb05');

// A Poke Ball in the middle of a rounded red square. `pad` leaves room for masks.
function ball(size, pad) {
  const c = size / 2;
  const R = size * (0.5 - pad) * 0.78;
  const line = Math.max(2, size * 0.035);
  return (x, y) => {
    const dx = x - c;
    const dy = y - c;
    const d = Math.hypot(dx, dy);
    const corner = size * 0.22;
    const qx = Math.max(Math.abs(dx) - (size / 2 - corner), 0);
    const qy = Math.max(Math.abs(dy) - (size / 2 - corner), 0);
    const inSquare = pad > 0.05 || Math.hypot(qx, qy) <= corner;
    if (!inSquare) return [0, 0, 0, 0];
    if (d > R + line) return d < R + line * 2.2 ? GOLD : RED;
    if (d > R) return INK;
    if (d < R * 0.28) return d < R * 0.2 ? WHITE : INK;
    if (Math.abs(dy) < line * 0.9) return INK;
    if (dy < 0) return (dx + R * 0.35) ** 2 + (dy + R * 0.45) ** 2 < (R * 0.18) ** 2 ? WHITE : RED;
    return WHITE;
  };
}

const dir = join(ROOT, 'public', 'icons');
mkdirSync(dir, { recursive: true });
for (const [name, size, pad] of [['icon-180', 180, 0], ['icon-192', 192, 0], ['icon-512', 512, 0], ['maskable-512', 512, 0.1]]) {
  writeFileSync(join(dir, `${name}.png`), png(size, ball(size, pad)));
}
// The Windows icon: a .ico holding PNG pictures at several sizes, for the shortcuts that
// install/install-windows.ps1 makes.
const sizes = [256, 128, 64, 48, 32, 16];
const pictures = sizes.map((size) => png(size, ball(size, 0)));
const head = Buffer.alloc(6 + 16 * sizes.length);
head.writeUInt16LE(1, 2); // type: icon
head.writeUInt16LE(sizes.length, 4);
let offset = head.length;
sizes.forEach((size, i) => {
  const at = 6 + 16 * i;
  head[at] = size === 256 ? 0 : size;
  head[at + 1] = size === 256 ? 0 : size;
  head.writeUInt16LE(1, at + 4); // colour planes
  head.writeUInt16LE(32, at + 6); // bits per pixel
  head.writeUInt32LE(pictures[i].length, at + 8);
  head.writeUInt32LE(offset, at + 12);
  offset += pictures[i].length;
});
mkdirSync(join(ROOT, 'install'), { recursive: true });
writeFileSync(join(ROOT, 'install', 'pokemon-legend.ico'), Buffer.concat([head, ...pictures]));
console.log('icons written to public/icons and install/');
