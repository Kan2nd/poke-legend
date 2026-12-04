// Field objects from FireRed itself (pret/pokefirered, graphics/object_events and
// graphics/field_effects): the Rock Smash rock, the Cut tree, the Strength boulder, and the
// tall-grass and ripple animations. Each becomes a strip of 16x16 frames, left to right.
import { SHEETS, sheetSquare } from './content/tilesets.js';
import { square, cutOut } from './tiles.js';

// Things to break that come from a sheet of squares instead (one picture each). Needs loadTiles first.
// drop: the empty rows under the drawing, so it is shifted down onto the ground.
const FROM_SHEET = { villageRock: { number: sheetSquare(1, 15), drop: 2 }, villageBush: { number: sheetSquare(7, 12), drop: 0 } };
// Things to break that are one square of the Emerald town, cut from its paving.
const FROM_PORT = { portJar: 524, portCrate: 831 };
const FILES = {
  rock: { file: 'rock_smash_rock', frames: 4 }, // whole, then breaking apart
  tree: { file: 'cut_tree', frames: 4 }, // whole, then cut down
  boulder: { file: 'strength_boulder', frames: 1 },
  grass: { file: 'tall_grass', frames: 5, tall: true }, // grass shaking as someone steps in
  ripple: { file: 'ripple', frames: 5, tall: true },
};
const SIZE = 16;
const strips = {};

function loadImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`object picture ${url} is missing; run "npm run assets"`));
    img.src = url;
  });
}

// The GBA draws colour 0 of a sprite as see-through. If the picture kept it as a colour,
// clear every pixel of the corner's colour.
function clearBackground(canvas) {
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  const image = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const d = image.data;
  if (d[3] === 0) return;
  const [r, g, b] = d;
  for (let i = 0; i < d.length; i += 4) if (d[i] === r && d[i + 1] === g && d[i + 2] === b) d[i + 3] = 0;
  ctx.putImageData(image, 0, 0);
}

export async function loadObjects() {
  await Promise.all(Object.entries(FILES).map(async ([name, { file, frames, tall }]) => {
    const img = await loadImage(`/fx/gba/${file}.png`);
    const canvas = document.createElement('canvas');
    canvas.width = SIZE * frames;
    canvas.height = SIZE;
    const ctx = canvas.getContext('2d');
    // Some sheets stack their frames downwards; lay them side by side.
    for (let f = 0; f < frames; f++) ctx.drawImage(img, tall ? 0 : f * SIZE, tall ? f * SIZE : 0, SIZE, SIZE, f * SIZE, 0, SIZE, SIZE);
    clearBackground(canvas);
    strips[name] = { canvas, frames, size: SIZE };
  }));
}

export function objectStrip(name) {
  if (!strips[name] && name in FROM_PORT) {
    const set = 'em_slateport';
    strips[name] = { canvas: cutOut(square(FROM_PORT[name], set), [1, 514, 528, 529], set), frames: 1, size: SIZE };
  }
  if (!strips[name] && name in FROM_SHEET) {
    const { number, drop } = FROM_SHEET[name];
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = SIZE;
    canvas.getContext('2d').drawImage(square(number, Object.keys(SHEETS)[0]), 0, drop);
    strips[name] = { canvas, frames: 1, size: SIZE };
  }
  return strips[name];
}
