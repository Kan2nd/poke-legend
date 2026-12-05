// Lets the Node tools read the same content files the game uses.
import { readdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { buildCampaign } from '../src/content/campaign.js';
import { combatStats } from '../src/content/stats.js';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

async function loadFolder(folder, defaults) {
  const dir = join(ROOT, 'src', 'content', folder);
  const out = {};
  for (const file of (await readdir(dir)).filter((f) => f.endsWith('.js'))) {
    const id = file.replace('.js', '');
    out[id] = { id, ...defaults, ...(await import(pathToFileURL(join(dir, file)))).default };
  }
  return out;
}

export const loadUnits = async () => {
  const units = await loadFolder('units', { skills: [], radius: 0.55 });
  Object.values(units).forEach((unit) => Object.assign(unit, combatStats(unit)));
  return units;
};
export const loadCampaign = async () => buildCampaign(await loadFolder('areas', {}));
export const loadLevels = async () => (await loadCampaign()).levels;
