// The opening menu's pictures: four quiet pixel-art scenes your own team lives in, changing every
// little while with a dithered fade. Night in Celadon after rain, a rooftop at sunset, a campfire on
// Route 1 and the harbour at midnight. Each is painted once into layers (pixelpaint.js) and then
// moves in held steps of 1/10 s on one clock: rain, flickering neon, firelight, fireflies, the
// lighthouse beam, the team breathing. The Pokemon are drawn into the picture, lit by it.
import { seeded, sky, disc, glow, ridge, treeline, streak, rain, layer, bayer, mix, shade } from './pixelpaint.js';
import { idleStrip, frameAt } from './buddy.js';

export const W = 384;
export const H = 216;
const STEPS = 10;

// ---- a tiny pixel font (3x5) for the signs ------------------------------------------------------
const GLYPHS = {
  A: '010101111101101', B: '110101110101110', C: '011100100100011', D: '110101101101110', E: '111100110100111',
  F: '111100110100100', G: '011100101101011', H: '101101111101101', I: '111010010010111', K: '101101110101101',
  L: '100100100100111', M: '101111111101101', N: '110101101101101', O: '010101101101010', P: '110101110100100',
  R: '110101110101101', S: '011100010001110', T: '111010010010010', U: '101101101101111', Y: '101101010010010',
  É: '010111100110111', ' ': '000000000000000', '-': '000000111000000',
};
function text(ctx, words, x, y, color, scale = 1) {
  ctx.fillStyle = color;
  let at = x;
  for (const ch of words) {
    const g = GLYPHS[ch] ?? GLYPHS[' '];
    for (let i = 0; i < 15; i++) if (g[i] === '1') ctx.fillRect(at + (i % 3) * scale, y + Math.floor(i / 3) * scale, scale, scale);
    at += 4 * scale;
  }
  return at - x;
}
const textWidth = (words, scale = 1) => words.length * 4 * scale - scale;

// A neon word: a soft glow round it, the tube, and a white-hot core.
function neon(ctx, words, x, y, color, scale = 1) {
  ctx.save();
  ctx.globalAlpha = 0.25;
  for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) text(ctx, words, x + dx, y + dy, color, scale);
  ctx.restore();
  text(ctx, words, x, y, color, scale);
  if (scale > 1) { // a white-hot core down the middle of each tube
    ctx.save();
    ctx.globalAlpha = 0.45;
    text(ctx, words, x, y, '#ffffff', scale);
    ctx.restore();
  }
}

// ---- drawing the team into a picture ---------------------------------------------------------------
const scratch = layer(96, 96);
const sctx = scratch.getContext('2d');
// One Pokemon standing with its feet at (x, foot): a soft shadow, the sprite, then the light of the
// place laid over it (tint, at alpha), and if asked its reflection in wet ground below.
function drawMon(ctx, dex, row, t, x, foot, { tint = null, alpha = 0, rim = null, reflect = 0, flip = false } = {}) {
  const strip = idleStrip(dex, row);
  if (!strip) return;
  const frame = frameAt(strip, t);
  const w = strip.width;
  const h = strip.height;
  sctx.clearRect(0, 0, 96, 96);
  sctx.save();
  if (flip) { sctx.translate(w, 0); sctx.scale(-1, 1); }
  sctx.drawImage(strip.img, frame * strip.w + strip.left, strip.top + strip.head, w, h, 0, 0, w, h);
  sctx.restore();
  if (tint && alpha) {
    sctx.globalCompositeOperation = 'source-atop';
    sctx.globalAlpha = alpha;
    sctx.fillStyle = tint;
    sctx.fillRect(0, 0, w, h);
    sctx.globalAlpha = 1;
    sctx.globalCompositeOperation = 'source-over';
  }
  const left = Math.round(x - w / 2);
  const top = Math.round(foot - h);
  ctx.save();
  ctx.globalAlpha = 0.45;
  ctx.fillStyle = '#05040c';
  for (let i = 0; i < 3; i++) ctx.fillRect(left + 2 + i * 2, foot - 1 + (i === 1 ? 1 : 0), w - 4 - i * 4, 1);
  ctx.restore();
  if (reflect) { // upside down in the wet street, darker and broken by ripples
    ctx.save();
    ctx.globalAlpha = reflect;
    for (let y = 0; y < h; y++) {
      const wobble = Math.round(Math.sin(t * 3 + y * 0.7));
      ctx.drawImage(scratch, 0, h - 1 - y, w, 1, left + wobble, foot + 1 + y, w, 1);
    }
    ctx.restore();
  }
  if (rim) { // a thin edge of coloured light on one side
    ctx.save();
    ctx.globalAlpha = 0.5;
    ctx.drawImage(tinted(rim, w, h), left - 1, top);
    ctx.restore();
  }
  ctx.drawImage(scratch, 0, 0, w, h, left, top, w, h);
}
const rimCanvas = layer(96, 96);
function tinted(color, w, h) {
  const r = rimCanvas.getContext('2d');
  r.clearRect(0, 0, 96, 96);
  r.drawImage(scratch, 0, 0);
  r.globalCompositeOperation = 'source-in';
  r.fillStyle = color;
  r.fillRect(0, 0, w, h);
  r.globalCompositeOperation = 'source-over';
  return rimCanvas;
}

// ---- small pieces ------------------------------------------------------------------------------------
function windows(ctx, x0, y0, w, h, rand, { lit = 0.3, colors = ['#ffd27a', '#ffc060', '#7fe0ff'], dark = '#100c22', gap = 3 }) {
  const spots = [];
  for (let y = y0 + 2; y < y0 + h - 2; y += gap + 1) {
    for (let x = x0 + 2; x < x0 + w - 2; x += gap) {
      const on = rand() < lit;
      ctx.fillStyle = on ? colors[Math.floor(rand() * colors.length)] : dark;
      ctx.fillRect(x, y, 1, 2);
      if (on) spots.push([x, y]);
    }
  }
  return spots;
}

function building(ctx, x, top, w, bottom, color, rand, opts = {}) {
  ctx.fillStyle = color;
  ctx.fillRect(x, top, w, bottom - top);
  ctx.fillStyle = shade(color, 1.25);
  ctx.fillRect(x, top, w, 1); // lit cornice
  ctx.fillStyle = shade(color, 0.75);
  ctx.fillRect(x + w - 2, top, 2, bottom - top); // shaded side
  if (opts.windows !== false) return windows(ctx, x, top + 2, w - 2, bottom - top - 4, rand, opts);
  return [];
}

// Fireflies and other drifting lights.
function drifters(rand, n, box) {
  return Array.from({ length: n }, () => ({ x: box[0] + rand() * (box[2] - box[0]), y: box[1] + rand() * (box[3] - box[1]), p: rand() * 10, s: 0.3 + rand() * 0.6 }));
}

// ---- the scenes -------------------------------------------------------------------------------------
// Each returns { name, back, front, draw(ctx, t, team) } where team is a list of dex numbers.

function celadon() {
  const rand = seeded(17);
  const signs = [];
  const back = layer(W, H, (ctx) => {
    sky(ctx, W, 150, ['#0a0a1c', '#111233', '#191a46', '#232056', '#30285f', '#3e2e6a']);
    glow(ctx, W / 2, 150, 130, '#6a3a9a', 0.25, 6); // the city lights up the low cloud
    // far towers
    for (let x = -4; x < W; x += 8 + Math.floor(rand() * 14)) {
      const w = 10 + Math.floor(rand() * 16);
      const top = 70 + Math.floor(rand() * 60) - (Math.abs(x - W / 2) < 80 ? 20 : 0);
      building(ctx, x, top, w, 156, '#191734', rand, { lit: 0.18, colors: ['#ffd27a', '#7fe0ff', '#ff8ad8'], dark: '#141230' });
      if (rand() < 0.3) signs.push({ kind: 'blink', x: x + Math.floor(w / 2), y: top - 2 });
    }
    // the street level: two blocks of buildings framing the road
    building(ctx, 0, 40, 74, 172, '#2a2142', rand, { lit: 0.35 });
    building(ctx, 74, 58, 60, 172, '#241c3a', rand, { lit: 0.3 });
    building(ctx, 262, 50, 58, 172, '#26203e', rand, { lit: 0.3 });
    building(ctx, 320, 30, 64, 172, '#2c2244', rand, { lit: 0.35 });
    // fire escapes and AC units
    ctx.fillStyle = '#16122a';
    for (const [x, y] of [[8, 70], [8, 92], [8, 114], [330, 64], [330, 88], [330, 112]]) {
      ctx.fillRect(x, y, 26, 1);
      for (let i = 0; i < 26; i += 3) ctx.fillRect(x + i, y - 4, 1, 4);
    }
    for (const [x, y] of [[50, 76], [96, 90], [280, 84], [360, 100]]) {
      ctx.fillStyle = '#3c3456'; ctx.fillRect(x, y, 9, 6);
      ctx.fillStyle = '#5a5276'; ctx.fillRect(x, y, 9, 1);
      ctx.fillStyle = '#1c1830'; ctx.fillRect(x + 2, y + 2, 5, 3);
    }
    // the Pokemon Center's ground floor: warm windows and a red awning
    ctx.fillStyle = '#3a2238'; ctx.fillRect(2, 128, 128, 44);
    for (let y = 134; y < 166; y++) {
      ctx.fillStyle = mix('#ffe2a0', '#e8a05a', (y - 134) / 32);
      ctx.fillRect(10, y, 50, 1);
      ctx.fillRect(74, y, 50, 1);
    }
    ctx.fillStyle = '#c86a4a'; for (let x = 12; x < 60; x += 9) ctx.fillRect(x, 140, 6, 1); // shelves inside
    ctx.fillStyle = '#c86a4a'; for (let x = 76; x < 124; x += 9) ctx.fillRect(x, 146, 6, 1);
    ctx.fillStyle = '#2a1a2a'; ctx.fillRect(60, 134, 14, 38); // the door
    ctx.fillStyle = '#ffe9b0'; ctx.fillRect(62, 136, 10, 34);
    ctx.fillStyle = '#2a1a2a'; ctx.fillRect(66, 136, 1, 34);
    for (let x = 0; x < 132; x += 2) { ctx.fillStyle = x % 4 ? '#d83a4a' : '#f4f0f0'; ctx.fillRect(x, 122, 2, 6); }
    for (let x = 0; x < 132; x += 4) { ctx.fillStyle = '#a8283a'; ctx.fillRect(x, 128, 2, 2); }
    // the Mart on the right
    ctx.fillStyle = '#1e2a44'; ctx.fillRect(270, 130, 114, 42);
    for (let y = 136; y < 166; y++) { ctx.fillStyle = mix('#c8f0ff', '#6ab4e0', (y - 136) / 30); ctx.fillRect(278, y, 96, 1); }
    ctx.fillStyle = '#3a6aa0'; for (let x = 280; x < 372; x += 10) ctx.fillRect(x, 150, 7, 2);
    for (let x = 268; x < 384; x += 2) { ctx.fillStyle = x % 4 ? '#2a7ad8' : '#e8f4ff'; ctx.fillRect(x, 124, 2, 6); }
    // pavement, curb and the road
    ctx.fillStyle = '#2a2440'; ctx.fillRect(0, 172, W, 8);
    ctx.fillStyle = '#4a4268'; ctx.fillRect(0, 172, W, 1);
    ctx.fillStyle = '#5c5480'; ctx.fillRect(0, 179, W, 1);
    for (let y = 180; y < H; y++) for (let x = 0; x < W; x++) {
      ctx.fillStyle = bayer(x, y) < 0.12 ? '#1d1a36' : '#14122a';
      ctx.fillRect(x, y, 1, 1);
    }
    ctx.fillStyle = '#3a3660'; for (let x = 150; x < 240; x += 12) ctx.fillRect(x, 196, 8, 20); // crossing
    // street lamps
    for (const x of [140, 250]) {
      ctx.fillStyle = '#1a1630'; ctx.fillRect(x, 100, 2, 72); ctx.fillRect(x - 6, 100, 8, 2);
      signs.push({ kind: 'lamp', x: x - 5, y: 102 });
    }
  });
  // the neon signs, drawn each step so they can flicker
  const front = layer(W, H, (ctx) => {
    // a hanging sign on the left wall: a Poke Ball over CENTER
    ctx.fillStyle = '#14101e'; ctx.fillRect(22, 94, 96, 22);
    disc(ctx, 34, 104, 6, '#ff3a5a'); ctx.fillStyle = '#f4f0ff'; ctx.fillRect(28, 104, 13, 6); disc(ctx, 34, 104, 2, '#14101e'); disc(ctx, 34, 104, 1, '#f4f0ff');
  });
  const ripples = drifters(rand, 9, [10, 184, W - 10, 212]);
  const steam = Array.from({ length: 6 }, (_, i) => ({ p: i / 6 }));
  return {
    name: 'Celadon after rain',
    back,
    draw(ctx, t, team) {
      const step = Math.floor(t * STEPS);
      ctx.drawImage(back, 0, 0);
      // blinking aircraft lights on the towers
      for (const s of signs) {
        if (s.kind === 'blink' && (step + s.x) % 24 < 3) { ctx.fillStyle = '#ff4a5a'; ctx.fillRect(s.x, s.y, 1, 1); }
        if (s.kind === 'lamp') { glow(ctx, s.x + 3, s.y + 3, 14, '#ffcf80', 0.3, 3); ctx.fillStyle = '#fff0c0'; ctx.fillRect(s.x + 1, s.y + 1, 5, 1); }
      }
      ctx.drawImage(front, 0, 0);
      // neon: CENTER steady, MART steady, CAFE flickers now and then
      neon(ctx, 'CENTER', 48, 101, '#ff6a8a', 2);
      neon(ctx, 'MART', 300, 108, '#5ae0ff', 3);
      const cafeOn = !((step % 70 > 61 && step % 3) || step % 140 === 7);
      ctx.fillStyle = '#14101e'; ctx.fillRect(250, 36, 12, 52);
      if (cafeOn) ['C', 'A', 'F', 'É'].forEach((ch, i) => neon(ctx, ch, 252, 40 + i * 12, '#ffd04a', 2));
      // light from the signs and windows spilling over the wet road, shimmering
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (const [x0, x1, color, on] of [[10, 124, '#ffb060', true], [276, 376, '#4ab4ff', true], [44, 112, '#ff4a7a', true], [250, 262, '#ffc040', cafeOn]]) {
        if (!on) continue;
        for (let y = 182; y < H; y += 2) {
          const k = 1 - (y - 182) / 40;
          ctx.globalAlpha = 0.09 * k;
          ctx.fillStyle = color;
          const wob = Math.round(Math.sin(t * 2 + y * 0.6) * 2);
          for (let x = x0; x < x1; x += 3) if ((x + y + step) % 7 < 4) ctx.fillRect(x + wob, y, 2, 1);
        }
      }
      ctx.restore();
      // steam from a grate in the road
      for (const s of steam) {
        const age = (t * 0.18 + s.p) % 1;
        ctx.save();
        ctx.globalAlpha = 0.25 * (1 - age);
        disc(ctx, Math.round(330 + Math.sin(age * 6 + s.p * 4) * 4), Math.round(200 - age * 40), Math.round(2 + age * 6), '#8a86a8');
        ctx.restore();
      }
      // familiar faces: a Meowth by the Mart's door, a Murkrow on top of the cafe sign
      drawMon(ctx, '0052', 1, t, 292, 178, { tint: '#1a3a6a', alpha: 0.3, rim: '#5ae0ff', reflect: 0.18 });
      drawMon(ctx, '0198', 7, t + 0.5, 256, 37, { tint: '#2a1a58', alpha: 0.35, rim: '#ffd04a' });
      // the team on the pavement under the Center's awning, lit warm from the windows
      const spots = [[168, 178], [196, 180], [146, 182], [222, 182]];
      team.slice(0, 4).forEach((dex, i) => {
        const [x, foot] = spots[i];
        drawMon(ctx, dex, i === 0 ? 0 : i % 2 ? 7 : 1, t + i * 0.37, x, foot, { tint: '#2a1a58', alpha: 0.22, rim: i % 2 ? '#5ae0ff' : '#ff8a6a', reflect: 0.22 });
      });
      // rings where the drops land in puddles
      for (const r of ripples) {
        const k = ((t * 1.3 + r.p) % 2.2);
        if (k > 1) continue;
        const size = 1 + Math.floor(k * 4);
        ctx.fillStyle = '#6a6a9a';
        ctx.fillRect(Math.round(r.x - size), Math.round(r.y), size * 2 + 1, 1);
      }
      rain(ctx, W, H, t, seeded(5), { count: 140, color: '#7a86c0', speed: 150, slant: 0.25, length: 4 });
    },
  };
}

function rooftop() {
  const rand = seeded(29);
  const bulbs = [];
  const back = layer(W, H, (ctx) => {
    sky(ctx, W, 172, ['#241a46', '#3c2560', '#62306a', '#94426c', '#c45e66', '#e8805c', '#f6aa62', '#fcd08a']);
    for (let i = 0; i < 6; i++) streak(ctx, rand() * W, 20 + rand() * 80, 30 + rand() * 50, '#f8a08a', '#8a3a6a');
    glow(ctx, 288, 148, 50, '#ffc070', 0.45, 6);
    disc(ctx, 288, 148, 15, '#ffe2a0');
    disc(ctx, 284, 144, 8, '#fff2c8');
    // far skyline, then a nearer one, windows coming on
    for (let x = -6; x < W; x += 9 + Math.floor(rand() * 10)) {
      const w = 8 + Math.floor(rand() * 14);
      building(ctx, x, 110 + Math.floor(rand() * 40), w, 176, '#5a3260', rand, { lit: 0.12, colors: ['#ffd88a'], dark: '#4e2a56' });
    }
    for (let x = -6; x < W; x += 14 + Math.floor(rand() * 16)) {
      const w = 14 + Math.floor(rand() * 20);
      const top = 124 + Math.floor(rand() * 34);
      building(ctx, x, top, w, 178, '#3a1e44', rand, { lit: 0.25, colors: ['#ffcf70', '#ffe2a0'], dark: '#2e1838' });
      if (rand() < 0.3) { ctx.fillStyle = '#2a1430'; ctx.fillRect(x + Math.floor(w / 2), top - 10, 1, 10); }
    }
    // the roof: a ledge lit by the sun, a water tank on stilts, a vent
    ctx.fillStyle = '#2a1a30'; ctx.fillRect(0, 176, W, H - 176);
    ctx.fillStyle = '#4a2e44'; ctx.fillRect(0, 176, W, 4);
    ctx.fillStyle = '#f4a06a'; ctx.fillRect(0, 176, W, 1);
    for (let y = 182; y < H; y += 6) { ctx.fillStyle = '#24162a'; ctx.fillRect(0, y, W, 1); }
    ctx.fillStyle = '#1e1224';
    ctx.fillRect(28, 120, 2, 56); ctx.fillRect(54, 120, 2, 56); ctx.fillRect(28, 150, 28, 1);
    ctx.fillStyle = '#3a2232'; ctx.fillRect(22, 96, 40, 26);
    for (let y = 96; y < 122; y += 4) { ctx.fillStyle = '#2c1828'; ctx.fillRect(22, y, 40, 1); }
    ctx.fillStyle = '#f08a5a'; ctx.fillRect(22, 96, 40, 1); ctx.fillRect(61, 96, 1, 26);
    for (let i = 0; i < 8; i++) { ctx.fillStyle = '#3a2232'; ctx.fillRect(26 + i * 2, 92 - i, 32 - i * 4, 1); }
    ctx.fillStyle = '#2a1a30'; ctx.fillRect(340, 160, 22, 16); ctx.fillStyle = '#4a2e44'; ctx.fillRect(340, 160, 22, 2);
    // a string of lights from the tank to an antenna
    ctx.fillStyle = '#1e1224'; ctx.fillRect(366, 112, 1, 64);
    for (let x = 62; x < 366; x += 1) {
      const y = Math.round(118 + Math.sin(((x - 62) / 304) * Math.PI) * 18);
      ctx.fillStyle = '#1e1224'; ctx.fillRect(x, y, 1, 1);
      if ((x - 62) % 14 === 7) bulbs.push([x, y + 1, bulbs.length]);
    }
  });
  const flock = drifters(rand, 5, [0, 30, W, 70]);
  return {
    name: 'Rooftop at sunset',
    back,
    draw(ctx, t, team) {
      const step = Math.floor(t * STEPS);
      ctx.drawImage(back, 0, 0);
      for (const [x, y, i] of bulbs) {
        const on = (step + i * 7) % 40 > 2;
        const color = ['#ffd27a', '#ff9a6a', '#ffe8a8'][i % 3];
        if (on) glow(ctx, x, y + 1, 4, color, 0.35, 2);
        ctx.fillStyle = on ? color : '#5a3a3a';
        ctx.fillRect(x, y, 1, 2);
      }
      // birds heading home, and a plane's light crossing
      ctx.fillStyle = '#3a1e3a';
      flock.forEach((b, i) => {
        const x = Math.round((b.x + t * 8 * b.s) % (W + 20)) - 10;
        const y = Math.round(b.y + Math.sin(t + b.p) * 2);
        const up = (step + i) % 4 < 2;
        ctx.fillRect(x, y, 1, 1); ctx.fillRect(x - 1, y - (up ? 1 : 0), 1, 1); ctx.fillRect(x + 1, y - (up ? 1 : 0), 1, 1);
        ctx.fillRect(x - 2, y + (up ? -1 : 1), 1, 1); ctx.fillRect(x + 2, y + (up ? -1 : 1), 1, 1);
      });
      if (step % 12 < 2) { ctx.fillStyle = '#fff4d0'; ctx.fillRect(Math.round((t * 6) % W), 22, 1, 1); }
      // Pidgey resting on the water tank and on the string of lights
      drawMon(ctx, '0016', 2, t, 42, 89, { tint: '#ff8a4a', alpha: 0.15, rim: '#ffd08a' });
      drawMon(ctx, '0016', 6, t + 0.7, 300, 133, { tint: '#ff8a4a', alpha: 0.15, rim: '#ffd08a' });
      // the team sat along the ledge, looking out at the sun (seen from behind)
      const spots = [[200, 178], [232, 178], [168, 178], [262, 178]];
      team.slice(0, 4).forEach((dex, i) => {
        const [x, foot] = spots[i];
        drawMon(ctx, dex, i === 0 ? 4 : i % 2 ? 3 : 5, t + i * 0.41, x, foot, { tint: '#ff8a4a', alpha: 0.12, rim: '#ffd08a' });
      });
    },
  };
}

function campfire() {
  const rand = seeded(43);
  const stars = Array.from({ length: 140 }, () => ({ x: Math.floor(rand() * W), y: Math.floor(rand() * 120), p: Math.floor(rand() * 40), big: rand() < 0.08 }));
  const back = layer(W, H, (ctx) => {
    sky(ctx, W, 160, ['#04071a', '#081028', '#0c1838', '#122244', '#1a2c50']);
    // the Milky Way, a dithered band of faint stars across the sky
    for (let i = 0; i < 900; i++) {
      const u = rand();
      const x = Math.floor(u * W);
      const y = Math.floor(10 + u * 70 + (rand() - 0.5) * 30);
      ctx.fillStyle = rand() < 0.5 ? '#2a3a6a' : '#3a4a7a';
      ctx.fillRect(x, y, 1, 1);
    }
    ridge(ctx, W, 170, { base: 140, amp: 34, color: '#141c34', light: '#22305a', dark: '#0e1428', rand, peaks: 1.4 });
    ridge(ctx, W, 175, { base: 160, amp: 14, color: '#0e1a22', light: '#16262e', dark: '#0a141a', rand });
    treeline(ctx, W, 168, { color: '#0a1418', light: '#122028', rand, kind: 'fir', size: 14, gap: 5, jitter: 6 });
    // the meadow
    for (let y = 168; y < H; y++) for (let x = 0; x < W; x++) {
      ctx.fillStyle = bayer(x, y) < 0.15 ? '#1a2e1e' : '#122418';
      ctx.fillRect(x, y, 1, 1);
    }
    for (let i = 0; i < 160; i++) { // tufts of grass
      const x = Math.floor(rand() * W); const y = 170 + Math.floor(rand() * 46);
      ctx.fillStyle = '#1e3a24'; ctx.fillRect(x, y - 2, 1, 3); ctx.fillRect(x + 1, y - 1, 1, 2);
    }
    // a tent
    for (let i = 0; i < 30; i++) {
      ctx.fillStyle = '#3a4a6a'; ctx.fillRect(70 - i, 160 + i * 0.5 | 0, i, 1);
      ctx.fillStyle = '#c8804a'; ctx.fillRect(70, 160 + i * 0.5 | 0, Math.round(i * 0.9), 1); // the side the fire lights
    }
    ctx.fillStyle = '#1a1424'; for (let i = 0; i < 10; i++) ctx.fillRect(68, 165 + i, 4 - Math.floor(i / 4), 1);
    // logs round the fire
    ctx.fillStyle = '#4a2a1a'; ctx.fillRect(184, 184, 16, 3); ctx.fillRect(188, 182, 9, 2);
    ctx.fillStyle = '#7a4a2a'; ctx.fillRect(184, 184, 16, 1);
  });
  const flies = drifters(rand, 16, [20, 120, W - 20, 200]);
  const FLAMES = [
    ['..1..', '.121.', '.121.', '12321', '12321', '23332'],
    ['.1...', '.12..', '.121.', '1221.', '12321', '23332'],
    ['...1.', '..21.', '.121.', '.1221', '12321', '23332'],
  ];
  const FLAME_COLORS = { 1: '#ff6a20', 2: '#ffb040', 3: '#ffe8a0' };
  return {
    name: 'Campfire on Route 1',
    back,
    draw(ctx, t, team) {
      const step = Math.floor(t * STEPS);
      ctx.drawImage(back, 0, 0);
      for (const s of stars) {
        if ((step + s.p) % 46 < 3) continue; // a twinkle
        ctx.fillStyle = s.big ? '#ffffff' : '#c8d0f0';
        ctx.fillRect(s.x, s.y, 1, 1);
        if (s.big && (step + s.p) % 46 === 4) { ctx.fillRect(s.x - 1, s.y, 3, 1); ctx.fillRect(s.x, s.y - 1, 1, 3); }
      }
      // the fire's light breathes
      const k = [0, 1, 2, 1, 0, 1][step % 6];
      glow(ctx, 192, 182, 70 + k * 4, '#ff8a3a', 0.32, 6);
      // the night's own visitors: an Oddish by the tent, a Hoothoot on a stump, a Sentret peeking
      ctx.fillStyle = '#3a2a1a'; ctx.fillRect(316, 176, 12, 10); ctx.fillStyle = '#5a3a24'; ctx.fillRect(316, 176, 12, 2);
      drawMon(ctx, '0163', 6, t + 0.3, 322, 177, { tint: '#1a2a5a', alpha: 0.35, rim: '#ffb060' });
      drawMon(ctx, '0043', 2, t + 0.9, 96, 192, { tint: '#1a2a5a', alpha: 0.3, rim: '#ffb060' });
      drawMon(ctx, '0161', 6, t + 1.3, 300, 204, { tint: '#1a2a5a', alpha: 0.32, rim: '#ffb060' });
      // the team round the fire, faces lit on the side towards it
      const spots = [[150, 188, 2], [234, 188, 6], [122, 196, 1], [262, 196, 7]];
      team.slice(0, 4).forEach((dex, i) => {
        const [x, foot, row] = spots[i];
        drawMon(ctx, dex, row, t + i * 0.43, x, foot, { tint: '#1a2a5a', alpha: 0.28, rim: '#ffb060' });
      });
      // the flame
      const flame = FLAMES[step % 3];
      flame.forEach((rowText, y) => [...rowText].forEach((ch, x) => {
        if (ch === '.') return;
        ctx.fillStyle = FLAME_COLORS[ch];
        ctx.fillRect(186 + x * 2 + 1, 170 + y * 2, 2, 2);
      }));
      // sparks and smoke going up
      for (let i = 0; i < 6; i++) {
        const age = (t * 0.6 + i / 6) % 1;
        ctx.fillStyle = age < 0.5 ? '#ffd060' : '#ff8a3a';
        if (age < 0.7) ctx.fillRect(Math.round(192 + Math.sin(age * 9 + i) * 4), Math.round(168 - age * 50), 1, 1);
        ctx.save();
        ctx.globalAlpha = 0.18 * (1 - age);
        disc(ctx, Math.round(193 + age * 10), Math.round(160 - age * 60), Math.round(2 + age * 5), '#6a7088');
        ctx.restore();
      }
      // fireflies
      for (const f of flies) {
        if ((step + Math.floor(f.p * 10)) % 30 > 18) continue;
        const x = Math.round(f.x + Math.sin(t * f.s + f.p) * 10);
        const y = Math.round(f.y + Math.cos(t * f.s * 0.8 + f.p) * 6);
        glow(ctx, x, y, 3, '#c8ff6a', 0.4, 2);
        ctx.fillStyle = '#eaff9a'; ctx.fillRect(x, y, 1, 1);
      }
    },
  };
}

function harbour() {
  const rand = seeded(61);
  const stars = Array.from({ length: 90 }, () => ({ x: Math.floor(rand() * W), y: Math.floor(rand() * 100), p: Math.floor(rand() * 50) }));
  const lights = [];
  const back = layer(W, H, (ctx) => {
    sky(ctx, W, 150, ['#050a1e', '#091230', '#0d1a40', '#14244e', '#1c2e5a', '#263a66']);
    glow(ctx, 296, 46, 30, '#9ab4ff', 0.3, 5);
    disc(ctx, 296, 46, 11, '#eef2ff');
    disc(ctx, 299, 43, 3, '#d0dcf4'); disc(ctx, 292, 50, 2, '#d0dcf4');
    // the town across the bay, its lights along the water
    for (let x = 150; x < W; x += 6 + Math.floor(rand() * 8)) {
      const w = 6 + Math.floor(rand() * 10);
      const top = 128 + Math.floor(rand() * 18);
      ctx.fillStyle = '#121a34'; ctx.fillRect(x, top, w, 150 - top);
      for (let y = top + 2; y < 148; y += 3) for (let i = x + 1; i < x + w - 1; i += 2) if (rand() < 0.25) lights.push([i, y]);
    }
    // the lighthouse on its rocks
    ctx.fillStyle = '#10182c'; for (let i = 0; i < 10; i++) ctx.fillRect(330 - i * 3, 150 - i, 40 + i * 6, 1);
    for (let i = 0; i < 40; i++) { ctx.fillStyle = Math.floor(i / 5) % 2 ? '#c8c4d8' : '#a83a4a'; ctx.fillRect(345 + Math.floor(i / 14), 140 - i, 7 - Math.floor(i / 10), 1); }
    ctx.fillStyle = '#1a2238'; ctx.fillRect(344, 96, 10, 4);
    // the sea
    for (let y = 150; y < H; y++) {
      const k = (y - 150) / (H - 150);
      for (let x = 0; x < W; x++) {
        ctx.fillStyle = k > bayer(x, y) * 0.9 + 0.05 ? '#0a1430' : '#111e40';
        ctx.fillRect(x, y, 1, 1);
      }
    }
    // the pier: planks, posts down into the water
    ctx.fillStyle = '#3a2a22'; ctx.fillRect(0, 176, 250, 10);
    for (let x = 0; x < 250; x += 6) { ctx.fillStyle = '#2a1e18'; ctx.fillRect(x, 176, 1, 10); }
    ctx.fillStyle = '#6a4a36'; ctx.fillRect(0, 176, 250, 1);
    for (let x = 6; x < 250; x += 30) { ctx.fillStyle = '#2a1e18'; ctx.fillRect(x, 186, 3, 26); }
    for (const x of [40, 130, 220]) { ctx.fillStyle = '#1e1612'; ctx.fillRect(x, 150, 2, 26); ctx.fillRect(x - 2, 148, 6, 3); }
  });
  const glints = Array.from({ length: 70 }, () => ({ x: Math.floor(rand() * W), y: 152 + Math.floor(rand() * 60), p: Math.floor(rand() * 30) }));
  return {
    name: 'Harbour at midnight',
    back,
    draw(ctx, t, team) {
      const step = Math.floor(t * STEPS);
      ctx.drawImage(back, 0, 0);
      for (const s of stars) if ((step + s.p) % 50 > 2) { ctx.fillStyle = '#c8d4f4'; ctx.fillRect(s.x, s.y, 1, 1); }
      for (const [i, [x, y]] of lights.entries()) if ((step + i * 13) % 160 > 3) { ctx.fillStyle = i % 5 ? '#ffd27a' : '#9ae0ff'; ctx.fillRect(x, y, 1, 1); }
      // the moon's road across the water
      for (let y = 152; y < H; y += 2) {
        const half = 3 + Math.floor((y - 150) / 10);
        const wob = Math.round(Math.sin(t * 2 + y * 0.8) * 2);
        ctx.fillStyle = (y + step) % 6 < 3 ? '#c8d4ff' : '#7a8ac8';
        ctx.fillRect(296 - half + wob, y, half * 2 - ((y + step) % 4), 1);
      }
      ctx.fillStyle = '#4a5a9a';
      for (const g of glints) if ((step + g.p) % 30 < 3) ctx.fillRect(g.x, g.y, 2 + ((step + g.p) % 2), 1);
      // the lighthouse beam sweeps
      const a = Math.PI + Math.sin(t * 0.5) * 0.9;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.1;
      ctx.fillStyle = '#fff0b0';
      ctx.beginPath();
      ctx.moveTo(349, 98);
      ctx.lineTo(349 + Math.cos(a - 0.05) * 170, 98 + Math.sin(a - 0.05) * 170 * 0.25);
      ctx.lineTo(349 + Math.cos(a + 0.05) * 170, 98 + Math.sin(a + 0.05) * 170 * 0.25);
      ctx.fill();
      ctx.restore();
      ctx.fillStyle = '#fff4c0'; ctx.fillRect(347, 97, 4, 2);
      // lanterns on the posts, flickering
      for (const [i, x] of [40, 130, 220].entries()) {
        const k = (step + i * 5) % 17 === 0 ? 0.2 : 0.36;
        glow(ctx, x + 1, 146, 16, '#ffc060', k, 4);
        ctx.fillStyle = '#ffe2a0'; ctx.fillRect(x, 145, 3, 3);
      }
      // a little boat bobbing by the pier
      const bob = Math.round(Math.sin(t * 1.6));
      ctx.fillStyle = '#5a3a2a'; ctx.fillRect(334, 196 + bob, 30, 4); ctx.fillRect(336, 200 + bob, 26, 2);
      ctx.fillStyle = '#c8c0b0'; ctx.fillRect(348, 178 + bob, 1, 18);
      for (let i = 0; i < 14; i++) { ctx.fillStyle = '#e8e0d0'; ctx.fillRect(349, 180 + i + bob, Math.floor(i / 2), 1); }
      // a Lapras out on the moonlit water, the sea lapping over its lower half
      drawMon(ctx, '0131', 6, t, 262, 178 + bob, { tint: '#16285a', alpha: 0.35, rim: '#c8d4ff' });
      ctx.fillStyle = '#0d1838'; ctx.fillRect(244, 173 + bob, 36, 8);
      ctx.fillStyle = '#7a8ac8'; for (let x = 246; x < 280; x += 3) if ((x + step) % 5 < 2) ctx.fillRect(x, 173 + bob, 2, 1);
      drawMon(ctx, '0060', 1, t + 0.6, 22, 177, { tint: '#16285a', alpha: 0.3, rim: '#ffc060' });
      // the team on the pier, watching the water
      const spots = [[120, 177], [150, 177], [92, 177], [178, 177]];
      team.slice(0, 4).forEach((dex, i) => {
        const [x, foot] = spots[i];
        drawMon(ctx, dex, i === 0 ? 0 : i % 2 ? 1 : 7, t + i * 0.39, x, foot, { tint: '#16285a', alpha: 0.3, rim: '#c8d4ff' });
      });
    },
  };
}

const SCENES = [celadon, rooftop, campfire, harbour];
export const SCENE_NAMES = ['Celadon after rain', 'Rooftop at sunset', 'Campfire on Route 1', 'Harbour at midnight'];
const made = [];
const sceneAt = (i) => (made[i] ??= SCENES[i]());

let current = 0; // kept while the game runs, so coming back to the menu keeps the scene
export const currentScene = () => current;

// Plays the scenes into a canvas (W x H) for as long as it is on the page. team: dex numbers.
// Returns { go(index), next(step) } for the arrows. onChange(index) is told whenever it changes.
export function playScenes(canvas, team, onChange = () => {}) {
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const fade = layer(W, H);
  const fctx = fade.getContext('2d');
  let from = null; // the scene being left, and when the change began
  let changed = performance.now();
  const began = performance.now();
  const HOLD = 22; // seconds on each scene
  function go(index) {
    const next = ((index % SCENES.length) + SCENES.length) % SCENES.length;
    if (next === current) return;
    from = { index: current, at: performance.now() };
    current = next;
    changed = performance.now();
    onChange(current);
  }
  let shown = -1;
  let seen = false;
  const frame = (now) => {
    if (canvas.isConnected) seen = true;
    else if (seen) return;
    requestAnimationFrame(frame);
    if (!still && (now - changed) / 1000 > HOLD) go(current + 1);
    const t = still ? 0 : (now - began) / 1000;
    const step = Math.floor(t * STEPS);
    if (step === shown && !from) return;
    shown = step;
    const time = step / STEPS;
    sceneAt(current).draw(ctx, time, team);
    if (from) {
      // a dithered dissolve over 0.8 s: the old scene's pixels drop out in Bayer order
      const k = (now - from.at) / 800;
      if (k >= 1) from = null;
      else {
        sceneAt(from.index).draw(fctx, time, team);
        const image = fctx.getImageData(0, 0, W, H);
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (bayer(x >> 1, y >> 1) < k) image.data[(y * W + x) * 4 + 3] = 0;
        fctx.putImageData(image, 0, 0);
        ctx.drawImage(fade, 0, 0);
      }
    }
  };
  requestAnimationFrame(frame);
  const render = (index, t = 0) => sceneAt(index).draw(ctx, Math.floor(t * STEPS) / STEPS, team);
  canvas.scenes = { go, render };
  return { go, next: (d = 1) => go(current + d), render };
}
