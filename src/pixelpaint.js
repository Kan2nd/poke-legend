// A small toolkit for painting pixel art in code, on a canvas at one art pixel per canvas pixel
// (scale it up with image-rendering: pixelated). Used by the battle skies (horizon.js) and the
// title scenes (titlescenes.js). The ideas follow pixelcore: hard colour steps and ordered dither
// instead of smooth gradients, light from one side, glows in stepped rings, motion in whole pixels.

export const seeded = (seed) => {
  let s = Math.floor(seed) % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
};

// 4x4 Bayer matrix: the threshold of a pixel, 0..1.
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;

export function rgb(hex) {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h.slice(0, 6), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
export const hex = ([r, g, b]) => `#${[r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('')}`;
export const mix = (a, b, t) => hex(rgb(a).map((v, i) => v + (rgb(b)[i] - v) * t));
export const shade = (c, k) => hex(rgb(c).map((v) => v * k));

// A vertical run of colour bands, each blended into the next with a dithered step.
export function bands(ctx, x, y, w, h, colors) {
  const n = colors.length;
  for (let row = 0; row < h; row++) {
    const t = (row / Math.max(1, h - 1)) * (n - 1);
    const i = Math.min(n - 2, Math.floor(t));
    const f = t - i;
    for (let col = 0; col < w; col++) {
      ctx.fillStyle = f > bayer(x + col, y + row) ? colors[i + 1] : colors[i];
      ctx.fillRect(x + col, y + row, 1, 1);
    }
  }
}

// The same, but fast: whole rows, with only the band edges dithered.
export function sky(ctx, w, h, colors) {
  const n = colors.length;
  const band = h / n;
  colors.forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.fillRect(0, Math.floor(i * band), w, Math.ceil(band) + 1);
  });
  for (let i = 1; i < n; i++) {
    const y0 = Math.floor(i * band);
    for (let d = -3; d <= 2; d++) {
      const y = y0 + d;
      const t = (d + 3.5) / 6; // share of the lower colour on this row
      for (let x = 0; x < w; x++) {
        ctx.fillStyle = t > bayer(x, y) ? colors[i] : colors[i - 1];
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }
}

export function disc(ctx, cx, cy, r, color) {
  ctx.fillStyle = color;
  for (let dy = -r; dy <= r; dy++) {
    const run = Math.round(Math.sqrt(Math.max(0, r * r - dy * dy)));
    ctx.fillRect(Math.round(cx - run), Math.round(cy + dy), run * 2 + 1, 1);
  }
}

// A soft light in stepped rings, added on top of what is there.
export function glow(ctx, cx, cy, r, color, strength = 0.22, steps = 4) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = steps; i >= 1; i--) {
    ctx.globalAlpha = strength / steps;
    disc(ctx, cx, cy, Math.round((r * i) / steps), color);
  }
  ctx.restore();
}

// A smooth line of heights 0..1 along x, from a few waves. Seamless over `period` if given.
export function wave(rand, { period = 0, octaves = 4, base = 0.006 } = {}) {
  const parts = Array.from({ length: octaves }, (_, i) => {
    const cycles = period ? Math.max(1, Math.round(period * base * (i + 1) * (0.7 + rand() * 0.6) / (2 * Math.PI))) : 0;
    return {
      f: period ? (cycles * 2 * Math.PI) / period : base * (i + 1) * (0.7 + rand() * 0.6),
      p: rand() * Math.PI * 2,
      a: 1 / (i + 1) ** 1.2,
    };
  });
  const total = parts.reduce((s, p) => s + p.a, 0);
  return (x) => 0.5 + 0.5 * parts.reduce((s, p) => s + Math.sin(x * p.f + p.p) * p.a, 0) / total;
}

// A range of hills or mountains: its top at base - h(x) * amp, filled down to the bottom.
// The slope facing the light (left) gets a lit rim, the other side a shade; snow caps the tops.
export function ridge(ctx, w, bottom, { base, amp, color, light, dark, rand, rough = 1, peaks = 1, snow = null, snowLine = 0.7, haze = null }) {
  const h = wave(rand, { period: w });
  const top = [];
  for (let x = 0; x < w; x++) {
    const xs = x - (x % rough);
    top.push(Math.round(base - Math.pow(h(xs), peaks) * amp));
  }
  for (let x = 0; x < w; x++) {
    const y = top[x];
    ctx.fillStyle = color;
    ctx.fillRect(x, y, 1, bottom - y);
    const slope = top[(x + 2) % w] - top[(x - 2 + w) % w];
    if (slope < -1 && light) { // rising to the right: faces the light
      ctx.fillStyle = light;
      ctx.fillRect(x, y, 1, Math.min(bottom - y, 2 + Math.floor((-slope) * 1.5)));
    } else if (slope > 1 && dark) {
      ctx.fillStyle = dark;
      ctx.fillRect(x, y + 1, 1, Math.min(bottom - y, 3 + Math.floor(slope * 2.5)));
    }
    if (snow) {
      const height = (base - y) / Math.max(1, amp);
      if (height > snowLine) {
        const depth = Math.round((height - snowLine) * amp * 0.9) + 1;
        ctx.fillStyle = snow;
        ctx.fillRect(x, y, 1, depth);
        if (slope > 1) { ctx.fillStyle = shade(snow, 0.82); ctx.fillRect(x, y + 1, 1, Math.max(0, depth - 1)); }
      }
    }
  }
  if (haze) { // the foot of a far range fades into the air
    for (let y = 0; y < 6; y++) {
      for (let x = 0; x < w; x++) {
        if ((y + 1) / 7 > bayer(x, y)) continue;
        if (bottom - 1 - y < top[x]) continue;
        ctx.fillStyle = haze;
        ctx.fillRect(x, bottom - 1 - y, 1, 1);
      }
    }
  }
  return top;
}

// A line of trees along a ground line: pointed firs or round crowns, lit from the left.
export function treeline(ctx, w, ground, { color, light, rand, kind = 'fir', size = 8, gap = 4, jitter = 3 }) {
  for (let x = -size; x < w + size; x += gap + Math.floor(rand() * jitter)) {
    const h = Math.round(size * (0.7 + rand() * 0.6));
    if (kind === 'fir') {
      for (let i = 0; i < h; i++) {
        const half = Math.floor((i * 0.45) + (i % 3 === 2 ? 1 : 0));
        ctx.fillStyle = color;
        ctx.fillRect(x - half, ground - h + i, half * 2 + 1, 1);
        if (light && half > 0) { ctx.fillStyle = light; ctx.fillRect(x - half, ground - h + i, 1, 1); }
      }
    } else {
      const r = Math.max(2, Math.round(h / 2));
      disc(ctx, x, ground - r, r, color);
      if (light) { ctx.fillStyle = light; ctx.fillRect(x - r + 1, ground - r * 2 + 1, r, 1); ctx.fillRect(x - r, ground - r * 2 + 2, 1, r); }
    }
  }
  ctx.fillStyle = color;
  ctx.fillRect(0, ground, w, 2);
}

// A cumulus: a few round lumps, lit on top, shaded underneath, with a flat base.
export function cloud(ctx, x, y, w, h, [lit, body, under], rand) {
  const lumps = 3 + Math.floor(rand() * 3);
  const parts = [];
  for (let i = 0; i < lumps; i++) {
    const t = (i + 0.5) / lumps;
    const r = Math.round(h * (0.45 + 0.55 * Math.sin(Math.PI * t)) * (0.7 + rand() * 0.4));
    parts.push([Math.round(x + t * w), Math.round(y + h - r), r]);
  }
  for (const [cx, cy, r] of parts) disc(ctx, cx, cy + 1, r, under);
  for (const [cx, cy, r] of parts) disc(ctx, cx, cy, r, body);
  for (const [cx, cy, r] of parts) disc(ctx, cx - Math.ceil(r * 0.25), cy - Math.ceil(r * 0.3), Math.max(1, Math.round(r * 0.55)), lit);
  ctx.fillStyle = under;
  ctx.fillRect(Math.round(x), Math.round(y + h), Math.round(w), 2);
  ctx.fillStyle = body;
  ctx.fillRect(Math.round(x) + 1, Math.round(y + h) - 1, Math.round(w) - 2, 1);
}

// A long thin cloud, for evening skies.
export function streak(ctx, x, y, w, color, under) {
  ctx.fillStyle = under;
  ctx.fillRect(Math.round(x + 3), Math.round(y + 1), Math.round(w - 4), 1);
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), 1);
  ctx.fillRect(Math.round(x + w * 0.2), Math.round(y - 1), Math.round(w * 0.45), 1);
}

// Rain as short slanted dashes, moved in whole pixels by `t` (seconds).
export function rain(ctx, w, h, t, rand, { count = 120, color = '#8fb4e8', speed = 160, slant = 0.35, length = 4 }) {
  ctx.fillStyle = color;
  for (let i = 0; i < count; i++) {
    const x0 = rand() * w;
    const y0 = rand() * h;
    const v = speed * (0.8 + rand() * 0.4);
    const y = Math.floor((y0 + t * v) % (h + length)) - length;
    const x = Math.floor((x0 - t * v * slant) % w + w) % w;
    for (let k = 0; k < length; k++) ctx.fillRect(x + Math.round(k * -slant), y + k, 1, 1);
  }
}

// A picture to draw into once and keep.
export function layer(w, h, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, w);
  canvas.height = Math.max(1, h);
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  draw?.(ctx, canvas.width, canvas.height);
  return canvas;
}
