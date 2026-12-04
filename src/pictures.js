// The picture of a named thing from content/decor.js: cut from map squares, or drawn by the game.
// Shared by the battlefields (arena.js) and the sprite catalog (sprites.html).
import { stamp, cutOut, trimBelow } from './tiles.js';
import { SHEETS } from './content/tilesets.js';
import { DECOR } from './content/decor.js';
import { drawPicture } from './pixelart.js';

const ROCKY = ['cave', 'mt_ember'];
// the paving and grass things stand on in the Emerald town
const PORT_GROUND = [1, 514, 528, 529];

export function decorPicture(name) {
  // trimmed underneath, so that whatever it is stands on the ground
  return trimBelow(cutDecor(name));
}

function cutDecor(name) {
  const { rows, set = 'general', art, size, drop = [], over } = DECOR[name];
  if (art) return drawPicture(art, size);
  // the ground to remove: rock floor for the cave and volcano sets, grass and sand elsewhere
  if (SHEETS[set]) return stamp(rows, set); // already cut out
  const ground = set.startsWith('em_') ? PORT_GROUND : ROCKY.includes(set) ? [641, 1] : [1, 220, 217];
  return cutOut(stamp(rows, set, over), [...ground, ...drop], set);
}
