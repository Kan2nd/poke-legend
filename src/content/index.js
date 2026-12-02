// One place the game reads its content from.
// Every file in ./units and ./areas is picked up automatically; the file name is its id.
import { buildCampaign } from './campaign.js';

const unitFiles = import.meta.glob('./units/*.js', { eager: true, import: 'default' });
const areaFiles = import.meta.glob('./areas/*.js', { eager: true, import: 'default' });

const byId = (files, defaults) => Object.fromEntries(
  Object.entries(files).map(([path, value]) => {
    const id = path.split('/').pop().replace('.js', '');
    return [id, { id, ...defaults, ...value }];
  }),
);

export const UNITS = byId(unitFiles, { skills: [], power: 1, radius: 0.55, color: '#cfd8e8' });
export const { areas: AREAS, levels: LEVELS } = buildCampaign(byId(areaFiles, {}));

export * from './types.js';
export * from './moves.js';
export * from './motions.js';
export * from './items.js';
export * from './themes.js';
export * from './learnsets.js';
export * from './tms.js';
export * from './battle.js';
export * from './enemies.js';
export * from './abilities.js';
export { validate } from './validate.js';
