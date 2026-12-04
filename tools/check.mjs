// Checks units, moves, waves, the type chart and downloaded files. Run with: npm run check
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { effectiveness } from '../src/content/types.js';
import { MOVES, STILLS, movesFx } from '../src/content/moves.js';
import { ANIMS, animFile } from '../src/content/fx.js';
import { TILESETS, TILE_FILES } from '../src/content/tilesets.js';
import { THEMES } from '../src/content/themes.js';
import { ITEMS, SUPPLIES } from '../src/content/items.js';
import { validate } from '../src/content/validate.js';
import { ROOT, loadLevels, loadUnits } from './content.mjs';
import { ENEMIES } from '../src/content/enemies.js';

const units = await loadUnits();
const levels = await loadLevels();
const problems = validate(units, levels);

const manifestPath = join(ROOT, 'public', 'sprites', 'manifest.json');
const manifest = existsSync(manifestPath) ? JSON.parse(readFileSync(manifestPath, 'utf8')) : {};
for (const [id, unit] of Object.entries(units)) {
  if (!manifest[unit.dex]?.anims?.Idle) problems.push(`Unit "${id}": no sprites yet, run "npm run assets"`);
  else if (!existsSync(join(ROOT, 'public', 'sprites', unit.dex, 'portrait.png'))) problems.push(`Unit "${id}": no portrait`);
}
for (const [id, enemy] of Object.entries(ENEMIES)) {
  if (!enemy.dummy && !manifest[enemy.dex]?.anims?.Idle) problems.push(`Enemy "${id}": no sprites yet, run "npm run assets"`);
}
for (const [id, move] of Object.entries(MOVES)) {
  for (const name of movesFx(move)) {
    if (!ANIMS[name] && !STILLS.includes(name)) problems.push(`Move "${id}": there is no effect called "${name}" in fx.js`);
  }
}
for (const [name, value] of Object.entries(ANIMS)) {
  const file = animFile(value);
  if (!existsSync(join(ROOT, 'public', 'anim', `${file}.png`))) problems.push(`Effect "${name}" is missing, run "npm run assets"`);
}
for (const name of Object.keys(TILESETS)) {
  if (!TILE_FILES.every((file) => existsSync(join(ROOT, 'public', 'tiles', name, file)))) {
    problems.push(`Map tiles "${name}" are missing, run "npm run assets"`);
  }
}
for (const level of levels) {
  for (const zone of level.zones) {
    const look = zone.look ?? level.look;
    if (!THEMES[look]) problems.push(`${level.name}, ${zone.name}: there is no scenery called "${look}"`);
  }
}

for (const { sprite, name } of [...Object.values(ITEMS), ...Object.values(SUPPLIES)]) {
  if (!existsSync(join(ROOT, 'public', 'items', `${sprite}.png`))) problems.push(`Item "${name}": picture missing, run "npm run assets"`);
}

// A few facts about the type chart that must always hold.
const facts = [
  ['water', ['rock', 'ground'], 4], ['electric', ['ground'], 0], ['fire', ['bug', 'steel'], 4],
  ['normal', ['ghost'], 0], ['grass', ['fire', 'flying'], 0.25], ['fighting', ['normal'], 2], ['dragon', ['fairy'], 0],
];
for (const [attack, defence, expected] of facts) {
  const got = effectiveness(attack, defence);
  if (got !== expected) problems.push(`Type chart: ${attack} vs ${defence} is ${got}, expected ${expected}`);
}

if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log(`OK: ${Object.keys(units).length} units, ${Object.keys(ENEMIES).length} enemies, ${Object.keys(MOVES).length} moves, ${new Set(levels.map((l) => l.areaId)).size} big zones, ${levels.length} levels`);
