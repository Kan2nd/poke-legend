// What each big zone puts on its fields. The shape of a field comes from its road (routes.js);
// the zone says what fills the four corners beside it and what stands behind. The squares of a
// finished field are:
//
//   .  open ground     =  path            g  tall grass       *  flowers
//   w  water or lava   b  wooden planks   i  ice
//   L  raised ledge (from the back row down)    /  ramp up it (the row right under the ledge)
//   T  tree            r  breakable rock or bush            S  the zone's own solid thing
//
// corners: three ways to fill [back left, back right, front left, front right], used in turn.
//   ledge, grass, flowers, water, ice, trees (a line of them), rows (the zone's own things set
//   out in a line) or open. bridge: water comes right up to the road, which crosses it on planks.
//   floor: boards cover the ground beside the road.
// behind: things standing past the back of the field, [name from decor.js, column, row];
// columns run -8 (left) to 8 (right), rows count back from -5. Two for the places on the way and
// one where the boss waits (the harbours have one for each of the four places).
import { SQUARE, EDGE } from './themes.js';
import { SHAPES, PORT_SHAPES, routeOf, pickShape, openingsOf } from './routes.js';
import { DECOR, shapeOf } from './decor.js';

// A small random stream from a whole number (mulberry32): nearby seeds give unrelated streams.
const seeded = (seed) => {
  let t = seed >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
};

// The zone's own things (graves, statues, crystals) stand in one of these patterns, a different one
// from level to level: spaced singly, in pairs, or staggered over two rows. Never a tight even line.
const ROW_PATTERNS = [
  (i, j) => i % 3 === 1 && (j === 1 || j === 8),
  (i, j) => (i % 5 === 1 || i % 5 === 2) && (j === 1 || j === 8),
  (i, j) => (j === 1 && i % 4 === 1) || (j === 2 && i % 4 === 3) || (j === 8 && i % 4 === 2),
];

export const SCENES = {
  // Route 1: the road north from Pallet Town, one-way ledges and grass on both sides
  route1: {
    solid: 'bush',
    corners: [
      ['ledge', 'ledge', 'grass', 'grass'],
      ['grass', 'flowers', 'flowers', 'grass'],
      ['ledge', 'grass', 'flowers', 'grass'],
    ],
    behind: [
      [['lab', -4.5, -6], ['fence', -1.5, -5.6], ['fence', 1.5, -5.6], ['sign', 3.5, -5.4]],
      [['house', -5.5, -6], ['greenHouse', 4, -6], ['fence', -1, -5.6], ['sign', 1.2, -5.4]],
      [['house', -5, -6], ['sign', 4.5, -5.4]],
      [['greenHouse', 4.5, -6], ['bush', -3.5, -5.5], ['bush', -6, -5.5]],
      [['mart', 4.5, -6], ['center', -4.5, -6], ['fence', -0.5, -5.6], ['fence', 0.5, -5.6]],
    ],
  },
  // Viridian Forest: narrow ways between the trunks, grass in the hollows
  'viridian-forest': {
    solid: 'bush',
    treeWidth: 3,
    corners: [
      ['trees', 'trees', 'grass', 'flowers'],
      ['grass', 'trees', 'flowers', 'grass'],
      ['trees', 'grass', 'grass', 'flowers'],
    ],
    behind: [
      [['sign', -3, -5.4], ['bush', 2, -5.5]],
      [['sign', 3, -5.4]],
      [['bush', -4.5, -5.5], ['sign', 4, -5.4]],
      [['shrine', 0, -5.8], ['bush', -2, -5.5], ['bush', 2, -5.5]],
    ],
  },
  // Mt. Moon: rock shelves with steps, fallen stones, moonlit crystals
  'mt-moon': {
    solid: 'crystal',
    corners: [
      ['ledge', 'ledge', 'water', 'rows'],
      ['ledge', 'rows', 'rows', 'water'],
      ['rows', 'ledge', 'water', 'water'],
    ],
    behind: [
      [['cavemouth', -4.5, -5.8], ['crystal', 4, -5.6]],
      [['crystal', -5, -5.6], ['crystal', 1.5, -5.6], ['cavemouth', 5, -5.8]],
      [['cavemouth', 0.5, -5.8]],
      [['crystal', -6, -5.6], ['crystal', -4.5, -5.6], ['statue', 5, -5.8]],
      [['crystal', -3, -5.6], ['statue', 0, -5.8], ['crystal', 3, -5.6]],
    ],
  },
  // Cerulean Cape: Nugget Bridge over the river, then the beach by the sea cottage
  'cerulean-cape': {
    solid: 'posts',
    corners: [
      { put: ['water', 'water', 'water', 'water'], bridge: true },
      ['grass', 'water', 'grass', 'water'],
      ['flowers', 'grass', 'water', 'water'],
    ],
    behind: [
      [['fence', -5, -5.5], ['fence', 5, -5.5], ['sign', 3, -5.4]],
      [['slateHouse', -4, -6], ['fence', -0.5, -5.6], ['sign', 1.5, -5.4]],
      [['slateHouse', 4.5, -6], ['bush', -4, -5.5]],
      [['greenHouse', 0, -6.2], ['fence', -4, -5.6], ['fence', 4, -5.6], ['bush', -6.5, -5.5], ['bush', 6.5, -5.5]],
    ],
  },
  // Vermilion Harbor: the piers, the market, and the ship at the quay
  'vermilion-harbor': {
    solid: 'portCrates', shapes: PORT_SHAPES,
    behind: [
      [['portShop', -5.5, -6], ['portLong', 5, -6]],
      [['portMart', -5, -6], ['portCenter', 5, -6]],
      [['portStall', -5.5, -5.8], ['portHouse', 0, -6], ['portStall', 5.5, -5.8]],
      [['portLong', -6.5, -6], ['ship', 3.5, -6.2]],
    ],
    behindSplit: [
      [['portShop', -5.5, -6], ['portHouse', 5, -6]],
      [['portMart', -5.5, -6], ['portCenter', 5.5, -6]],
      [['portHouse', -5.5, -6], ['portStall', 5, -5.8]],
      [['portLong', -6, -6], ['ship', 5.6, -6.2]],
    ],
  },
  // Pokemon Tower's grounds: rows of graves along a stone way
  'lavender-tower': {
    solid: 'grave',
    corners: [
      ['rows', 'rows', 'rows', 'rows'],
      ['rows', 'rows', 'grass', 'rows'],
      ['ledge', 'ledge', 'rows', 'rows'],
    ],
    behind: [
      [['grave', -5, -5.6], ['tower', 0, -6], ['grave', 5, -5.6]],
      [['purpleHouse', -4.5, -6], ['sign', -1, -5.4], ['tower', 3.5, -6]],
      [['grave', -6, -5.6], ['grave', -3.5, -5.6], ['purpleHouse', 4, -6]],
      [['tower', -4, -6], ['grave', 3, -5.6], ['grave', 5.5, -5.6]],
      [['grave', -5, -5.6], ['grave', -3, -5.6], ['tower', 0.5, -6], ['grave', 4, -5.6], ['grave', 6, -5.6]],
    ],
  },
  // Cinnabar: lava runs between the rocks, crossed on cooled stone
  'cinnabar-volcano': {
    solid: 'crystal',
    corners: [
      ['ledge', 'ledge', 'water', 'water'],
      ['rows', 'water', 'water', 'rows'],
      ['water', 'ledge', 'rows', 'water'],
    ],
    behind: [
      [['gym', -4, -6.2], ['sign', -0.5, -5.4], ['crystal', 4, -5.6]],
      [['cavemouth', 0, -5.8], ['crystal', -4, -5.6], ['crystal', 4, -5.6]],
      [['crystal', -5, -5.6], ['cavemouth', 4.5, -5.8]],
      [['statue', -3.5, -5.8], ['cavemouth', 0, -5.8], ['statue', 3.5, -5.8]],
    ],
  },
  // Victory Road: terraces cut into the mountain, boulders, statues before the League
  'victory-road': {
    solid: 'statue',
    corners: [
      ['ledge', 'ledge', 'rows', 'rows'],
      ['ledge', 'rows', 'rows', 'open'],
      ['rows', 'ledge', 'open', 'rows'],
    ],
    behind: [
      [['statue', -5, -5.8], ['cavemouth', -1, -5.8], ['sign', 1.5, -5.4]],
      [['statue', -2, -5.8], ['statue', 2, -5.8]],
      [['cavemouth', 4, -5.8], ['statue', -4, -5.8]],
      [['statue', -5.5, -5.8], ['gym', 0, -6.2], ['statue', 5.5, -5.8]],
    ],
  },
  // Route 29: out of New Bark Town, fences, flowers and little ledges
  route29: {
    solid: 'vBush',
    corners: [
      ['flowers', 'grass', 'grass', 'flowers'],
      ['ledge', 'flowers', 'grass', 'flowers'],
      ['grass', 'ledge', 'flowers', 'grass'],
    ],
    behind: [
      [['vWide', -5, -6], ['vMailbox', -1, -5.6], ['vCottage', 5, -6]],
      [['vGable', -4.5, -6], ['vSign', 0, -5.4], ['vChimney', 5.5, -6]],
      [['vCottage', -5, -6], ['vPlanter', 0, -5.6], ['vGable', 4.5, -6]],
      [['vChimney', 4.5, -6], ['vFence', -1, -5.6], ['vSign', -5, -5.4]],
      [['vHall', 0, -6.2], ['vFence', -5, -5.6], ['vFence', 5, -5.6], ['vSign', -3, -5.4], ['vPlanter', 3, -5.6]],
    ],
  },
  // Union Cave: still pools where the Wooper play
  'union-cave': {
    solid: 'crystal',
    corners: [
      ['water', 'ledge', 'water', 'rows'],
      ['ledge', 'water', 'water', 'water'],
      ['ledge', 'ledge', 'rows', 'water'],
    ],
    behind: [
      [['crystal', -2, -5.6], ['cavemouth', 1, -5.8]],
      [['cavemouth', -4.5, -5.8], ['crystal', 2, -5.6]],
      [['statue', -3.5, -5.8], ['cavemouth', 3, -5.8]],
      [['crystal', -5, -5.6], ['statue', 0, -5.8], ['crystal', 5, -5.6]],
    ],
  },
  // Ilex Forest: dark woods round the shrine
  'ilex-forest': {
    solid: 'bush',
    treeWidth: 3,
    corners: [
      ['trees', 'grass', 'grass', 'flowers'],
      ['grass', 'trees', 'flowers', 'grass'],
      ['trees', 'trees', 'flowers', 'grass'],
    ],
    behind: [
      [['sign', 1, -5.4], ['bush', -2, -5.5]],
      [['bush', -3, -5.5], ['bush', 3, -5.5], ['sign', 0, -5.4]],
      [['bush', -5, -5.5], ['lamp', 0, -5.6], ['bush', 5, -5.5]],
      [['shrine', 0, -5.9], ['lamp', -3, -5.6], ['lamp', 3, -5.6]],
    ],
  },
  // Burned Tower: a charred floor, broken beams, the hole where the beasts slept
  'burned-tower': {
    solid: 'pillar',
    corners: [
      { put: ['rows', 'rows', 'rows', 'rows'], floor: true },
      { put: ['rows', 'ledge', 'open', 'rows'], floor: true },
      { put: ['ledge', 'rows', 'rows', 'open'], floor: true },
    ],
    behind: [
      [['pillar', -5, -5.6], ['pillar', -2, -5.6], ['pillar', 2, -5.6], ['pillar', 5, -5.6]],
      [['tower', 0, -6], ['pillar', -4.5, -5.6], ['pillar', 4.5, -5.6]],
      [['pillar', -5.5, -5.6], ['pillar', 5.5, -5.6]],
      [['pillar', -4.5, -5.6], ['tower', 0, -6], ['pillar', 4.5, -5.6]],
    ],
  },
  // Olivine Harbor: the quay under the lighthouse
  'olivine-harbor': {
    solid: 'portCrates', shapes: PORT_SHAPES,
    behind: [
      [['portCenter', -6, -6], ['portLong', 0.5, -6], ['lighthouse', 6.5, -5.8]],
      [['lighthouse', -6, -5.8], ['portShop', 4.5, -6]],
      [['portHouse', -5.5, -6], ['lighthouse', 0.5, -5.8], ['portMart', 6.5, -6]],
      [['portStall', -5.5, -5.8], ['lighthouse', 0, -5.8], ['portStall', 5.5, -5.8]],
    ],
    behindSplit: [
      [['portCenter', -5.5, -6], ['lighthouse', 5, -5.8]],
      [['lighthouse', -5, -5.8], ['portShop', 5.5, -6]],
      [['portHouse', -5.5, -6], ['portMart', 5.5, -6]],
      [['lighthouse', -5.5, -5.8], ['portHouse', 5, -6]],
    ],
  },
  // Lake of Rage: the shore round a great lake
  'lake-of-rage': {
    solid: 'posts',
    corners: [
      ['water', 'water', 'grass', 'grass'],
      ['water', 'water', 'water', 'grass'],
      ['water', 'water', 'grass', 'water'],
    ],
    behind: [
      [['slateHouse', -5.5, -6.3], ['sign', 5, -5.4]],
      [['fanClub', 0, -6.6], ['posts', -4, -5.6], ['posts', 4, -5.6]],
      [['posts', -5, -5.6], ['slateHouse', 4, -6.3]],
      [['posts', -6, -5.6], ['posts', 6, -5.6]],
    ],
  },
  // Ice Path: sheets of ice between frozen pillars
  'ice-path': {
    solid: 'icicle',
    corners: [
      ['ledge', 'ledge', 'ice', 'ice'],
      ['ice', 'ice', 'rows', 'rows'],
      ['rows', 'ledge', 'ice', 'water'],
    ],
    behind: [
      [['icicle', -4, -5.6], ['cavemouth', 0, -5.8], ['icicle', 4, -5.6]],
      [['icicle', -2.5, -5.6], ['icicle', 2.5, -5.6]],
      [['cavemouth', -4, -5.8], ['icicle', 3, -5.6]],
      [['icicle', -5, -5.6], ['statue', 0, -5.8], ['icicle', 5, -5.6]],
    ],
  },
  // Mt. Silver: high shelves of rock under an open sky
  'mt-silver': {
    solid: 'statue',
    corners: [
      ['ledge', 'ledge', 'rows', 'open'],
      ['ledge', 'rows', 'water', 'water'],
      ['ledge', 'ledge', 'rows', 'rows'],
    ],
    behind: [
      [['center', -5, -6.2], ['sign', -2, -5.4], ['cavemouth', 3, -5.8]],
      [['cavemouth', 0, -5.8], ['icicle', -3, -5.6], ['icicle', 3, -5.6]],
      [['cavemouth', -4.5, -5.8], ['statue', 3.5, -5.8]],
      [['statue', -4, -5.8], ['statue', 4, -5.8]],
    ],
  },
};

const COLS = 16;
const FIRST_COL = -8;
const FIRST_ROW = -5;
const centre = (i, j) => [(i + FIRST_COL + 0.5) * SQUARE, (j + FIRST_ROW + 0.5) * SQUARE];

// Joins the marked squares into as few rectangles as it can (runs of a row, then equal runs below).
function rects(map, mark) {
  const out = [];
  map.forEach((row, j) => {
    for (const run of row.matchAll(new RegExp(`${mark}+`, 'g'))) {
      const c0 = run.index + FIRST_COL;
      const c1 = c0 + run[0].length - 1;
      const above = out.find((r) => r[0] === c0 && r[2] === c1 && r[3] === j - 1 + FIRST_ROW);
      if (above) above[3]++;
      else out.push([c0, j + FIRST_ROW, c1, j + FIRST_ROW]);
    }
  });
  return out.map(([c0, r0, c1, r1]) => ({ x0: c0 * SQUARE, x1: (c1 + 1) * SQUARE, z0: r0 * SQUARE, z1: (r1 + 1) * SQUARE }));
}

// Every square of a kind, as "column,row" counted like the ground squares.
const squares = (map, mark) => new Set(map.flatMap((row, j) => [...row].map((ch, i) => (ch === mark ? `${i + FIRST_COL},${j + FIRST_ROW}` : null))).filter(Boolean));
const spots = (map, mark) => map.flatMap((row, j) => [...row].map((ch, i) => (ch === mark ? centre(i, j) : null)).filter(Boolean));

// The raised ground: columns whose ledge reaches the same row are one terrace.
function ledges(map) {
  const depth = Array.from({ length: COLS }, (_, i) => {
    let j = 0;
    while (j < map.length && map[j][i] === 'L') j++;
    return j;
  });
  const out = [];
  for (let i = 0; i < COLS; i++) {
    if (!depth[i]) continue;
    let end = i;
    while (end + 1 < COLS && depth[end + 1] === depth[i]) end++;
    const row = map[depth[i]] ?? '';
    const ramps = [...row.slice(i, end + 1).matchAll(/\/+/g)]
      .map((run) => [(i + run.index + FIRST_COL) * SQUARE, (i + run.index + run[0].length + FIRST_COL) * SQUARE]);
    out.push({ x0: (i + FIRST_COL) * SQUARE, x1: (end + 1 + FIRST_COL) * SQUARE, z0: FIRST_ROW * SQUARE - 2, z1: (depth[i] + FIRST_ROW) * SQUARE, ramps });
    i = end;
  }
  return out;
}

// One tree stands for each tree's width of marked squares (a forest tree is three wide); a
// group right under another is the same tree.
function treeSpots(map, width) {
  const out = [];
  const used = new Set();
  for (let j = map.length - 1; j >= 0; j--) {
    for (const run of map[j].matchAll(/T+/g)) {
      const count = Math.max(1, Math.floor(run[0].length / width));
      for (let n = 0; n < count; n++) {
        const middle = run.index + ((n + 0.5) * run[0].length) / count;
        const key = Math.round(middle);
        if (used.has(`${key},${j}`)) continue;
        used.add(`${key},${j - 1}`);
        out.push([(middle + FIRST_COL) * SQUARE, centre(0, j)[1]]);
      }
    }
  }
  return out;
}

// Whether a square of the field touches the road.
const byRoad = (map, i, j) => [-1, 0, 1].some((dj) => [-1, 0, 1].some((di) => map[j + dj]?.[i + di] === '='));

// A ledge is one straight shelf: it stops a square short of a road going out to the top, and
// where there is no such road it runs right across, so there is never a gap that leads nowhere.
function shelve(map, grid, put, bare) {
  const road = (i) => map[0][i] === '=' || map[1][i] === '=';
  const first = [...map[0]].indexOf('=');
  const middle = first < 0 ? COLS / 2 - 0.5 : first + 0.5;
  for (const j of [0, 1]) {
    for (let i = 0; i < COLS; i++) {
      if (map[j][i] === '=') continue;
      // with no road out to the top, a ledge on either side runs across both
      if (put.slice(0, 2).some((kind, side) => kind === 'ledge' && (first < 0 || side === (i < middle ? 0 : 1))) && !road(i - 1) && !road(i) && !road(i + 1)) grid[j][i] = 'L';
      else if (grid[j][i] === 'L') grid[j][i] = bare;
    }
  }
  // nothing is left clinging to the foot of the shelf
  for (let i = 0; i < COLS; i++) if (grid[1][i] === 'L' && 'gwiST'.includes(grid[2][i])) grid[2][i] = bare;
  // stairs: one up the middle of a short shelf, two on a long one, never down onto a road
  for (const run of grid[1].join('').matchAll(/L{4,}/g)) {
    const length = run[0].length;
    const wanted = length >= 12 ? [length / 4, (3 * length) / 4] : [length / 2];
    for (const at of wanted) {
      const free = Array.from({ length: length - 1 }, (_, n) => run.index + n)
        .filter((i) => grid[2][i] !== '=' && grid[2][i + 1] !== '=')
        .sort((a, b) => Math.abs(a - (run.index + at - 1)) - Math.abs(b - (run.index + at - 1)));
      if (free.length) grid[2][free[0]] = grid[2][free[0] + 1] = '/';
    }
  }
}

// Fills a shape's four corners the way the zone wants them. Things stand in lines and blocks,
// clear of the road; nothing is scattered.
export function dress(map, variant = [], seed = 0) {
  const { put = variant, bridge = false, floor = false } = variant;
  const pattern = ROW_PATTERNS[seed % ROW_PATTERNS.length];
  const bare = floor ? 'b' : '.';
  const grid = map.map((row, j) => [...row].map((ch, i) => {
    if (ch === '.') return bare;
    if (!/[1-4]/.test(ch)) return ch;
    const clear = !byRoad(map, i, j);
    switch (put[ch - 1]) {
      case 'ledge': return j <= 1 ? 'L' : bare;
      case 'grass': return 'g';
      case 'flowers': return '*';
      case 'ice': return 'i';
      case 'water': return bridge || clear ? 'w' : bare;
      case 'trees': return clear && j === 1 ? 'T' : bare; // never in front: it would cover the road
      case 'rows': return clear && pattern(i, j) ? 'S' : bare;
      default: return bare;
    }
  }));
  shelve(map, grid, put, bare);
  // the road crosses water on planks, its whole width at once
  if (bridge) {
    const wet = (i, j) => grid[j]?.[i] === 'w';
    const over = [];
    grid.forEach((row, j) => row.forEach((ch, i) => {
      const near = (di, dj) => wet(i + di, j + dj) || wet(i + 2 * di, j + 2 * dj);
      if (ch === '=' && ((near(-1, 0) && near(1, 0)) || (near(0, -1) && near(0, 1)))) over.push([i, j]);
    }));
    for (const [i, j] of over) grid[j][i] = 'b';
  }
  // tall grass is a patch, at least two squares deep: leftovers one square deep are mown
  const lone = (i, j) => grid[j][i] === 'g' && grid[j - 1]?.[i] !== 'g' && grid[j + 1]?.[i] !== 'g';
  grid.forEach((row, j) => row.forEach((ch, i) => { if (lone(i, j)) row[i] = bare; }));
  scatterRocks(grid, bare, seeded(seed * 131 + 7));
  return grid.map((row) => row.join(''));
}

// The breakable rocks and bushes a shape marks move to another open spot in the middle rows, a
// different one each level and place, so the same pair is not always in the same corner.
function scatterRocks(grid, bare, rand) {
  const pairs = [];
  grid.forEach((row, j) => row.forEach((ch, i) => {
    if (ch === 'r' && row[i - 1] !== 'r') pairs.push([i, j, row[i + 1] === 'r' ? 2 : 1]);
  }));
  const free = (i, j, n) => j >= 2 && j <= 7 && i >= 1 && i + n <= COLS - 1
    && Array.from({ length: n + 2 }, (_, k) => i - 1 + k).every((x) => [-1, 0, 1].every((d) => (grid[j + d]?.[x] ?? bare) === bare || (d !== 0 && grid[j + d]?.[x] !== 'r')))
    && Array.from({ length: n }, (_, k) => grid[j][i + k] === bare).every(Boolean);
  for (const [i0, j0, n] of pairs) {
    for (let k = 0; k < n; k++) grid[j0][i0 + k] = bare;
    const spots = [];
    for (let j = 2; j <= 7; j++) for (let i = 1; i < COLS - 1; i++) if (free(i, j, n)) spots.push([i, j]);
    const [i, j] = spots.length ? spots[Math.floor(rand() * spots.length)] : [i0, j0];
    for (let k = 0; k < n; k++) grid[j][i + k] = 'r';
  }
}

// Where the team comes in is always open ground, whatever the corner there holds.
function clearEntry(picture, shape, side) {
  const upright = side === 'W' || side === 'E';
  const edge = [...shape[side === 'N' ? 0 : shape.length - 1]];
  const middle = (edge.indexOf('=') + edge.lastIndexOf('=')) / 2;
  const near = (i, j) => (upright
    ? (side === 'W' ? i <= 3 : i >= COLS - 4) && j >= 2 && j <= 6
    : Math.abs(i - middle) <= 3.5 && (side === 'N' ? j <= 3 : j >= 6));
  // trees and the zone's own things also leave the row in front of a sideways entrance
  const crowded = (i, j) => upright && (side === 'W' ? i <= 3 : i >= COLS - 4) && j === 7;
  // Coming in from the top, a ledge in the way goes altogether, so no stump of one is left.
  const levelled = new Set();
  if (side === 'N') {
    for (const run of picture[1].matchAll(/L+/g)) {
      const columns = Array.from({ length: run[0].length }, (_, n) => run.index + n);
      if (columns.some((i) => near(i, 1))) columns.forEach((i) => levelled.add(i));
    }
  }
  return picture.map((row, j) => [...row].map((ch, i) => {
    if ((ch === 'L' || ch === '/') && levelled.has(i)) return '.';
    return (near(i, j) && 'wTSr'.includes(ch)) || (crowded(i, j) && 'TSr'.includes(ch)) ? '.' : ch;
  }).join(''));
}

// The layout the scenery and the battle read, from one finished picture. mirror turns what
// stands behind and the fixed things to match a mirrored one.
export function layoutFrom(picture, { solid, behind = [], fixed = [], treeWidth = 2 } = {}, mirror = false) {
  return {
    drawn: true,
    paths: squares(picture, '='),
    planks: squares(picture, 'b'),
    ice: squares(picture, 'i'),
    blooms: squares(picture, '\\*'),
    patches: rects(picture, 'g'),
    terraces: ledges(picture),
    pools: rects(picture, 'w'),
    trees: treeSpots(picture, treeWidth),
    blocks: spots(picture, 'r'),
    solids: spots(picture, 'S').map(([x, z]) => ({ x, z, name: solid })),
    // brought a little forward, so tall things show their roofs
    behind: behind.map(([name, c, r]) => ({ name, x: (mirror ? -c : c) * SQUARE, z: r * SQUARE + (r <= -5.8 ? 0.45 : 0) })),
    spots: EDGE,
    sign: null,
    fixed: fixed.map(([name, c, r]) => ({ name, x: (mirror ? -c : c) * SQUARE, z: r * SQUARE })),
  };
}

// A house, tower or cave mouth: something with a front that wants room before it.
export const isStructure = (name) => { const rows = shapeOf(name); return rows[0].length >= 3 && rows.length >= 2; };

// The back corner in front of a structure keeps no grass, pool, trees or rows of things.
function giveRoom(fill, behind) {
  if (!fill) return fill;
  const { put = fill, ...rest } = fill;
  const built = behind.filter((thing) => isStructure(thing.name));
  return { ...rest, put: put.map((kind, corner) => {
    if (corner > 1 || !built.some((thing) => (corner ? thing.x > -2 : thing.x < 2))) return kind;
    if (kind === 'grass') return 'flowers';
    return ['trees', 'rows', 'water', 'ice'].includes(kind) ? 'open' : kind;
  }) };
}

// A boat floats: it moves along until the water under it is as wide as it is, or stays away.
function moor(picture, [name, column, row]) {
  if (!DECOR[name].afloat) return [name, column, row];
  const wide = shapeOf(name)[0].length / 2 + 0.3; // clear of the stone edge
  const line = picture[Math.floor(row - FIRST_ROW)];
  const wet = (c) => {
    for (let i = Math.floor(c - wide - FIRST_COL); i <= Math.floor(c + wide - FIRST_COL); i++) if (line[i] !== 'w') return false;
    return true;
  };
  const outward = Math.sign(column) || 1;
  for (let step = 0; step <= 8; step++) {
    for (const c of [column + outward * step * 0.25, column - outward * step * 0.25]) if (wet(c)) return [name, c, row];
  }
  return null;
}

// The tutorial and the training ground: a big zone's first field with the road in from the left
// and out to the right, which is where their Pokemon, dummies and lessons are set out.
export function practiceLayout(areaId) {
  if (!SCENES[areaId]) return null;
  for (let step = 0; step < 8; step++) {
    const layout = sceneLayout(areaId, 0, step);
    if (layout.entry === 'W' && layout.exit === 'E') return layout;
  }
  return null;
}

// The field for one place of a level: a shape whose road joins the side you came in by to the
// side you leave by (routes.js), filled the zone's way. step is the level within the big zone.
export function sceneLayout(areaId, zone, step = 0) {
  const scene = SCENES[areaId];
  if (!scene) return null;
  const place = zone % 4;
  const shift = Object.keys(SCENES).indexOf(areaId);
  const { entry, exit } = routeOf(step + shift, place);
  const { shape, mirror, map } = pickShape(scene.shapes ?? SHAPES, entry, exit, step + place * 2 + shift);
  // The last of the lists is the boss's. A port with a road out to the top has its own, which
  // leave the middle clear for it.
  const openings = openingsOf(map);
  const backs = (openings.N && scene.behindSplit) || scene.behind;
  const back = backs[exit ? (place + step) % (backs.length - 1) : backs.length - 1];
  const standing = back.map(([name, c]) => ({ name, x: mirror ? -c : c }));
  const fill = giveRoom(scene.corners?.[(place + step) % scene.corners.length], standing);
  const picture = clearEntry(dress(map, fill, step * 5 + place * 3 + shift), map, entry);
  // boats are moored on the finished picture, as it is seen
  const fixed = (shape.fixed ?? []).map(([name, c, r]) => moor(picture, [name, mirror ? -c : c, r])).filter(Boolean)
    .map(([name, c, r]) => [name, mirror ? -c : c, r]);
  const layout = layoutFrom(picture, { ...scene, behind: back, fixed }, mirror);
  if (fill?.floor) {
    picture.forEach((row, j) => [...row].forEach((ch, i) => { if ('.Sr'.includes(ch)) layout.planks.add(`${i + FIRST_COL},${j + FIRST_ROW}`); }));
  }
  return { ...layout, picture, entry, exit, openings };
}
