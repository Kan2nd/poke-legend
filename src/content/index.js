// One place the game reads its content from.
// Every file in ./units and ./areas is picked up automatically; the file name is its id.
import { buildCampaign } from './campaign.js';
import { ENEMIES } from './enemies.js';
import { basicOf } from './learnsets.js';
import { denLevels } from './candy.js';
import { combatStats } from './stats.js';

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
