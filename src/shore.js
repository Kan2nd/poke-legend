// Water and lava as FireRed draws them against land: a rim of brown rock with deep water in its
// shade along the top and the sides, a thin lip on the land below. Waves flow, foam washes
// along the shores and the water glints; lava creeps and bubbles.
// Lava and sheet ice are the same squares in other colours.
import { square } from './tiles.js';

// FireRed's general squares. The rim is part of the water square, except below the water,
// where it is the top of the land square.
const SQUARES = { nw: 290, n: 291, ne: 292, w: 298, mid: 299, e: 300, cornerNE: 304, cornerNW: 305, sw: 306, s: 307, se: 308 };
const ROCKS = [[272, 273, 280, 281], [459, 460, 467, 468]]; // a cluster of sea rocks, 2 x 2
const GRASS = ['#73cda4', '#41b48b', '#8bdebd'];
const WAVES = ['#4a94de', '#4a7bde']; // the colours of open water
const TONES = {
  water: {},
  lava: {
    '#4a7bde': '#d44408', '#4a94de': '#f47816', '#417bbd': '#b43006', '#3162b4': '#861c04',
    '#bd948b': '#8a4430', '#946a6a': '#62281c', '#7b4a4a': '#481a10', '#5a3941': '#2c0c06', '#dec5a4': '#b86a40',
  },
  ice: {
    '#4a7bde': '#a8d8f2', '#4a94de': '#c6eafc', '#417bbd': '#92c6e6', '#3162b4': '#84bade',
    '#bd948b': '#f0faff', '#946a6a': '#cce8f8', '#7b4a4a': '#94c0dc', '#5a3941': '#6a98ba', '#dec5a4': '#ffffff',
  },
};

const rgb = (hex) => parseInt(hex.slice(1), 16);
const blank = () => Object.assign(document.createElement('canvas'), { width: 16, height: 16 });

// A copy of a 16x16 picture with every pixel passed through change(colour): a new colour, or null to clear it.
function redraw(picture, change) {
  const copy = blank();
  const ctx = copy.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(picture, 0, 0);
  const image = ctx.getImageData(0, 0, 16, 16);
  for (let i = 0; i < image.data.length; i += 4) {
    if (!image.data[i + 3]) continue;
    const next = change((image.data[i] << 16) | (image.data[i + 1] << 8) | image.data[i + 2]);
    if (next === null) image.data[i + 3] = 0;
    else {
      image.data[i] = next >> 16;
      image.data[i + 1] = (next >> 8) & 255;
      image.data[i + 2] = next & 255;
    }
  }
  ctx.putImageData(image, 0, 0);
  return copy;
}

const cache = new Map();
// The pictures for one kind: the open surface, each shore's rim, and where each shore leaves land showing.
function pieces(kind) {
  if (cache.has(kind)) return cache.get(kind);
  const turned = new Map(Object.entries(TONES[kind]).map(([from, to]) => [rgb(from), rgb(to)]));
  const tone = (colour) => turned.get(colour) ?? colour;
  const grass = new Set(GRASS.map(rgb));
  const waves = new Set(WAVES.map(rgb));
  const raw = (number) => square(number, 'general');
  const rim = {};
  const land = {};
  for (const [name, number] of Object.entries(SQUARES)) {
    rim[name] = redraw(raw(number), (colour) => (grass.has(colour) || waves.has(colour) ? null : tone(colour)));
    land[name] = redraw(raw(number), (colour) => (grass.has(colour) ? colour : null));
  }
  const made = {
    mid: redraw(raw(SQUARES.mid), tone),
    rim,
    land,
    rocks: ROCKS.map((four) => four.map((number) => redraw(raw(number), (colour) => (waves.has(colour) ? null : colour)))),
  };
  cache.set(kind, made);
  return made;
}

// Paints the squares [column, row] of one kind ('water', 'lava' or 'ice') on the ground picture,
// with their shores. wet says what is not a shore. Returns { roll(seconds) }, which moves the
// waves along and says whether the picture changed.
// tint: a colour laid over the water (a cave's pools are dark, not the sky blue of a pond outside).
export function shoreArt({ ctx, water, wet, random, kind, under, rocky = () => false, tint = null }) {
  const art = pieces(kind);
  const cells = water.map(([c, r]) => {
    const n = !wet(c, r - 1);
    const w = !wet(c - 1, r);
    const e = !wet(c + 1, r);
    // [which shore, the part of its square to take: from x, how wide]
    const parts = [];
    if (w && e) parts.push([n ? 'nw' : 'w', 0, 8], [n ? 'ne' : 'e', 8, 8]);
    else if (w) parts.push([n ? 'nw' : 'w', 0, 16]);
    else if (e) parts.push([n ? 'ne' : 'e', 0, 16]);
    else if (n) parts.push(['n', 0, 16]);
    // a corner of land reaching in from above
    if (!n && !w && !wet(c - 1, r - 1)) parts.push(['cornerNW', 0, 8]);
    if (!n && !e && !wet(c + 1, r - 1)) parts.push(['cornerNE', 8, 8]);
    const shores = [n && 'n', !wet(c, r + 1) && 's', w && 'w', e && 'e'].filter(Boolean);
    return { c, r, parts, shores, rock: null };
  });
  const at = new Map(cells.map((cell) => [`${cell.c},${cell.r}`, cell]));
  // clusters of rock where there is water all round them
  for (const { c, r } of cells) {
    if (c % 2 || r % 2 || !rocky(c, r) || random() > 0.09) continue;
    const open = [-1, 0, 1, 2].every((dc) => [-1, 0, 1, 2].every((dr) => at.has(`${c + dc},${r + dr}`)));
    if (!open) continue;
    const kind = art.rocks[Math.floor(random() * art.rocks.length)];
    [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(([dc, dr], i) => { at.get(`${c + dc},${r + dr}`).rock = kind[i]; });
  }

  const tile = blank();
  const paint = tile.getContext('2d');
  // How fast each surface flows (squares of the picture per second), and how often it is redrawn.
  const flow = { water: { x: 7, y: 2.5, rate: 10 }, lava: { x: 3, y: 1.2, rate: 8 }, ice: null }[kind];
  // Each square keeps its own time for glints and bubbles, so they do not all flash together.
  const seed = (cell) => Math.abs((cell.c * 73 + cell.r * 151) % 97);
  function glints(cell, tick) {
    const own = seed(cell);
    const phase = (tick + own) % (kind === 'lava' ? 28 : 36);
    const x = 5 + (own % 6);
    const y = 5 + ((own >> 2) % 6);
    if (kind === 'water') {
      if (phase > 5 || own % 3) return;
      const reach = phase < 3 ? phase : 5 - phase; // grows, then fades
      paint.fillStyle = '#ffffff';
      paint.fillRect(x - reach, y, reach * 2 + 1, 1);
      if (reach > 1) paint.fillRect(x, y - 1, 1, 3);
      return;
    }
    if (own % 4 || phase > 11) return;
    // a bubble swells, then bursts
    if (phase < 9) {
      const size = 1 + Math.floor(phase / 3);
      paint.fillStyle = '#ffb040';
      paint.fillRect(x - size, y - size + 1, size * 2 + 1, size * 2 - 1);
      paint.fillRect(x - size + 1, y - size, size * 2 - 1, size * 2 + 1);
      paint.fillStyle = '#ffe890';
      paint.fillRect(x - size + 1, y - size + 1, Math.max(1, size - 1), Math.max(1, size - 1));
    } else {
      const out = phase - 6;
      paint.fillStyle = '#ffd060';
      for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) paint.fillRect(x + dx * out, y + dy * out, 2, 2);
    }
  }
  // A broken line of foam (or glow) that washes towards each shore and back.
  function foam(cell, tick) {
    if (!cell.shores.length) return;
    const wash = [0, 0, 1, 2, 2, 1][Math.floor(tick / 2 + cell.c + cell.r) % 6];
    paint.fillStyle = kind === 'lava' ? '#ffc040d0' : '#e8f6ffd8';
    for (const side of cell.shores) {
      for (let i = 0; i < 16; i++) {
        if ((i + Math.floor(tick / 2)) % 7 > 3) continue; // gaps, which travel along the line
        if (side === 'n') paint.fillRect(i, 7 - wash, 1, 1);
        else if (side === 's') paint.fillRect(i, 13 + wash, 1, 1);
        else if (side === 'w') paint.fillRect(7 - wash, i, 1, 1);
        else paint.fillRect(8 + wash, i, 1, 1);
      }
    }
  }
  function draw(cell, tick) {
    const t = flow ? tick / flow.rate : 0;
    const sx = Math.floor(t * (flow?.x ?? 0)) % 16;
    const sy = Math.floor(t * (flow?.y ?? 0)) % 16;
    paint.globalCompositeOperation = 'source-over';
    paint.clearRect(0, 0, 16, 16);
    for (const dx of [sx - 16, sx]) for (const dy of [sy - 16, sy]) paint.drawImage(art.mid, dx, dy);
    if (flow && !cell.rock) glints(cell, tick);
    paint.globalCompositeOperation = 'destination-out'; // the land outside a rounded rim
    for (const [name, x, width] of cell.parts) paint.drawImage(art.land[name], x, 0, width, 16, x, 0, width, 16);
    paint.globalCompositeOperation = 'source-over';
    for (const [name, x, width] of cell.parts) paint.drawImage(art.rim[name], x, 0, width, 16, x, 0, width, 16);
    if (cell.rock) paint.drawImage(cell.rock, 0, 0);
    if (flow) foam(cell, tick);
    if (tint) {
      paint.globalCompositeOperation = 'source-atop';
      paint.fillStyle = tint;
      paint.fillRect(0, 0, 16, 16);
      paint.globalCompositeOperation = 'source-over';
    }
    ctx.drawImage(under(), cell.c * 16, cell.r * 16);
    ctx.drawImage(tile, cell.c * 16, cell.r * 16);
  }
  for (const cell of cells) draw(cell, 0);

  // the lip along the top of the land below the water
  for (const { c, r } of cells) {
    if (wet(c, r + 1)) continue;
    const left = !wet(c - 1, r) && !wet(c - 1, r + 1);
    const right = !wet(c + 1, r) && !wet(c + 1, r + 1);
    const name = left ? 'sw' : right ? 'se' : 's';
    ctx.drawImage(art.rim[name], 0, 0, 16, 6, c * 16, (r + 1) * 16, 16, 6);
  }

  let shown = 0;
  return {
    roll(seconds) {
      const tick = flow ? Math.floor(seconds * flow.rate) : 0;
      if (tick === shown) return false; // (ice never moves)
      shown = tick;
      for (const cell of cells) draw(cell, tick);
      return true;
    },
  };
}
