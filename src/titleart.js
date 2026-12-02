// The picture behind the main menu: a Kanto sunset, painted once on a small canvas and
// scaled up so it keeps the look of pixel art. The Pokemon stand in front of it as HTML.
import { stamp, cutOut } from './tiles.js';

const W = 480;
const H = 270;
export const LEDGE = 222; // top of the ground the Pokemon stand on

let cached = null;

export function drawTitleScene() {
  if (cached) return cached;
  let seed = 41;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  const sky = ctx.createLinearGradient(0, 0, 0, LEDGE);
  [[0, '#a8401c'], [0.28, '#dd6a1c'], [0.58, '#f8a024'], [0.82, '#ffd04a'], [1, '#ffe98a']].forEach(([at, color]) => sky.addColorStop(at, color));
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);

  const sun = ctx.createRadialGradient(240, 182, 4, 240, 182, 120);
  [[0, '#fffbe0'], [0.18, '#fff2a0'], [0.2, '#ffe06acc'], [1, '#ffd04a00']].forEach(([at, color]) => sun.addColorStop(at, color));
  ctx.fillStyle = sun;
  ctx.fillRect(100, 50, 280, 200);

  // banks of cloud: a darker underside, then the lit top
  const puff = (x, y, rx, ry, color) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  };
  for (const [cx, cy, size] of [[60, 52, 1.3], [180, 26, 1], [330, 44, 1.5], [448, 92, 1], [28, 120, 0.8], [276, 108, 0.7], [140, 96, 0.5]]) {
    const parts = Array.from({ length: 9 }, () => [cx + (random() - 0.5) * 70 * size, cy + (random() - 0.5) * 12 * size, (9 + random() * 15) * size]);
    for (const [x, y, r] of parts) puff(x, y + 4, r, r * 0.52, '#e07a2a');
    for (const [x, y, r] of parts) puff(x, y, r, r * 0.52, '#ffb53e');
    for (const [x, y, r] of parts) puff(x - r * 0.15, y - r * 0.18, r * 0.62, r * 0.26, '#ffdc78');
  }

  // two ranges of mountains
  const range = (base, height, step, color, lit) => {
    const points = [[0, base]];
    for (let x = 0; x <= W + step; x += step) {
      points.push([x + random() * step * 0.4, base - height * (0.3 + random() * 0.7) * (Math.abs(x - 240) < 70 ? 0.35 : 1)]);
      points.push([x + step * 0.5, base - height * random() * 0.3]);
    }
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (const [x, y] of points) ctx.lineTo(x, y);
    ctx.lineTo(W, H);
    ctx.fill();
    ctx.strokeStyle = lit;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    points.forEach(([x, y], i) => ctx[i ? 'lineTo' : 'moveTo'](x, y));
    ctx.stroke();
  };
  range(196, 80, 66, '#d9702c', '#ffb44a');
  range(218, 62, 48, '#a8461f', '#e8832c');

  // forests from the game's own trees, tinted by the evening light
  const tree = cutOut(stamp([[14, 15], [30, 31], [38, 39]]), [1]);
  const tinted = (color, alpha) => {
    const copy = document.createElement('canvas');
    copy.width = tree.width;
    copy.height = tree.height;
    const c = copy.getContext('2d');
    c.drawImage(tree, 0, 0);
    c.globalCompositeOperation = 'source-atop';
    c.globalAlpha = alpha;
    c.fillStyle = color;
    c.fillRect(0, 0, copy.width, copy.height);
    return copy;
  };
  const far = tinted('#93361a', 0.88);
  const near = tinted('#5a2012', 0.8);
  for (let x = -10; x < W; x += 17) {
    const middle = Math.abs(x + 16 - 240) < 90;
    ctx.drawImage(far, x + random() * 6, LEDGE - (middle ? 26 : 44) - random() * 8);
  }
  for (const [from, to] of [[-12, 120], [348, W]]) {
    for (let x = from; x < to; x += 20) ctx.drawImage(near, x + random() * 8, LEDGE - 40 + random() * 10);
  }

  // the ledge the party stands on
  ctx.fillStyle = '#5c2410';
  ctx.beginPath();
  ctx.moveTo(0, LEDGE + 12);
  ctx.quadraticCurveTo(110, LEDGE - 2, 240, LEDGE - 4);
  ctx.quadraticCurveTo(370, LEDGE - 2, W, LEDGE + 14);
  ctx.lineTo(W, H);
  ctx.lineTo(0, H);
  ctx.fill();
  ctx.strokeStyle = '#ffab36';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, LEDGE + 12);
  ctx.quadraticCurveTo(110, LEDGE - 2, 240, LEDGE - 4);
  ctx.quadraticCurveTo(370, LEDGE - 2, W, LEDGE + 14);
  ctx.stroke();
  for (let i = 0; i < 260; i++) {
    const x = random() * W;
    const y = LEDGE + 4 + random() * (H - LEDGE);
    ctx.fillStyle = random() < 0.3 ? '#a8501c' : '#3d160a';
    ctx.fillRect(Math.round(x), Math.round(y), 1 + Math.round(random() * 2), 2);
  }
  // tufts of grass along the edge
  for (let x = 4; x < W; x += 9 + random() * 14) {
    const y = LEDGE + Math.abs(x - 240) * 0.05 - 1;
    ctx.fillStyle = '#7a3212';
    for (let b = -2; b <= 2; b++) ctx.fillRect(Math.round(x + b * 2), Math.round(y - 4 + Math.abs(b)), 1, 6);
  }

  cached = canvas.toDataURL();
  return cached;
}
