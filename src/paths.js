// The path of a field, painted as one shape from the colours of the map's path squares.
// Choosing a square for each place leaves edges missing where a path is one square wide or
// turns inwards, so the shape is rounded and its rim drawn pixel by pixel instead.
import { square } from './tiles.js';

const SIZE = 16;
const RIM = 6; // how many pixels in from the edge the border colours reach

const pixels = (picture) => picture.getContext('2d').getImageData(0, 0, SIZE, SIZE).data;

// cells: the map squares of the path as "column,row"; block: the theme's 3x3 path squares.
export function paintPath(ctx, cells, block, set, ground) {
  if (!cells.size) return;
  const { width, height } = ctx.canvas;
  const columns = width / SIZE;
  const rows = height / SIZE;
  const covered = (c, r) => cells.has(`${Math.max(0, Math.min(columns - 1, c))},${Math.max(0, Math.min(rows - 1, r))}`);

  // which pixels are path: the squares, blurred and cut at half, which rounds every corner
  const hard = new Float32Array(width * height);
  for (const key of cells) {
    const [c, r] = key.split(',').map(Number);
    for (let y = r * SIZE; y < (r + 1) * SIZE; y++) hard.fill(1, y * width + c * SIZE, y * width + (c + 1) * SIZE);
  }
  const blur = (from, step, count, lines, lineStep, reach = 4) => {
    const to = new Float32Array(from.length);
    for (let l = 0; l < lines; l++) {
      for (let i = 0; i < count; i++) {
        let sum = 0;
        for (let k = -reach; k <= reach; k++) sum += from[l * lineStep + Math.max(0, Math.min(count - 1, i + k)) * step];
        to[l * lineStep + i * step] = sum / (reach * 2 + 1);
      }
    }
    return to;
  };
  const soft = blur(blur(hard, 1, width, height, width), width, height, width, 1);

  // how far each path pixel is from the edge, up to RIM
  const depth = new Uint8Array(width * height);
  for (let i = 0; i < depth.length; i++) depth[i] = soft[i] >= 0.5 ? RIM : 0;
  const near = (i, x, y) => {
    if (x > 0) depth[i] = Math.min(depth[i], depth[i - 1] + 1);
    if (y > 0) depth[i] = Math.min(depth[i], depth[i - width] + 1);
  };
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) near(y * width + x, x, y);
  for (let y = height - 1; y >= 0; y--) {
    for (let x = width - 1; x >= 0; x--) {
      const i = y * width + x;
      if (x < width - 1) depth[i] = Math.min(depth[i], depth[i + 1] + 1);
      if (y < height - 1) depth[i] = Math.min(depth[i], depth[i + width] + 1);
    }
  }

  // the rim's colours are read from the top edge square, going in from the grass
  const middle = pixels(square(block[1][1], set));
  const edge = pixels(square(block[0][1], set));
  const plain = pixels(square(ground, set));
  const grassColours = new Set();
  for (let i = 0; i < plain.length; i += 4) grassColours.add((plain[i] << 16) | (plain[i + 1] << 8) | plain[i + 2]);
  const at = (y, x) => (y * SIZE + x) * 4;
  let first = 0;
  const grassy = (y) => {
    let count = 0;
    for (let x = 0; x < SIZE; x++) {
      const i = at(y, x);
      if (grassColours.has((edge[i] << 16) | (edge[i + 1] << 8) | edge[i + 2])) count++;
    }
    return count > SIZE / 2;
  };
  while (first < SIZE - RIM && grassy(first)) first++;

  const image = ctx.getImageData(0, 0, width, height);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = y * width + x;
      if (!depth[i] || !(covered(Math.floor(x / SIZE), Math.floor(y / SIZE)) || soft[i] >= 0.5)) continue;
      const rim = depth[i] < RIM;
      const source = rim ? edge : middle;
      const from = rim ? at(first + depth[i] - 1, x % SIZE) : at(y % SIZE, x % SIZE);
      image.data.set(source.subarray(from, from + 4), i * 4);
    }
  }
  ctx.putImageData(image, 0, 0);
}
