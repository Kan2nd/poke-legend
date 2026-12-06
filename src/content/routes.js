// The roads through a level. Every field is a shape drawn round its road: where the road touches
// the edge of the picture there is an opening (left, right, top or bottom). The four places of a
// level are one route: you leave by one opening and come into the next place by the opposite one.
// Enemies only ever walk in by an opening you did not come in by.
//
//   =  road      1 2  back left, back right      3 4  front left, front right
//   .  clear ground     r  breakable
//
// What the numbered corners hold is the big zone's choice (see `dress` in scenes.js).
import { SQUARE } from './themes.js';
import { FORMATION } from './battle.js';

export const SHAPES = {
  // left to right, swinging up and over the middle
  road: { map: [
    '1111111..2222222',
    '1111111..2222222',
    '...==========...',
    '...==========...',
    '=====......=====',
    '=====......=====',
    '.rr..........rr.',
    '.33333....44444.',
    '.33333....44444.',
    '.33333....44444.',
  ] },
  // left, turning up
  bendUp: { map: [
    '111111111==22222',
    '111111111==22222',
    '111111...==..222',
    '.........==.....',
    '===========.....',
    '===========.....',
    '.rr..........rr.',
    '.33333....44444.',
    '.33333....44444.',
    '.33333....44444.',
  ] },
  // left, turning down
  bendDown: { map: [
    '1111111..2222222',
    '1111111..2222222',
    '1111111..2222222',
    '.rr..........rr.',
    '===========.....',
    '===========.....',
    '.........==.....',
    '.33333...==4444.',
    '.33333...==4444.',
    '.33333...==4444.',
  ] },
  // bottom to top, with a dog-leg
  climb: { map: [
    '1111111..==22222',
    '1111111..==22222',
    '1111111..==22222',
    '.....======.....',
    '.....======.....',
    '.....==......rr.',
    '.rr..==.........',
    '33...==...444444',
    '33...==...444444',
    '33...==...444444',
  ] },
  // a road across, with a trail off to the top
  teeTop: { map: [
    '1111111==2222222',
    '1111111==2222222',
    '11111..==..22222',
    '.......==.......',
    '================',
    '================',
    '.rr..........rr.',
    '.33333....44444.',
    '.33333....44444.',
    '.33333....44444.',
  ] },
  // a road across, with a trail off to the bottom
  teeBottom: { map: [
    '1111111..2222222',
    '1111111..2222222',
    '1111111..2222222',
    '.rr..........rr.',
    '================',
    '================',
    '.......==.......',
    '.3333..==..4444.',
    '.3333..==..4444.',
    '.3333..==..4444.',
  ] },
  // top to bottom, with a trail off to one side
  teeSide: { map: [
    '1111111==..22222',
    '1111111==..22222',
    '11111..==..22222',
    '.rr....==....rr.',
    '=========.......',
    '=========.......',
    '.......==.......',
    '.3333..==..44444',
    '.3333..==..44444',
    '.3333..==..44444',
  ] },
  // left to right close under the back: a shallow strip behind, wide open ground in front
  highRoad: { map: [
    '1111111..2222222',
    '1111111..2222222',
    '================',
    '================',
    '................',
    '.rr..........rr.',
    '.333333..444444.',
    '.333333..444444.',
    '.333333..444444.',
    '.333333..444444.',
  ] },
  // left to right along the front, with deep corners behind (a lake, a meadow, a shelf)
  lowRoad: { map: [
    '1111111..2222222',
    '1111111..2222222',
    '1111111..2222222',
    '1111111..2222222',
    '.rr..........rr.',
    '................',
    '================',
    '================',
    '..333333..444444',
    '..333333..444444',
  ] },
  // left to right in a zigzag: down, along the front, and back up
  zigzag: { map: [
    '....1111..222...',
    '....1111..222...',
    '======......====',
    '======......====',
    '....==......==..',
    '.rr.==..rr..==..',
    '....==========..',
    '....==========..',
    '33.........44444',
    '33.........44444',
  ] },
  // top to bottom with a jog to one side half way
  jog: { map: [
    '111111==.2222222',
    '111111==.2222222',
    '111111==........',
    '......======....',
    '.rr...======..rr',
    '..........==....',
    '33333.....==.444',
    '33333.....==.444',
    '33333.....==.444',
    '33333.....==.444',
  ] },
  // where the boss waits: a court with a road in from every side
  court: { boss: true, map: [
    '1111111==2222222',
    '11111..==..22222',
    '.......==.......',
    '.rr..======..rr.',
    '================',
    '================',
    '.....======.....',
    '.......==.......',
    '.33....==....44.',
    '333....==....444',
  ] },
};

const sailboat = (column, row) => ['sailboat', column, row];
const posts = (row, ...columns) => columns.map((column) => ['bollard', column, row]);

// A port is paved streets and stone quays with water in front: drawn out in full, nothing to fill
// in. `fixed` are the lamps, mooring posts and boats, [name, column from the middle, row].
export const PORT_SHAPES = {
  street: {
    map: [
      '................',
      '................',
      '================',
      '================',
      '................',
      '.rr..........rr.',
      '................',
      'wwww....wwww....',
      'wwww....wwww....',
      'wwww....wwww....',
    ],
    fixed: [['lamp', -3, -4.5], ['lamp', 3, -4.5], sailboat(-6, 3.8), sailboat(2, 3.8), ...posts(1.5, -6, -2, 2, 6)],
  },
  corner: {
    map: [
      '.......==.......',
      '.......==.......',
      '=========.......',
      '=========.......',
      '................',
      '.rr..........rr.',
      '................',
      'wwbbwwwwwwwwbbww',
      'wwbbwwwwwwwwbbww',
      '................',
    ],
    fixed: [['lamp', -3, -4.5], ['lamp', 3, -4.5], sailboat(-2, 2.7), sailboat(2, 2.7), ...posts(1.5, -7, -3, 3, 7)],
  },
  pier: {
    map: [
      '................',
      '................',
      '================',
      '================',
      '.......==.......',
      '.rr....==....rr.',
      '.......==.......',
      'wwwwwww==wwwwwww',
      'wwwwwww==wwwwwww',
      'wwwwwww==wwwwwww',
    ],
    fixed: [['lamp', -3, -4.5], ['lamp', 3, -4.5], sailboat(-5, 3.8), sailboat(5, 3.8), ...posts(1.5, -6, -3, 3, 6)],
  },
  market: {
    map: [
      '.......==.......',
      '....S..==..S....',
      '=========.......',
      '=========.......',
      '.......==.......',
      '.rr....==....rr.',
      '.......==.......',
      '....S..==..S....',
      '.......==.......',
      'wwwwwww==wwwwwww',
    ],
    fixed: [['portFruit', -4, -4], ['portGreens', 4, -4], ['portCrate', -6, -4], ['portCrate', 6, -4], ...posts(3.5, -6, -2.5, 2.5, 6)],
  },
  quay: {
    boss: true,
    map: [
      '.......==.......',
      '.......==.......',
      '================',
      '================',
      '.......==.......',
      '.rr....==....rr.',
      '.......==.......',
      'wwwwwww==wwwwwww',
      'wwwwwww==wwwwwww',
      'wwwwwww==wwwwwww',
    ],
    fixed: [['lamp', -3, -4.5], ['lamp', 3, -4.5], sailboat(-5, 3.8), sailboat(5, 3.8), ...posts(1.5, -6, -3, 3, 6)],
  },
};

export const OPPOSITE = { W: 'E', E: 'W', N: 'S', S: 'N' };
export const SIDE_NAMES = { W: 'left', E: 'right', N: 'top', S: 'bottom' };

// A level's route: the side you come into the first place by, then the side you leave each of
// the first three by.
export const ROUTES = [
  ['W', 'E', 'N', 'E'],
  ['W', 'N', 'E', 'S'],
  ['W', 'E', 'S', 'E'],
  ['S', 'N', 'N', 'E'],
  ['W', 'S', 'E', 'N'],
  ['S', 'N', 'W', 'N'],
  ['W', 'E', 'E', 'N'],
  ['N', 'S', 'W', 'S'],
];

// Where one place of a level is come into and left. The last has no way on.
export function routeOf(level, zone) {
  const [start, ...exits] = ROUTES[level % ROUTES.length];
  const place = zone % 4;
  return { entry: place ? OPPOSITE[exits[place - 1]] : start, exit: place < 3 ? exits[place] : null };
}

export const mirrored = (map) => map.map((row) => [...row].reverse().join('')
  .replace(/[1234]/g, (corner) => ({ 1: '2', 2: '1', 3: '4', 4: '3' })[corner]));

// Where the road of a map reaches its edges, in world units: { W: { side, x, z, half }, ... }
export function openingsOf(map) {
  const rows = map.length;
  const columns = map[0].length;
  const marked = (list) => list.map((ch, i) => (ch === '=' ? i : -1)).filter((i) => i >= 0);
  const sides = {
    W: marked(map.map((row) => row[0])),
    E: marked(map.map((row) => row[columns - 1])),
    N: marked([...map[0]]),
    S: marked([...map[rows - 1]]),
  };
  const out = {};
  for (const [side, list] of Object.entries(sides)) {
    if (!list.length) continue;
    const upright = side === 'W' || side === 'E';
    const middle = ((list[0] + list.at(-1) + 1) / 2 - (upright ? rows : columns) / 2) * SQUARE;
    const edge = ((side === 'W' || side === 'N' ? -1 : 1) * (upright ? columns : rows)) / 2 * SQUARE;
    out[side] = { side, x: upright ? edge : middle, z: upright ? middle : edge, half: (list.length * SQUARE) / 2 };
  }
  return out;
}

// The strip of ground a road runs on once it has left the field, widened by `pad`.
export function corridor({ side, x, z, half }, pad = 0) {
  const wide = half + pad;
  if (side === 'W') return { x0: -40, x1: x, z0: z - wide, z1: z + wide, side };
  if (side === 'E') return { x0: x, x1: 40, z0: z - wide, z1: z + wide, side };
  if (side === 'N') return { x0: x - wide, x1: x + wide, z0: -40, z1: z, side };
  return { x0: x - wide, x1: x + wide, z0: z, z1: 40, side };
}

// The shape for a place come into by `entry` and left by `exit` (none: the boss's). n picks
// among those that fit.
export function pickShape(shapes, entry, exit, n) {
  const all = Object.values(shapes).flatMap((shape) => {
    const turned = mirrored(shape.map);
    const same = turned.join() === shape.map.join();
    return (same ? [false] : [false, true]).map((mirror) => ({ shape, mirror, map: mirror ? turned : shape.map }));
  });
  const fits = all.filter(({ shape, map }) => {
    const open = openingsOf(map);
    return Boolean(shape.boss) === !exit && open[entry] && (!exit || open[exit]);
  });
  return fits[n % fits.length];
}

// ---- standing and walking by an opening -------------------------------------------------------

const INWARD = { W: [1, 0], E: [-1, 0], N: [0, 1], S: [0, -1] };

// A point `depth` into the field from an opening (below 0: out along the road), `across` off its middle.
export function along({ side, x, z }, depth, across = 0) {
  const [dx, dz] = INWARD[side];
  return { x: x + dx * depth + (dz ? across : 0), z: z + dz * depth + (dx ? across : 0) };
}

// Where the team's i-th Pokemon stands when it came in by this opening: FORMATION as it is for
// the left side, turned to face into the field for the others.
export function teamSpot(opening, i) {
  const [fx, fz] = FORMATION[i % FORMATION.length];
  const clamp = (v, limit) => Math.max(-limit, Math.min(limit, v));
  if (opening.side === 'W' || opening.side === 'E') {
    return [opening.side === 'W' ? fx : -fx, clamp(fz + opening.z * 0.5, 3.9)];
  }
  const back = -fx - 5; // how far behind the front one this one stands
  const x = clamp(opening.x + fz * 0.95, 7);
  return [x, opening.side === 'N' ? -(2.3 + back * 0.7) : 2.3 + back * 0.8];
}
