// The sky over an open battlefield. The field's ground stops just behind the back row of buildings
// (arena.js, `HORIZON_Z`); above that line the camera sees this canvas instead: a painted sky,
// far ranges and the landmarks of each place, with clouds, birds, smoke or snow moving in held
// steps (8 a second) on one shared clock, as pixelcore does it. Only places that are out in the
// open get one. Caves and woods are closed in; the Burned Tower is a ruin you walk inside; and
// Cinnabar is an island in a lava sea, where a horizon would look like the edge of the world. Those
// keep their walls of rock, trees or smoke.
import { seeded, sky, disc, glow, ridge, treeline, cloud, streak, layer, bayer, shade, mix } from './pixelpaint.js';

const STEPS = 8; // pictures a second

// The colour far things fade into; the field's fog uses it too, so the two meet without a seam.
export const HAZE = {
  route1: '#bcdcf2', 'cerulean-cape': '#bfe2f4', 'vermilion-harbor': '#e8dcc4', 'olivine-harbor': '#f0a070',
  'lavender-tower': '#3c2c66', 'victory-road': '#a8d0f0',
  'mt-silver': '#7a9cc8', route29: '#e8d4d0', 'lake-of-rage': '#a8b8c4',
};
export const hasHorizon = (areaId) => Boolean(areaId && PLACES[areaId]);

// ---- small drawing helpers ------------------------------------------------------

function line(ctx, x0, y0, x1, y1, color) {
  ctx.fillStyle = color;
  x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
  const dx = Math.abs(x1 - x0);
  const dy = -Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1;
  const sy = y0 < y1 ? 1 : -1;
  let err = dx + dy;
  for (let i = 0; i < 400; i++) {
    ctx.fillRect(x0, y0, 1, 1);
    if (x0 === x1 && y0 === y1) break;
    const e2 = 2 * err;
    if (e2 >= dy) { err += dy; x0 += sx; }
    if (e2 <= dx) { err += dx; y0 += sy; }
  }
}

function bird(ctx, x, y, up, color) {
  ctx.fillStyle = color;
  const wing = up ? -1 : 1;
  ctx.fillRect(x, y, 1, 1);
  ctx.fillRect(x - 1, y + (up ? -1 : 0), 1, 1);
  ctx.fillRect(x + 1, y + (up ? -1 : 0), 1, 1);
  ctx.fillRect(x - 2, y + wing, 1, 1);
  ctx.fillRect(x + 2, y + wing, 1, 1);
}

// Birds crossing the sky in a loose line, flapping every other step.
function flock(ctx, w, h, t, rand0, { count = 5, color = '#2a3a4a', speed = 6, band = [0.2, 0.5] }) {
  const rand = seeded(rand0);
  for (let i = 0; i < count; i++) {
    const x0 = rand() * w;
    const y = Math.round(h * (band[0] + rand() * (band[1] - band[0])));
    const v = speed * (0.7 + rand() * 0.6);
    const x = Math.floor(((x0 + t * v) % (w + 20)) - 10);
    const bob = Math.round(Math.sin(t * 1.3 + i) * 1.2);
    bird(ctx, x, y + bob, Math.floor(t * 4 + i) % 2 === 0, color);
  }
}

// Clouds drawn once into small pictures, then slid across in whole pixels.
function cloudDeck(rand, w, specs) {
  return specs.flatMap(({ count, y0, y1, size, colors, speed }) => Array.from({ length: count }, (_, i) => {
    const cw = Math.round(size * (0.7 + rand() * 0.7));
    const ch = Math.max(4, Math.round(cw * (0.3 + rand() * 0.12)));
    const picture = layer(cw + 4, ch + 4, (ctx) => cloud(ctx, 2, 2, cw, ch, colors, rand));
    return { picture, x0: (i / count) * (w + cw) + rand() * 30, y: Math.round(y0 + rand() * (y1 - y0)), speed: speed * (0.8 + rand() * 0.4) };
  }));
}
function drift(ctx, w, deck, t) {
  for (const c of deck) {
    const span = w + c.picture.width;
    const x = Math.floor(((c.x0 + t * c.speed) % span) - c.picture.width);
    ctx.drawImage(c.picture, x, c.y);
  }
}

// Little points of light that come and go.
function twinkle(ctx, points, t) {
  const step = Math.floor(t * STEPS);
  for (const p of points) {
    const on = ((step + p.phase) % p.every) < p.lit;
    if (!on) continue;
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x, p.y, 1, 1);
    if (p.big && ((step + p.phase) % p.every) === 0) { ctx.fillRect(p.x - 1, p.y, 3, 1); ctx.fillRect(p.x, p.y - 1, 1, 3); }
  }
}
function starfield(rand, w, h, count, colors = ['#ffffff', '#d8d0ff', '#b8b0f0']) {
  return Array.from({ length: count }, () => ({
    x: Math.floor(rand() * w), y: Math.floor(rand() * h), color: colors[Math.floor(rand() * colors.length)],
    every: 12 + Math.floor(rand() * 30), lit: 6 + Math.floor(rand() * 20), phase: Math.floor(rand() * 40), big: rand() < 0.12,
  }));
}

function sea(ctx, w, top, bottom, colors) {
  const n = colors.length;
  for (let y = top; y < bottom; y++) {
    const t = ((y - top) / Math.max(1, bottom - top)) * (n - 1);
    const i = Math.min(n - 2, Math.floor(t));
    for (let x = 0; x < w; x++) {
      ctx.fillStyle = t - i > bayer(x, y) ? colors[i + 1] : colors[i];
      ctx.fillRect(x, y, 1, 1);
    }
  }
}
// Short bright dashes on water that flash in turn.
function glints(ctx, spots, t, color = '#ffffff') {
  const step = Math.floor(t * STEPS);
  ctx.fillStyle = color;
  for (const s of spots) {
    const k = (step + s.phase) % s.every;
    if (k > 2) continue;
    const len = k === 1 ? s.len + 1 : s.len - 1;
    ctx.fillRect(s.x - Math.floor(len / 2), s.y, Math.max(1, len), 1);
  }
}
const sparkleSpots = (rand, w, top, bottom, count) => Array.from({ length: count }, () => ({
  x: Math.floor(rand() * w), y: Math.floor(top + 1 + rand() * Math.max(1, bottom - top - 2)), len: 2 + Math.floor(rand() * 3), every: 10 + Math.floor(rand() * 22), phase: Math.floor(rand() * 30),
}));

// Things that rise (smoke, embers) or fall (snow, leaves), wrapping round, in whole pixels.
function motes(ctx, w, h, t, list) {
  for (const m of list) {
    const life = (t * m.speed + m.phase) % m.span;
    const y = Math.round(m.y0 + m.dir * life);
    const x = Math.round((m.x0 + Math.sin(t * m.sway + m.phase) * m.wobble + t * m.wind) % w + w) % w;
    if (y < -2 || y > h + 2) continue;
    ctx.fillStyle = m.color;
    ctx.fillRect(x, y, m.size, m.size);
  }
}
const moteList = (rand, w, h, count, { colors, dir, speed = 6, span = h + 8, y0 = dir > 0 ? -4 : h, wind = 0, wobble = 2, size = 1 }) => Array.from({ length: count }, () => ({
  x0: rand() * w, y0, dir, speed: speed * (0.6 + rand() * 0.8), span, phase: rand() * span, sway: 0.6 + rand(), wobble, wind, size,
  color: colors[Math.floor(rand() * colors.length)],
}));

// ---- landmarks -------------------------------------------------------------------------------

function lighthouse(ctx, cx, ground, height, { body = '#e8e0d8', stripe = '#c84a3a', dark = '#3a2a3a' } = {}) {
  for (let i = 0; i < height; i++) {
    const half = Math.round(3 - (i / height) * 1.2);
    ctx.fillStyle = Math.floor(i / 4) % 2 ? stripe : body;
    ctx.fillRect(cx - half, ground - i, half * 2 + 1, 1);
    ctx.fillStyle = shade(Math.floor(i / 4) % 2 ? stripe : body, 0.7);
    ctx.fillRect(cx + half, ground - i, 1, 1);
  }
  ctx.fillStyle = dark;
  ctx.fillRect(cx - 3, ground - height - 1, 7, 1);
  ctx.fillRect(cx - 2, ground - height - 5, 5, 1);
  ctx.fillRect(cx - 1, ground - height - 6, 3, 1);
  ctx.fillStyle = '#fff4b0';
  ctx.fillRect(cx - 1, ground - height - 4, 3, 3);
  return [cx, ground - height - 3];
}

function ship(ctx, x, waterline, len, { hull = '#2a2a3a', deck = '#f0ece4', funnel = '#c83a2a', window = '#ffe08a' } = {}) {
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = hull;
    ctx.fillRect(x + i, waterline - 4 + i, len - i * 2 + (i ? 0 : 2), 1);
  }
  ctx.fillStyle = deck;
  ctx.fillRect(x + 4, waterline - 7, len - 10, 3);
  ctx.fillRect(x + 7, waterline - 9, len - 18, 2);
  ctx.fillStyle = window;
  for (let i = x + 6; i < x + len - 7; i += 3) ctx.fillRect(i, waterline - 6, 1, 1);
  for (const f of [0.45, 0.62]) {
    ctx.fillStyle = funnel;
    ctx.fillRect(Math.round(x + len * f), waterline - 13, 3, 4);
    ctx.fillStyle = hull;
    ctx.fillRect(Math.round(x + len * f), waterline - 14, 3, 1);
  }
}

function crane(ctx, x, ground, height, color) {
  line(ctx, x - 3, ground, x, ground - height, color);
  line(ctx, x + 3, ground, x, ground - height, color);
  line(ctx, x - 6, ground - height, x + 12, ground - height + 1, color);
  line(ctx, x + 10, ground - height + 1, x + 10, ground - height + 7, color);
}

function hall(ctx, cx, ground, color, roof, lights) {
  ctx.fillStyle = color;
  ctx.fillRect(cx - 12, ground - 8, 25, 8);
  ctx.fillRect(cx - 15, ground - 6, 3, 6);
  ctx.fillRect(cx + 13, ground - 6, 3, 6);
  ctx.fillStyle = roof;
  for (let i = 0; i < 5; i++) ctx.fillRect(cx - 12 + i * 2, ground - 9 - i, 25 - i * 4, 1);
  ctx.fillRect(cx - 1, ground - 17, 3, 3);
  ctx.fillStyle = lights;
  for (let i = cx - 10; i < cx + 11; i += 3) ctx.fillRect(i, ground - 5, 1, 2);
  ctx.fillRect(cx, ground - 16, 1, 1);
}

function turbine(ctx, x, ground, height, angle, color, blade) {
  line(ctx, x, ground, x, ground - height, color);
  ctx.fillStyle = color;
  ctx.fillRect(x - 1, ground - height - 1, 3, 2);
  for (let i = 0; i < 3; i++) {
    const a = angle + (i * Math.PI * 2) / 3;
    line(ctx, x, ground - height, x + Math.cos(a) * height * 0.55, ground - height + Math.sin(a) * height * 0.55, blade);
  }
}

function roofs(ctx, w, ground, rand, color, lit) {
  for (let x = -4; x < w; x += 10 + Math.floor(rand() * 9)) {
    const width = 8 + Math.floor(rand() * 7);
    const tall = 4 + Math.floor(rand() * 4);
    ctx.fillStyle = color;
    ctx.fillRect(x + 1, ground - tall, width - 2, tall);
    for (let i = 0; i < 3; i++) ctx.fillRect(x - 1 + i, ground - tall - 1 - i, width + 2 - i * 2, 1);
    ctx.fillRect(x - 2, ground - tall, 1, 1);
    ctx.fillRect(x + width + 1, ground - tall, 1, 1);
    if (lit && rand() < 0.7) { ctx.fillStyle = lit; ctx.fillRect(x + 3 + Math.floor(rand() * (width - 6)), ground - tall + 2, 2, 2); }
  }
}

// ---- the places ---------------------------------------------------------------------------------
// Each builds a back picture (sky and far things), a front picture (near things), and what moves
// between them. h is the height of the band in art pixels: everything stands on its bottom edge,
// so a taller window simply shows more sky.

const PLACES = {
  route1(w, h, rand) {
    const deck = cloudDeck(rand, w, [
      { count: 3, y0: h * 0.05, y1: h - 46, size: 44, colors: ['#ffffff', '#e8f3fb', '#b8d2ea'], speed: 1.5 },
      { count: 2, y0: h * 0.1, y1: h - 40, size: 70, colors: ['#ffffff', '#eef6fc', '#c4daee'], speed: 3 },
    ]);
    const back = layer(w, h, (ctx) => {
      sky(ctx, w, h, ['#3b8ee0', '#4c9de8', '#62aeef', '#7cc0f4', '#9ad0f8', '#bce2fa', '#d8eefb']);
      glow(ctx, Math.round(w * 0.16), h - 44, 22, '#fff6c8', 0.35, 5);
      disc(ctx, Math.round(w * 0.16), h - 44, 5, '#fffbe6');
    });
    const mid = layer(w, h, (ctx) => {
      ridge(ctx, w, h, { base: h - 12, amp: 22, color: '#8fb0d6', light: '#b8d0ea', dark: '#7896c0', rand, peaks: 1.5, haze: '#a8c6e4', snow: '#eef6fc', snowLine: 0.82 });
      ridge(ctx, w, h, { base: h - 5, amp: 10, color: '#6ea86a', light: '#96cb88', dark: '#588f56', rand });
      treeline(ctx, w, h - 2, { color: '#3d7a45', light: '#5b9a5a', rand, kind: 'round', size: 7, gap: 3 });
    });
    return { back, front: mid, anim(ctx, t) {
      drift(ctx, w, deck, t);
    }, over(ctx, t) { flock(ctx, w, h, t, 11, { count: 4, color: '#3a4a5c', speed: 7, band: [0.2, 0.55] }); } };
  },

  'cerulean-cape'(w, h, rand) {
    const deck = cloudDeck(rand, w, [{ count: 5, y0: h * 0.05, y1: h - 30, size: 34, colors: ['#ffffff', '#eaf6fc', '#bcdcef'], speed: 2.5 }]);
    const horizon = h - 16;
    const spots = sparkleSpots(rand, w, horizon, h, Math.round(w / 6));
    const back = layer(w, h, (ctx) => {
      sky(ctx, w, horizon + 1, ['#2f8ae0', '#45a0ea', '#62b6f2', '#86caf6', '#acdcf8', '#d2ecfa']);
      sea(ctx, w, horizon, h, ['#7cc4ec', '#4aa0dc', '#3586cc', '#2a74bc']);
      // islands on the sea line, and Bill's cottage on its cape at the right
      for (const [x, size] of [[0.12, 10], [0.36, 5], [0.84, 14]]) {
        const cx = Math.round(w * x);
        for (let i = 0; i < size; i++) {
          const half = Math.round(size * 1.6 - i * 1.2 + (i % 2));
          ctx.fillStyle = i < 2 ? '#5f8a7a' : '#6e9e84';
          ctx.fillRect(cx - half, horizon - i, half * 2, 1);
        }
      }
      const cx = Math.round(w * 0.84);
      ctx.fillStyle = '#f2ece0'; ctx.fillRect(cx - 3, horizon - 18, 7, 4);
      ctx.fillStyle = '#c85a4a'; for (let i = 0; i < 3; i++) ctx.fillRect(cx - 4 + i, horizon - 19 - i, 9 - i * 2, 1);
    });
    let sail = rand() * w;
    return { back, front: null, anim(ctx, t) {
      drift(ctx, w, deck, t);
      glints(ctx, spots, t);
      const x = Math.floor((sail + t * 1.2) % (w + 20)) - 10;
      ctx.fillStyle = '#fafafa'; for (let i = 0; i < 6; i++) ctx.fillRect(x + 2, horizon + 1 - i, Math.ceil(i / 2) + 1, 1);
      ctx.fillStyle = '#7a4a3a'; ctx.fillRect(x, horizon + 2, 6, 1);
    }, over(ctx, t) { flock(ctx, w, h, t, 3, { count: 3, color: '#f4f8fc', speed: 5, band: [0.25, 0.6] }); } };
  },

  'vermilion-harbor'(w, h, rand) {
    const deck = cloudDeck(rand, w, [{ count: 4, y0: h * 0.06, y1: h - 36, size: 38, colors: ['#fff8ee', '#f6e6d4', '#d8c0aa'], speed: 2 }]);
    const horizon = h - 14;
    const spots = sparkleSpots(rand, w, horizon, h - 6, Math.round(w / 8));
    const back = layer(w, h, (ctx) => {
      sky(ctx, w, horizon + 1, ['#3c88d8', '#5a9ce0', '#80b2e4', '#a8c6e2', '#d0d6d8', '#f0dcc4']);
      sea(ctx, w, horizon, h, ['#86b6d8', '#5e98c8', '#4a82b8']);
      ship(ctx, Math.round(w * 0.58), horizon + 1, 40);
      for (const x of [0.12, 0.2, 0.86]) crane(ctx, Math.round(w * x), h - 5, 20, '#c84a3a');
    });
    const front = layer(w, h, (ctx) => {
      roofs(ctx, w, h, rand, '#4a4a5a', '#ffd88a');
      ctx.fillStyle = '#3a3a48'; ctx.fillRect(0, h - 2, w, 2);
    });
    return { back, front, anim(ctx, t) { drift(ctx, w, deck, t); glints(ctx, spots, t); }, over(ctx, t) { flock(ctx, w, h, t, 5, { count: 5, color: '#f8fafc', speed: 6, band: [0.15, 0.55] }); } };
  },

  'olivine-harbor'(w, h, rand) {
    const horizon = h - 15;
    const sunX = Math.round(w * 0.55);
    const back = layer(w, h, (ctx) => {
      sky(ctx, w, horizon + 1, ['#2a2a6a', '#4a3a8a', '#844a8c', '#c45a7c', '#ec7e5e', '#f8a85a', '#fcd28a']);
      for (let i = 0; i < 6; i++) streak(ctx, rand() * w, h * 0.15 + rand() * (horizon - 30 - h * 0.15), 20 + rand() * 30, '#f8a07a', '#a04a6a');
      glow(ctx, sunX, horizon, 30, '#ffb060', 0.4, 5);
      disc(ctx, sunX, horizon, 9, '#ffe6a0');
      ctx.fillStyle = '#fff2c8'; disc(ctx, sunX - 2, horizon - 3, 4, '#fff6d8');
      sea(ctx, w, horizon, h, ['#a65a6a', '#7a4466', '#52345e', '#3a2a52']);
      // the cape with the Glitter Lighthouse, at the left
      for (let i = 0; i < 12; i++) { ctx.fillStyle = '#2a1e36'; ctx.fillRect(0, horizon - i, Math.round(w * 0.24) - i * 3, 1); }
    });
    const lamp = { x: 0, y: 0 };
    const front = layer(w, h, (ctx) => {
      [lamp.x, lamp.y] = lighthouse(ctx, Math.round(w * 0.13), horizon - 11, 30, { body: '#d8c8c8', stripe: '#9a4a5a', dark: '#2a1e36' });
      ship(ctx, Math.round(w * 0.78), horizon + 2, 26, { hull: '#2a1e36', deck: '#d8b8b0', funnel: '#2a1e36', window: '#ffd080' });
    });
    const column = sparkleSpots(rand, 24, horizon + 1, h, 22).map((s) => ({ ...s, x: s.x + sunX - 12, every: 6 + (s.every % 8) }));
    return { back, front, anim(ctx, t) {
      glints(ctx, column, t, '#ffd89a');
    }, over(ctx, t) {
      // the lamp's beam sweeps round
      const a = Math.sin(t * 0.8) * 1.4;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.16;
      ctx.fillStyle = '#fff0b0';
      ctx.beginPath();
      ctx.moveTo(lamp.x, lamp.y);
      ctx.lineTo(lamp.x + Math.cos(a - 0.08) * w * 0.6, lamp.y + Math.sin(a - 0.08) * w * 0.1);
      ctx.lineTo(lamp.x + Math.cos(a + 0.08) * w * 0.6, lamp.y + Math.sin(a + 0.08) * w * 0.1);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      flock(ctx, w, h, t, 8, { count: 3, color: '#2a1e36', speed: 5, band: [0.2, 0.5] });
    } };
  },

  'lavender-tower'(w, h, rand) {
    const stars = starfield(rand, w, h - 20, Math.round(w * h / 90));
    const lights = [];
    const moonX = Math.round(w * 0.74);
    const back = layer(w, h, (ctx) => {
      sky(ctx, w, h, ['#0c0820', '#140e34', '#1e164a', '#2a1e5e', '#3a2a72', '#4c3884', '#5e4692']);
      glow(ctx, moonX, Math.round(h * 0.3), 26, '#b8a8ff', 0.3, 5);
      disc(ctx, moonX, Math.round(h * 0.3), 8, '#efe8ff');
      disc(ctx, moonX + 2, Math.round(h * 0.3) - 2, 2, '#d0c4f0');
      disc(ctx, moonX - 3, Math.round(h * 0.3) + 3, 1, '#d0c4f0');
    });
    const front = layer(w, h, (ctx) => {
      const top = ridge(ctx, w, h, { base: h - 9, amp: 14, color: '#2c2254', light: '#3e3270', dark: '#221a44', rand, haze: '#3a2c66' });
      // Lavender Town's windows on the far slope
      for (let x = 4; x < w - 4; x += 3 + Math.floor(rand() * 7)) {
        if (rand() < 0.45) continue;
        const y = top[x] + 2 + Math.floor(rand() * 4);
        if (y < h - 3) lights.push({ x, y, color: rand() < 0.8 ? '#ffd27a' : '#ff9ad8', every: 40 + Math.floor(rand() * 60), lit: 34 + Math.floor(rand() * 20), phase: Math.floor(rand() * 90) });
      }
      treeline(ctx, w, h - 2, { color: '#1c1438', light: '#2e2456', rand, kind: 'fir', size: 13, gap: 4, jitter: 6 });
      treeline(ctx, w, h - 1, { color: '#120c26', light: '#1e1640', rand, kind: 'fir', size: 9, gap: 5, jitter: 7 });
    });
    const wisps = moteList(rand, w, h, 6, { colors: ['#c8a8ff', '#9a7ae8'], dir: -1, speed: 1.5, wobble: 6, size: 1 });
    return { back, front, anim(ctx, t) {
      twinkle(ctx, stars, t);
    }, over(ctx, t) {
      twinkle(ctx, lights, t);
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (const m of wisps) {
        const y = Math.round(h * 0.55 + Math.sin(t * 0.4 + m.phase) * 6);
        const x = Math.round((m.x0 + t * 2 * m.speed) % (w + 10)) - 5;
        glow(ctx, x, y, 2, m.color, 0.3, 2);
        ctx.fillStyle = '#efe4ff';
        ctx.fillRect(x, y, 1, 1);
      }
      ctx.restore();
    } };
  },

  'victory-road'(w, h, rand) {
    const deck = cloudDeck(rand, w, [{ count: 5, y0: h - 30, y1: h - 18, size: 40, colors: ['#ffffff', '#eaf2fa', '#c0d4e8'], speed: 2 }]);
    let hallAt = [0, 0];
    const back = layer(w, h, (ctx) => {
      sky(ctx, w, h, ['#2466cc', '#327ad8', '#4890e2', '#64a8ec', '#88c0f2', '#b2d8f8']);
      const top = ridge(ctx, w, h, { base: h - 14, amp: Math.min(46, h - 20), color: '#7a8cb0', light: '#a4b4d0', dark: '#66789c', rand, peaks: 1.8, snow: '#f4f8fc', snowLine: 0.55, haze: '#a8c4e4' });
      // the Indigo Plateau on the highest shoulder
      let best = 0;
      for (let x = Math.round(w * 0.45); x < Math.round(w * 0.8); x++) if (top[x] < top[best] || best === 0) best = x;
      hallAt = [best, top[best] + 3];
      hall(ctx, best, top[best] + 3, '#e8e0d0', '#c84a4a', '#ffe08a');
    });
    const front = layer(w, h, (ctx) => {
      ridge(ctx, w, h, { base: h - 3, amp: 10, color: '#b07a48', light: '#e0a868', dark: '#8a5a30', rand, rough: 2 });
    });
    return { back, front, anim(ctx, t) { drift(ctx, w, deck, t); }, over(ctx, t) {
      flock(ctx, w, h, t, 21, { count: 2, color: '#4a3a2a', speed: 4, band: [0.15, 0.4] });
      if (Math.floor(t * STEPS) % 16 < 8) { ctx.fillStyle = '#fff6c0'; ctx.fillRect(hallAt[0], hallAt[1] - 16, 1, 1); }
    } };
  },

  'mt-silver'(w, h, rand) {
    const deck = cloudDeck(rand, w, [{ count: 6, y0: h - 22, y1: h - 12, size: 48, colors: ['#f4f8fc', '#dce8f4', '#aac0dc'], speed: 1.6 }]);
    const back = layer(w, h, (ctx) => {
      sky(ctx, w, h, ['#10224e', '#1a3266', '#26467e', '#365e98', '#4e7ab2', '#7098c8']);
      ridge(ctx, w, h, { base: h - 16, amp: Math.min(60, h - 18), color: '#5a6c94', light: '#8a9cc0', dark: '#4a5a80', rand, peaks: 2.2, snow: '#f4f8fc', snowLine: 0.35, haze: '#7a9cc8' });
    });
    const front = layer(w, h, (ctx) => {
      ridge(ctx, w, h, { base: h - 4, amp: 9, color: '#8a6a4a', light: '#b08a60', dark: '#6a4e36', rand, rough: 2, snow: '#e8f0f8', snowLine: 0.6 });
    });
    const snow = moteList(rand, w, h, Math.round(w / 7), { colors: ['#ffffff', '#dce8f8'], dir: 1, speed: 6, wind: 2, wobble: 2 });
    return { back, front, anim(ctx, t) { drift(ctx, w, deck, t); }, over(ctx, t) { motes(ctx, w, h, t, snow); } };
  },

  route29(w, h, rand) {
    const deck = cloudDeck(rand, w, [{ count: 5, y0: h * 0.06, y1: h - 30, size: 30, colors: ['#fff6f0', '#f6e2e0', '#d8bccc'], speed: 2 }]);
    const turbines = [];
    const back = layer(w, h, (ctx) => {
      sky(ctx, w, h, ['#5a9ae6', '#7aaee8', '#a2c2e8', '#c8cee4', '#ead6dc', '#fae2d4']);
      ridge(ctx, w, h, { base: h - 11, amp: 12, color: '#9ab6cc', light: '#bcd2e2', dark: '#86a2bc', rand, haze: '#d8d4dc' });
    });
    const front = layer(w, h, (ctx) => {
      const top = ridge(ctx, w, h, { base: h - 5, amp: 8, color: '#7aae6e', light: '#9cca86', dark: '#62945c', rand });
      for (const x of [0.18, 0.27, 0.66, 0.9]) turbines.push([Math.round(w * x), top[Math.round(w * x)] + 1]);
      treeline(ctx, w, h - 1, { color: '#4a8a52', light: '#6aaa66', rand, kind: 'round', size: 6, gap: 5, jitter: 7 });
    });
    return { back, front, anim(ctx, t) { drift(ctx, w, deck, t); }, over(ctx, t) {
      // New Bark's wind turbines, each at its own pace (they stand on the near hills)
      turbines.forEach(([x, y], i) => turbine(ctx, x, y, 16 - (i % 2) * 3, t * (0.9 + i * 0.15) + i, '#f0f0f4', '#ffffff'));
      flock(ctx, w, h, t, 2, { count: 3, color: '#4a5a6a', speed: 6, band: [0.2, 0.5] });
    } };
  },

  'lake-of-rage'(w, h, rand) {
    const horizon = h - 12;
    const back = layer(w, h, (ctx) => {
      sky(ctx, w, horizon + 1, ['#4e5e76', '#62728a', '#7a8aa0', '#92a2b4', '#acbac6', '#c6d0d8']);
      for (let i = 0; i < 7; i++) streak(ctx, rand() * w, h * 0.08 + rand() * (horizon - 24), 30 + rand() * 40, '#9aa8b8', '#6a7a90');
      ridge(ctx, w, horizon + 1, { base: horizon, amp: Math.min(26, horizon - 6), color: '#5a6a7e', light: '#748498', dark: '#4c5a6e', rand, peaks: 1.4, haze: '#94a4b4' });
      treeline(ctx, w, horizon, { color: '#3e5246', light: '#526a58', rand, kind: 'fir', size: 6, gap: 2 });
      sea(ctx, w, horizon + 1, h, ['#6c84a0', '#56708e', '#46607e']);
    });
    const spots = sparkleSpots(rand, w, horizon + 1, h, Math.round(w / 9));
    const mist = Array.from({ length: 6 }, () => ({ x0: rand() * w, y: Math.round(horizon - 6 + rand() * 12), len: 30 + rand() * 50, speed: 1 + rand() * 2 }));
    const drops = moteList(rand, w, h, Math.round(w / 6), { colors: ['#b8c8dc'], dir: 1, speed: 40, wind: -8, wobble: 0 });
    return { back, front: null, anim(ctx, t) {
      glints(ctx, spots, t, '#d8e4f0');
      // now and then the red Gyarados breaks the water far out
      const k = (t % 16) / 3;
      if (k < 1) {
        const x0 = Math.round(w * 0.62);
        const rise = Math.sin(k * Math.PI);
        for (let i = 0; i < 10; i++) {
          const y = Math.round(horizon + 4 - Math.sin((i / 9) * Math.PI) * 6 * rise);
          ctx.fillStyle = i === 0 ? '#ffe0a0' : '#d8383a';
          ctx.fillRect(x0 + i * 2, y, 2, 2);
        }
        ctx.fillStyle = '#e8f0f8'; ctx.fillRect(x0 - 2, horizon + 5, 26, 1);
      }
    }, over(ctx, t) {
      ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = '#e4ecf2';
      for (const m of mist) ctx.fillRect(Math.round((m.x0 + t * m.speed) % (w + m.len)) - m.len, m.y, Math.round(m.len), 1);
      ctx.restore();
      motes(ctx, w, h, t, drops);
    } };
  },
};

// ---- the canvas ----------------------------------------------------------------------------------

export function createHorizon(canvas) {
  const ctx = canvas.getContext('2d');
  let place = null;
  let built = null;
  let key = '';
  let last = -1;
  let ground = null; // the field's own colour where its ground stops, as the player sees it
  function set(areaId, late = false) {
    place = hasHorizon(areaId) ? { areaId, late } : null;
    key = '';
    ground = null;
    if (!place) canvas.hidden = true;
  }
  // The foot of the sky picture is more of the same ground, fading off into the distance, so the
  // field does not stop at a hard line: solid at the bottom, dithered away into what is behind.
  function apron(w, h) {
    if (!ground) return;
    const far = mix(ground, HAZE[place.areaId], 0.18);
    const tuft = shade(ground, 0.82);
    const rows = 7;
    for (let i = 0; i < rows; i++) {
      const y = h - 1 - i;
      const keep = i < 3 ? 1 : 1 - (i - 2) / (rows - 2); // share of ground on this row
      for (let x = 0; x < w; x++) {
        if (keep < 1 && keep <= bayer(x, y)) continue;
        ctx.fillStyle = (x * 7 + y * 13) % 23 === 0 ? tuft : i < 2 ? ground : far;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }
  // t: seconds; line: where the field's ground stops, in CSS pixels from the top (or null);
  // pixel: CSS pixels per art pixel; dim: 0..1, the slow moment's darkness.
  function draw(t, line, pixel, dim = 0) {
    if (!place || line == null || line <= 0) { canvas.hidden = true; return; }
    canvas.hidden = false;
    const w = Math.ceil(window.innerWidth / pixel);
    const h = Math.max(24, Math.ceil(line / pixel));
    const next = `${place.areaId}:${place.late}:${w}:${h}:${pixel}`;
    if (next !== key) {
      key = next;
      canvas.width = w;
      canvas.height = h;
      canvas.style.width = `${w * pixel}px`;
      canvas.style.height = `${h * pixel}px`;
      canvas.style.top = `${Math.round(line - h * pixel)}px`;
      ctx.imageSmoothingEnabled = false;
      built = PLACES[place.areaId](w, h, seeded(7 + w));
      last = -1;
    }
    canvas.style.filter = dim > 0 ? `brightness(${(1 - 0.85 * dim).toFixed(2)})` : '';
    const step = Math.floor(t * STEPS);
    if (step === last) return;
    last = step;
    const time = step / STEPS;
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(built.back, 0, 0);
    built.anim?.(ctx, time);
    if (built.front) ctx.drawImage(built.front, 0, 0);
    built.over?.(ctx, time);
    if (place.late) { // the boss's place is fought in the evening
      ctx.save();
      ctx.globalCompositeOperation = 'multiply';
      ctx.fillStyle = '#ffb88c';
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }
    apron(w, h);
  }
  function setGround(color) {
    if (color === ground) return;
    ground = color;
    last = -1;
  }
  return { set, draw, setGround, wantsGround: () => Boolean(place) && !ground };
}
