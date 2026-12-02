// Rebuilds FireRed map squares from the tile image, the square definitions and the palettes.
import { TILESETS } from './content/tilesets.js';

const SIZE = 16;
const SPLIT = 640; // tiles and squares from here on belong to the area's own set
const sets = {};

function loadImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`map tiles ${url} are missing`));
    img.src = url;
  });
}

async function loadSet(name) {
  const base = `/tiles/${name}`;
  const [img, bytes, ...palettes] = await Promise.all([
    loadImage(`${base}/tiles.png`),
    fetch(`${base}/metatiles.bin`).then((r) => r.arrayBuffer()),
    ...Array.from({ length: 16 }, (_, i) => fetch(`${base}/palettes/${String(i).padStart(2, '0')}.pal`).then((r) => r.text())),
  ]);
  const canvas = document.createElement('canvas');
  canvas.width = img.width;
  canvas.height = img.height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, 0, 0);
  const grey = ctx.getImageData(0, 0, img.width, img.height).data;
  // The image is stored in 16 shades of grey, white standing for colour 0.
  const index = new Uint8Array(img.width * img.height);
  for (let i = 0; i < index.length; i++) index[i] = 15 - Math.round(grey[i * 4] / 17);
  return {
    index,
    width: img.width,
    height: img.height,
    squares: new DataView(bytes),
    palettes: palettes.map((text) => text.split(/\r?\n/).slice(3, 19).map((line) => line.trim().split(/\s+/).map(Number))),
  };
}

export async function loadTiles() {
  await Promise.all(Object.keys(TILESETS).map(async (name) => { sets[name] = await loadSet(name); }));
}

const cache = new Map();

// One map square as a 16x16 canvas. `set` is only needed for numbers from 640 up.
export function square(number, set = 'general') {
  const key = number < SPLIT ? `general:${number}` : `${set}:${number}`;
  if (cache.has(key)) return cache.get(key);
  const general = sets.general;
  const own = number < SPLIT ? general : sets[set];
  const offset = (number < SPLIT ? number : number - SPLIT) * 16;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext('2d');
  const pixels = ctx.createImageData(SIZE, SIZE);

  for (let part = 0; part < 8; part++) {
    const entry = own.squares.getUint16(offset + part * 2, true);
    let tile = entry & 0x3ff;
    const flipX = entry & 0x400;
    const flipY = entry & 0x800;
    const palette = entry >> 12;
    const source = tile < SPLIT ? general : sets[set] ?? general;
    if (tile >= SPLIT) tile -= SPLIT;
    const columns = source.width / 8;
    const tx = (tile % columns) * 8;
    const ty = Math.floor(tile / columns) * 8;
    if (ty + 8 > source.height) continue;
    const colors = (palette < 7 ? general : own).palettes[palette];
    const top = part >= 4; // the upper layer is see-through where the colour is 0
    const left = (part % 2) * 8;
    const upper = (Math.floor(part / 2) % 2) * 8;
    for (let y = 0; y < 8; y++) {
      for (let x = 0; x < 8; x++) {
        const value = source.index[(ty + (flipY ? 7 - y : y)) * source.width + tx + (flipX ? 7 - x : x)];
        if (top && value === 0) continue;
        const color = colors[value] ?? [0, 0, 0];
        const i = ((upper + y) * SIZE + left + x) * 4;
        pixels.data[i] = color[0];
        pixels.data[i + 1] = color[1];
        pixels.data[i + 2] = color[2];
        pixels.data[i + 3] = 255;
      }
    }
  }
  ctx.putImageData(pixels, 0, 0);
  cache.set(key, canvas);
  return canvas;
}

// Several squares joined into one picture, such as a tree.
export function stamp(rows, set) {
  const canvas = document.createElement('canvas');
  canvas.width = rows[0].length * SIZE;
  canvas.height = rows.length * SIZE;
  const ctx = canvas.getContext('2d');
  rows.forEach((row, y) => row.forEach((number, x) => ctx.drawImage(square(number, set), x * SIZE, y * SIZE)));
  return canvas;
}

// Removes the ground around an object so it can stand up: pixels matching the ground
// squares are cleared, working inwards from the edges.
export function cutOut(canvas, ground, set) {
  const colors = new Set();
  for (const number of ground) {
    const { data } = square(number, set).getContext('2d').getImageData(0, 0, SIZE, SIZE);
    for (let i = 0; i < data.length; i += 4) colors.add((data[i] << 16) | (data[i + 1] << 8) | data[i + 2]);
  }
  const copy = document.createElement('canvas');
  copy.width = canvas.width;
  copy.height = canvas.height;
  const ctx = copy.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(canvas, 0, 0);
  const image = ctx.getImageData(0, 0, copy.width, copy.height);
  const { width, height } = copy;
  const seen = new Uint8Array(width * height);
  const queue = [];
  const visit = (x, y) => {
    if (x < 0 || y < 0 || x >= width || y >= height || seen[y * width + x]) return;
    seen[y * width + x] = 1;
    const i = (y * width + x) * 4;
    if (!colors.has((image.data[i] << 16) | (image.data[i + 1] << 8) | image.data[i + 2])) return;
    image.data[i + 3] = 0;
    queue.push([x, y]);
  };
  for (let x = 0; x < width; x++) { visit(x, 0); visit(x, height - 1); }
  for (let y = 0; y < height; y++) { visit(0, y); visit(width - 1, y); }
  while (queue.length) {
    const [x, y] = queue.pop();
    visit(x + 1, y); visit(x - 1, y); visit(x, y + 1); visit(x, y - 1);
  }
  ctx.putImageData(image, 0, 0);
  return copy;
}
