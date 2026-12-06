// Small animated Pokemon for the menus, from the same Idle sheets as the battle.
// Put buddy(unit) in the HTML, then call animateBuddies(root) once.
// Facing rows: 0 Down, 1 DownRight, 2 Right, 3 UpRight, 4 Up, 5 UpLeft, 6 Left, 7 DownLeft.

export const buddy = (unit, row = 0) => `<canvas class="buddy" data-dex="${unit.dex}" data-row="${row}" aria-hidden="true"></canvas>`;

let manifest = null;
const strips = new Map(); // "dex:row" -> strip, or the promise of one

function loadImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Could not load ${url}`));
    img.src = url;
  });
}

// One facing of an Idle sheet, trimmed to the pixels the Pokemon ever covers.
async function load(dex, row) {
  manifest ??= fetch('/sprites/manifest.json').then((r) => r.json());
  const info = (await manifest)[dex]?.anims.Idle;
  if (!info) return null;
  const img = await loadImage(`/sprites/${dex}/${info.file}-Anim.png`);
  const { w, h } = info;
  const frames = Math.round(img.width / w);
  const top = (row % Math.round(img.height / h)) * h;
  const canvas = document.createElement('canvas');
  canvas.width = img.width;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, 0, -top);
  const { data } = ctx.getImageData(0, 0, img.width, h);
  let left = w;
  let right = 0;
  let head = h;
  let feet = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < img.width; x++) {
      if (!data[(y * img.width + x) * 4 + 3]) continue;
      left = Math.min(left, x % w);
      right = Math.max(right, (x % w) + 1);
      head = Math.min(head, y);
      feet = Math.max(feet, y + 1);
    }
  }
  const times = info.durations.slice(0, frames).map((d) => d / 60);
  return {
    img, w, top, left, head, times,
    length: times.reduce((sum, t) => sum + t, 0),
    width: Math.max(1, right - left),
    height: Math.max(1, feet - head),
  };
}

// For pictures that draw Pokemon themselves (the title scenes): the trimmed Idle strip of one
// facing, or null while it loads (it is fetched once), and which frame shows at a time.
export function idleStrip(dex, row = 0) {
  const key = `${dex}:${row}`;
  const strip = strips.get(key);
  if (strip === undefined) strips.set(key, load(dex, row).then((s) => strips.set(key, s)).catch(() => strips.set(key, null)));
  return strip && !strip.then ? strip : null;
}

export function frameAt(strip, seconds) {
  let t = seconds % strip.length;
  let frame = 0;
  while (frame < strip.times.length - 1 && t >= strip.times[frame]) t -= strip.times[frame++];
  return frame;
}

function paint(canvas, seconds) {
  const { dex, row } = canvas.dataset;
  const key = `${dex}:${row}`;
  const strip = strips.get(key);
  if (!strip) {
    if (strip === undefined) {
      strips.set(key, load(dex, Number(row)).then((s) => strips.set(key, s)).catch(() => strips.set(key, null)));
    }
    return;
  }
  if (strip.then) return;
  if (canvas.dataset.ready !== key) {
    canvas.width = strip.width;
    canvas.height = strip.height;
    canvas.style.width = `calc(var(--px, 2px) * ${strip.width})`;
    canvas.dataset.ready = key;
    canvas.dataset.frame = '';
  }
  const frame = frameAt(strip, seconds);
  if (canvas.dataset.frame === String(frame)) return;
  canvas.dataset.frame = String(frame);
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, strip.width, strip.height);
  ctx.drawImage(strip.img, frame * strip.w + strip.left, strip.top + strip.head, strip.width, strip.height, 0, 0, strip.width, strip.height);
}

export function animateBuddies(root) {
  const still = window.matchMedia('(prefers-reduced-motion: reduce)');
  let next = 0;
  const tick = (now) => {
    requestAnimationFrame(tick);
    if (now < next) return;
    // 30 frames a second is plenty for a blinking Pokemon, and nothing at all in a battle.
    next = now + (root.hidden ? 500 : 33);
    if (root.hidden) return;
    for (const canvas of root.querySelectorAll('canvas.buddy')) paint(canvas, still.matches ? 0 : now / 1000);
  };
  requestAnimationFrame(tick);
}
