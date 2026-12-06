// Scenery. Numbers are FireRed map squares (see tilesets.js). To make a new place, copy a
// theme, change its squares and light, and use its name as a level's `look`.
//
//   ground   plain squares, the first used most      path    3x3 block, or none
//   trail    where there is no path block: the colour a road is washed with
//   tall     tall grass square                       flowers squares and how often
//   wall     object repeated around the field        props   objects scattered at the layout's spots
//   water    rectangles [x0, z0, x1, z1] in world units, outside the field
//   ledgeHeight  raised ledges at the back of the field (see the layouts), and how high
//   cliff    colours of a ledge's face: [top edge, face, shade, crack]
//   pools    'water' or 'lava' to put the layouts' pools inside the field
//   trees    false to leave out the layouts' single trees
//   waterTint a colour laid over its pools (caves: dark water)
//   rim      small things in an uneven row along the sky line of an open field (horizon.js)

import { sheetSquare as at, sheetBlock } from './tilesets.js';

const SAND = [[211, 212, 213], [219, 220, 221], [227, 228, 229]];
const TREE = [[14, 15], [30, 31], [38, 39]];
const FOREST_TREE = [[648, 649, 650], [656, 657, 658], [664, 665, 666], [672, 673, 674], [675, 676, 677]]; // the last row is trunk and shade
const CAVE_PATH = [[641, 641, 641], [641, 641, 641], [641, 641, 641]];
const CAVE_MOUND = [[648, 649, 650], [656, 657, 658], [664, 665, 666]]; // dome and its rocky foot
const MOUND = [[104, 105, 106], [112, 113, 114], [120, 121, 122]];
const BUSH = [[5]];
const BOULDER = [[183]];

// Things in the field that block the way and can be smashed. hp grows with the level.
// picture: a FireRed object sprite (see objects.js); its later frames play as it breaks.
export const BREAKABLES = {
  portJar: { name: 'Jar', types: ['rock'], hp: 120, radius: 0.5, debris: 'rockBits', picture: 'portJar' },
  portCrate: { name: 'Crate', types: ['normal'], hp: 150, radius: 0.5, debris: 'rockBits', picture: 'portCrate' },
  villageRock: { name: 'Rock', types: ['rock'], hp: 140, radius: 0.5, debris: 'rockBits', picture: 'villageRock' },
  villageBush: { name: 'Shrub', types: ['grass'], hp: 80, radius: 0.45, debris: 'leaf', picture: 'villageBush' },
  rock: { name: 'Rock', types: ['rock'], hp: 140, radius: 0.5, debris: 'rockBits', picture: 'rock' },
  bush: { name: 'Small tree', types: ['grass'], hp: 80, radius: 0.45, debris: 'leaf', picture: 'tree' },
  post: { name: 'Boulder', types: ['rock'], hp: 170, radius: 0.5, debris: 'rockBits', picture: 'boulder' },
};
// What breaking one can give.
export const LOOT = { coins: [4, 10], potionChance: 0.15 };
// Standing in tall grass: share of damage still taken, and share of walking speed.
export const GRASS = { damage: 0.8, speed: 0.85 };

export const THEMES = {
  route: {
    pools: 'water', waterSquare: 299,
    ledgeHeight: 0.85, cliff: ['#f8e8a8', '#d8a050', '#a86a30', '#7a4a20'],
    ground: [1, 8, 9], path: SAND, tall: 13, flowers: [4], flowerRate: 0.025, ledge: [176, 177],
    wall: { rows: TREE }, sign: [[3]],
    breakables: [{ kind: 'rock', rows: BOULDER }, { kind: 'bush', rows: BUSH }],
    props: [{ rows: BUSH, count: 4, offset: 0 }],
    sky: '#a8dcff', light: '#ffffff', rim: [BUSH, BUSH, BUSH, BOULDER],
  },
  // Serene Village (see tilesets.js): a village style of its own, never mixed with FireRed's.
  // clean: its pictures are already cut out. tall: a drawn tuft, as the set has none.
  village: {
    set: 'serene', clean: true,
    pools: 'water', waterSquare: at(9, 5),
    ledgeHeight: 0.85, cliff: ['#d8c4a8', '#9c8474', '#6e5a56', '#473a42'],
    ground: [at(4, 1), at(4, 0)], tall: 'villageGrass',
    path: [[at(7, 3), at(7, 3), at(7, 3)], [at(10, 2), at(10, 2), at(10, 2)], [at(10, 2), at(10, 2), at(10, 2)]],
    flowers: [at(2, 13), at(2, 14)], flowerRate: 0.02, bloom: at(2, 14),
    planks: [[at(13, 4), at(13, 4), at(13, 4)], [at(13, 4), at(13, 4), at(13, 4)]],
    wall: { rows: sheetBlock(9, 12, 2, 3) }, sign: [[at(8, 13)]],
    breakables: [{ kind: 'villageRock', rows: [[at(1, 15)]] }, { kind: 'villageBush', rows: [[at(7, 12)]] }],
    props: [{ rows: [[at(7, 12)]], count: 4, offset: 0 }, { rows: sheetBlock(0, 16, 2, 2), count: 3, offset: 5 }],
    sky: '#a8dcff', light: '#ffffff', rim: [[[at(7, 12)]], [[at(7, 12)]], [[at(1, 15)]]],
  },
  forest: {
    pools: 'water', waterSquare: 299,
    ledgeHeight: 1.1, cliff: ['#b8d890', '#8a7048', '#5e4a30', '#3e3020'],
    set: 'viridian_forest', ground: [1, 8, 9], path: SAND, tall: 13, flowers: [4], flowerRate: 0.008,
    wall: { rows: FOREST_TREE, gap: 2.1 },
    breakables: [{ kind: 'bush', rows: BUSH }, { kind: 'bush', rows: BUSH }, { kind: 'rock', rows: BOULDER }],
    props: [{ rows: TREE, count: 5, offset: 1 }, { rows: BUSH, count: 4, offset: 4 }],
    sky: '#2f5a3a', light: '#c4e6b8', power: 1.7, indoor: true,
  },
  cave: {
    pools: 'water', waterSquare: 299,
    ledgeHeight: 1.3, cliff: ['#b0a8d8', '#7a6fa8', '#564c80', '#3a3260'],
    set: 'cave', ground: [641], behind: [641], pebbles: [642], trees: false, trail: '#e8d2a448',
    wall: { rows: CAVE_MOUND, gap: 2.3 },
    breakables: [{ kind: 'rock', rows: [[642]] }, { kind: 'rock', rows: [[643]] }],
    props: [{ rows: [[642]], count: 6, offset: 0 }, { rows: [[643]], count: 5, offset: 3 }],
    sky: '#140f1c', light: '#a9a4d8', power: 1.7, indoor: true, waterTint: '#22306a80', // dark still pools
  },
  cape: {
    pools: 'water',
    ground: [1, 8, 9], path: SAND, tall: 13, flowers: [4], flowerRate: 0.035,
    water: [[-30, -30, 30, -7.2], [11, 3, 30, 30]], waterSquare: 299,
    breakables: [{ kind: 'rock', rows: BOULDER }, { kind: 'bush', rows: BUSH }],
    wall: { rows: TREE, skip: 0.35 },
    props: [{ rows: BOULDER, count: 5, offset: 2 }, { rows: BUSH, count: 4, offset: 0 }],
    sky: '#8fd4ff', light: '#f2fbff', rim: [BUSH, BUSH, BOULDER],
  },
  harbor: {
    // A stone port, after Emerald's Slateport. quay: the water lies this far below the paving, with
    // a wall down to it and a white edge along the top. Nothing is scattered here: see scenes.js.
    set: 'em_slateport', quay: { depth: 0.55 },
    pools: 'water', waterSquare: 368,
    ground: [514], behind: [1, 514, 528, 529],
    path: [[529, 529, 529], [529, 529, 529], [529, 529, 529]],
    planks: [[514, 514, 514], [514, 514, 514]],
    water: [[-30, 5.33, 30, 30], [9.6, -4.27, 30, 30]],
    breakables: [{ kind: 'portJar', rows: [[524]] }, { kind: 'portCrate', rows: [[831]] }],
    wall: { rows: [[14, 15], [198, 199], [22, 23]], gap: 1.1 }, // a whole Slateport tree: crown, middle, trunk
    sky: '#79b8f0', light: '#f2f6ff', rim: [[[524]], [[831]], [[524]]],
  },
  tower: {
    pools: 'water', waterSquare: 299,
    ledgeHeight: 1.0, cliff: ['#d0c0f0', '#8a78b0', '#62528a', '#463a66'],
    ground: [1, 8, 9], path: SAND, flowers: [4], flowerRate: 0.003,
    wall: { rows: TREE, skip: 0.12 }, sign: [[3]], tall: 13,
    breakables: [{ kind: 'post', rows: [[236]] }, { kind: 'bush', rows: BUSH }],
    props: [{ rows: [[236]], count: 9, offset: 0 }, { rows: [[247]], count: 6, offset: 4 }],
    sky: '#3a2a5c', light: '#a990e0', power: 1.8, indoor: true, rim: [BUSH],
  },
  volcano: {
    ledgeHeight: 1.3, cliff: ['#ffb070', '#8a4a30', '#5e2a1a', '#3a1810'], pools: 'lava',
    set: 'mt_ember', ground: [641], behind: [641], pebbles: [642], trees: false, trail: '#1c080470',
    breakables: [{ kind: 'rock', rows: [[642]] }, { kind: 'rock', rows: [[643]] }],
    water: [[-30, -30, 30, -6.6], [-30, 7.4, 30, 30], [-30, -30, -12, 30], [12, -30, 30, 30], [-8.4, -6.6, -5, -5.4], [4.6, -6.6, 8.2, -5.4]], waterSquare: 299,
    wall: { rows: CAVE_MOUND, gap: 2.3, skip: 0.15 },
    props: [{ rows: [[642]], count: 6, offset: 1 }, { rows: [[643]], count: 5, offset: 4 }],
    sky: '#3a0d08', light: '#ff9a72', power: 1.75, indoor: true, rim: [[[642]], [[643]], [[642]]],
  },
  // the cave under a cold blue light
  ice: {
    pools: 'water', waterSquare: 299,
    ledgeHeight: 1.3, cliff: ['#f0fcff', '#a8d8f0', '#74acd0', '#4a7ea8'],
    set: 'cave', ground: [641], behind: [641], pebbles: [642], trees: false, trail: '#ffffff58',
    wall: { rows: CAVE_MOUND, gap: 2.3 },
    breakables: [{ kind: 'rock', rows: [[642]] }, { kind: 'rock', rows: [[643]] }],
    props: [{ rows: [[642]], count: 6, offset: 2 }, { rows: [[643]], count: 5, offset: 5 }],
    sky: '#16304a', light: '#c8f0ff', power: 2.4, indoor: true, waterTint: '#16385a90',
  },
  plateau: {
    pools: 'water', waterSquare: 299,
    ledgeHeight: 1.3, cliff: ['#ffe0a0', '#c8884a', '#985a2a', '#6a3a18'],
    ground: [220], behind: [220], path: [[217, 217, 217], [217, 217, 217], [217, 217, 217]],
    wall: { rows: MOUND, gap: 2.5 }, trees: false,
    breakables: [{ kind: 'rock', rows: BOULDER }],
    props: [{ rows: BOULDER, count: 7, offset: 0 }, { rows: TREE, count: 3, offset: 6 }],
    sky: '#ffcf7a', light: '#ffe8c0', rim: [BOULDER, BOULDER, BUSH],
  },
};

// Four zone shapes, laid out on FireRed's grid of map squares the way its routes are
// (Routes 3, 9 and 22 were used as models): tall grass in rectangles, often under a ledge
// or against trees; ledges as long lines with a gap or two to walk up; small square ponds;
// single trees standing in the field; rocks and cut-trees in the narrow places.
//
// Squares are counted from the middle of the field: column -8 to 7 (left to right),
// row -5 to 4 (back to front). The field is 16 squares wide and 10 deep.
//   path      points from left to right, in world units
//   patches   tall grass [c0, r0, c1, r1], corners included
//   ledges    raised ground { c0, c1, front, gaps: [[c0, c1]] }: rows up to `front` are high,
//             each gap is a ramp up (where a theme has ledgeHeight)
//   pools     [c0, r0, c1, r1] of water or lava (where a theme has pools)
//   trees     [c, r]: a tree from the theme's wall stands with its base on this square
//   blocks    [c, r]: a breakable rock, cut-tree or boulder
//   spots     where scattered objects stand outside the field
export const SQUARE = 16 / 15; // one map square in world units
const square = (c, r) => [(c + 0.5) * SQUARE, (r + 0.5) * SQUARE];
const area = ([c0, r0, c1, r1]) => ({ x0: c0 * SQUARE, x1: (c1 + 1) * SQUARE, z0: r0 * SQUARE, z1: (r1 + 1) * SQUARE });
const ledge = ({ c0, c1, front, gaps }) => ({
  ...area([c0, -7, c1, front]),
  ramps: gaps.map(([a, b]) => [a * SQUARE, (b + 1) * SQUARE]),
});
const shape = ({ path, patches, ledges, pools, trees, blocks, sign }) => ({
  path, sign, spots: EDGE,
  patches: patches.map(area),
  terraces: ledges.map(ledge),
  pools: pools.map(area),
  trees: trees.map(([c, r]) => square(c, r)),
  blocks: blocks.map(([c, r]) => square(c, r)),
});

export const EDGE = [[-8.6, -5.8], [-5.6, -6.1], [-2.4, -5.7], [2.6, -6], [5.8, -5.8], [8.8, -5.5], [-9.6, 4.6], [9.7, 4.4], [-7, 6.6], [-2, 6.9], [3.4, 6.7], [7.6, 6.5]];

export const LAYOUTS = [
  // like Route 22: one long ledge with two gaps, grass under it and in the front corner, a pond
  shape({
    path: [[-28, 0.6], [-9, 0.8], [-3, 0.2], [4, 0.9], [11, 0.4], [28, 0.6]],
    ledges: [{ c0: -9, c1: 8, front: -4, gaps: [[-2, -1], [5, 5]] }],
    patches: [[-7, -6, -4, -5], [1, -3, 5, -2], [-4, 2, -1, 4]],
    pools: [[2, 2, 4, 4]],
    trees: [[7, 3], [-8, 3]],
    blocks: [[-3, -3], [1, 3], [6, -1]],
    sign: [-8, -5.9],
  }),
  // like Route 3: high ground on both sides with a gully between, a big patch of grass
  shape({
    path: [[-28, -1.2], [-8, -0.8], [-2, 1.2], [5, 1.6], [12, 0], [28, -0.4]],
    ledges: [{ c0: -9, c1: -1, front: -4, gaps: [[-4, -3]] }, { c0: 1, c1: 8, front: -5, gaps: [[6, 6]] }],
    patches: [[-2, 1, 4, 3], [-8, -6, -6, -4], [2, -6, 5, -6]],
    pools: [[-7, 3, -5, 4]],
    trees: [[7, 2], [-8, 3]],
    blocks: [[0, -2], [-5, -2], [5, -1]],
    sign: null,
  }),
  // like Route 9: a ledge broken by three gaps, a pond, grass in two corners
  shape({
    path: [[-28, 1.8], [-8, 1.6], [-1, 0.6], [6, 0.8], [11, 0.6], [28, 0.8]],
    ledges: [{ c0: -9, c1: 8, front: -4, gaps: [[-6, -6], [0, 1], [6, 6]] }],
    patches: [[-3, -3, 0, -2], [3, 2, 7, 4], [-8, -6, -7, -5]],
    pools: [[-3, 2, -1, 4]],
    trees: [[7, -1]],
    blocks: [[4, -2], [2, 0], [-5, 3]],
    sign: null,
  }),
  // an open arena for bosses: ledges at the back corners, grass between them
  shape({
    path: [[-28, 0.4], [-6, 0.4], [6, 0.4], [28, 0.4]],
    ledges: [{ c0: -9, c1: -4, front: -4, gaps: [[-6, -5]] }, { c0: 3, c1: 8, front: -4, gaps: [[4, 5]] }],
    patches: [[-3, -5, 2, -4], [-8, 3, -5, 4], [4, 3, 7, 4]],
    pools: [[-1, 3, 1, 4]],
    trees: [],
    blocks: [[-2, -2], [2, -2], [0, 1]],
    sign: [7.4, -5.9],
  }),
];
