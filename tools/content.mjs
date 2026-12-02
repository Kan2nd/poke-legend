// Lets the Node tools read the same content files the game uses.
import { readdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { buildCampaign } from '../src/content/campaign.js';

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

export const loadUnits = () => loadFolder('units', { skills: [], power: 1, radius: 0.55 });
export const loadCampaign = async () => buildCampaign(await loadFolder('areas', {}));
export const loadLevels = async () => (await loadCampaign()).levels;
