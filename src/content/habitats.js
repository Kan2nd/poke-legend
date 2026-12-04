// Where a Pokemon can make its home, and who can get at it there. This is what makes the choice
// of team matter:
//
//   pool   Water types lurk in water, Fire and Rock types in lava. They come up out of it, attack
//          from there with moves that reach, and a melee move cannot touch them unless the one
//          using it can cross that pool too.
//   air    Flying types stay up high. A melee move reaches them only while they have swooped low
//          after attacking, or if the one using it flies or floats.
//
// Nobody is ever stuck: if nothing in your team can reach a lurker, it comes ashore (see game.js).
import { mobilityOf } from './abilities.js';
import { MOVES } from './moves.js';

export const LIQUID_NAMES = { water: 'water', lava: 'lava' };

// Which pools a Pokemon can live in and cross.
export function wadesOf(unit) {
  const out = [];
  if (unit.types?.includes('water')) out.push('water');
  if (unit.types?.includes('fire') || unit.types?.includes('rock')) out.push('lava');
  return out;
}

// What to bring, in words, for each home.
export const COUNTERS = {
  water: 'Water, Flying or floating Pokémon, or ranged moves',
  lava: 'Fire, Rock, Flying or floating Pokémon, or ranged moves',
  air: 'Flying or floating Pokémon, or ranged moves',
};

// Who each big zone's pools hold, for waves that bring nobody able to live in them.
export const DWELLERS = {
  'mt-moon': ['psyduck', 'poliwag', 'goldeen'],
  'cerulean-cape': ['tentacool', 'staryu', 'horsea'],
  'vermilion-harbor': ['tentacool', 'krabby', 'horsea'],
  'cinnabar-volcano': ['slugma', 'geodude', 'magmar'],
  'union-cave': ['quagsire', 'poliwag', 'goldeen'],
  'olivine-harbor': ['chinchou', 'tentacool', 'qwilfish'],
  'lake-of-rage': ['magikarp', 'goldeen', 'poliwag'],
  'ice-path': ['seel', 'shellder', 'dewgong'],
  'mt-silver': ['golduck', 'quagsire', 'poliwhirl'],
};

// How many of one wave lurk in a pool at most.
export const MAX_LURKERS = { easy: 1, medium: 2, hard: 2 };

const lead = (entry) => entry.role === 'boss' || entry.role === 'mini';

// Where each enemy of a wave comes from: 'pool', 'air', or null for the road.
// entries: [{ unit, role }] from enemyEntry. defOf: id -> Pokemon. liquid: this field's pools,
// or null when it has none. turn picks which of the zone's own dwellers fills an empty pool.
export function homesFor(entries, { defOf, liquid = null, areaId, limit = 1, turn = 0 }) {
  const out = entries.map((entry) => ({ entry, home: null }));
  const lives = (def) => !def.robot && !def.dummy && wadesOf(def).includes(liquid) && mobilityOf(def) !== 'fly';
  if (liquid) {
    let lurking = 0;
    for (const item of out) {
      if (lurking < limit && !lead(item.entry) && lives(defOf(item.entry.unit))) { item.home = 'pool'; lurking++; }
    }
    if (!lurking) {
      const own = (DWELLERS[areaId] ?? []).filter((id) => defOf(id) && lives(defOf(id)));
      // a small one gives up its place, so the wave stays the same size
      const swap = [...out].reverse().find((item) => item.entry.role === 'small');
      if (own.length && swap) {
        swap.entry = { ...swap.entry, unit: own[turn % own.length] };
        swap.home = 'pool';
      }
    }
  }
  for (const item of out) if (!item.home && mobilityOf(defOf(item.entry.unit)) === 'fly') item.home = 'air';
  return out;
}

// A lurker cannot touch anyone, so it fights with moves that reach out of its pool.
const FROM_AFAR = ['shot', 'line', 'blast', 'warned'];
const BASIC = { water: 'bubble', lava: 'fireShot' };
const SKILL = { water: 'waterGun', lava: 'ember' };
const reaches = (id) => FROM_AFAR.includes(MOVES[id].kind) && MOVES[id].at !== 'self';

export function poolKit(unit, liquid) {
  const rock = liquid === 'lava' && !unit.types?.includes('fire');
  const basic = MOVES[unit.basic].kind === 'shot' ? unit.basic : rock ? 'rockShot' : BASIC[liquid];
  const skills = (unit.skills ?? []).filter(reaches);
  if (!skills.length && unit.skills?.length) skills.push(rock ? 'rockTomb' : SKILL[liquid]);
  return { basic, skills };
}

// What waits in a level, for the screen before it: which of 'water', 'lava', 'air' it has.
export function habitatsOf(level, { defOf, liquid }) {
  const found = new Set();
  const units = level.zones.flatMap((zone) => zone.enemies).map((raw) => defOf(typeof raw === 'string' ? raw : raw.unit));
  if (liquid && (units.some((def) => wadesOf(def).includes(liquid)) || DWELLERS[level.areaId])) found.add(liquid);
  if (units.some((def) => !def.dummy && mobilityOf(def) === 'fly')) found.add('air');
  return [...found];
}
