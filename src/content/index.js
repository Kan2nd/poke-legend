// One place the game reads its content from.
// Every file in ./units and ./areas is picked up automatically; the file name is its id.
import { buildCampaign } from './campaign.js';
import { ENEMIES, enemyEntry } from './enemies.js';
import { basicOf } from './learnsets.js';
import { denLevels } from './candy.js';
import { combatStats } from './stats.js';
import { suggestedLevel } from './battle.js';

const unitFiles = import.meta.glob('./units/*.js', { eager: true, import: 'default' });
const areaFiles = import.meta.glob('./areas/*.js', { eager: true, import: 'default' });

const byId = (files, defaults) => Object.fromEntries(
  Object.entries(files).map(([path, value]) => {
    const id = path.split('/').pop().replace('.js', '');
    return [id, { id, ...defaults, ...value }];
  }),
);

export const UNITS = byId(unitFiles, { skills: [], radius: 0.55, color: '#cfd8e8' });
// HP and strength come from the base stats, not from the unit files.
Object.values(UNITS).forEach((unit) => Object.assign(unit, combatStats(unit)));
// Some repeating attacks are light versions of a stronger move: make them before anything draws.
Object.values(UNITS).forEach(basicOf);
// Whoever an area file names as an enemy: a normal Pokemon file, or a machine Pokemon.
export const enemyDef = (id) => UNITS[id] ?? ENEMIES[id];
export const { areas: AREAS, levels: LEVELS } = buildCampaign(byId(areaFiles, {}));

// The form a foe takes at a level: a wild Zubat met where Pokemon are about Lv 40 is a Crobat by
// then. Bosses and mini bosses keep the form their area names. Where a line branches, `pick`
// (any whole number) chooses the branch, so a wave mixes them.
export function foeForm(id, level, pick = 0) {
  let key = id;
  for (let guard = 0; guard < 4; guard++) {
    const next = [UNITS[key]?.evolvesTo ?? []].flat().filter((e) => UNITS[e.unit] && (e.level ?? 99) <= level);
    if (!next.length) break;
    key = next[pick % next.length].unit;
  }
  return key;
}

// How grown a level's wild Pokemon are on a difficulty: the team level it suggests (battle.js).
export const foeLevel = (level, difficulty) => suggestedLevel(LEVELS, level, difficulty);

// What an area file's enemy entry is in a level on a difficulty: a wild Pokemon (not a boss or mini
// boss, not a machine, not in a Candy Den) has grown into its later form by then.
export function foeOf(raw, level, difficulty, pick = 0) {
  const entry = enemyEntry(raw);
  if (entry.role === 'boss' || entry.role === 'mini' || !UNITS[entry.unit] || !level?.zones || level.den) return entry;
  return { ...entry, unit: foeForm(entry.unit, foeLevel(level, difficulty), pick) };
}

// Every form an entry can take there (lines that branch can give either), for loading sprites.
export function foeForms(raw, level, difficulty) {
  const forms = new Set();
  for (let pick = 0; pick < 4; pick++) forms.add(foeOf(raw, level, difficulty, pick).unit);
  return [...forms];
}
export const DENS = denLevels(AREAS);

export * from './types.js';
export { CANDIES } from './candy.js';
export * from './moves.js';
export * from './motions.js';
export * from './items.js';
export * from './themes.js';
export * from './learnsets.js';
export * from './tms.js';
export * from './battle.js';
export * from './enemies.js';
export * from './abilities.js';
export * from './classes.js';
export * from './stats.js';
export { BASE_STATS, SPECIAL_MOVES } from './baseStats.js';
export { validate } from './validate.js';
