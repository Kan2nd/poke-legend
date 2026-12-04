// Writes src/content/baseStats.js: each Pokemon's base stats, which moves count as special, and
// each unit's role. Needs pokemon_stats.csv and moves.csv from PokeAPI (data/v2/csv):
//     node tools/stats.mjs <folder holding the two files>
import fs from 'node:fs';
import path from 'node:path';
import { loadUnits } from './content.mjs';
import { MOVES } from '../src/content/moves.js';
import { ENEMIES } from '../src/content/enemies.js';
import { roleFor } from '../src/content/classes.js';

const folder = process.argv[2];
if (!folder) throw new Error('Say which folder holds pokemon_stats.csv and moves.csv');
const rows = (file) => fs.readFileSync(path.join(folder, file), 'utf8').trim().split(/\r?\n/).slice(1).map((row) => row.split(','));

const units = await loadUnits();
const stats = new Map(); // dex -> [hp, atk, def, spa, spd, spe]
for (const [pokemon, stat, value] of rows('pokemon_stats.csv')) {
  if (!stats.has(Number(pokemon))) stats.set(Number(pokemon), []);
  stats.get(Number(pokemon))[Number(stat) - 1] = Number(value);
}
const dexes = [...new Set([...Object.values(units), ...Object.values(ENEMIES)].map((u) => u.dex).filter((dex) => /^\d{4}$/.test(dex)))].sort();

// A move's side in the games, matched by name (as tools/learnsets.mjs does).
const plain = (text) => text.toLowerCase().replace(/[^a-z0-9]/g, '');
const side = new Map(rows('moves.csv').map((row) => [plain(row[1]), row[9]]));
const special = [];
for (const [id, move] of Object.entries(MOVES)) {
  const found = side.get(plain(move.name));
  // Moves made up for this game: contact ones are physical, the rest special.
  if (move.cat ? move.cat === 'special' : found === '3' || (found !== '2' && move.kind !== 'hit')) special.push(id);
}

// A line plays the same way at every stage: judged by where it ends up (or by itself if it branches).
const roles = {};
for (const [id, unit] of Object.entries(units)) {
  let last = unit;
  while (!Array.isArray(last.evolvesTo) && last.evolvesTo && !last.baby) last = units[last.evolvesTo.unit];
  const [hp, atk, def, spa, spd, spe] = stats.get(Number(last.dex));
  roles[id] = unit.role ?? (unit.healer ? 'healer' : roleFor({ hp, atk, def, spa, spd, spe }));
}

fs.writeFileSync(new URL('../src/content/baseStats.js', import.meta.url), `// Made by tools/stats.mjs from PokeAPI's data. Do not edit by hand.
// [HP, Attack, Defense, Sp. Atk, Sp. Def, Speed] by Pokedex number.
export const BASE_STATS = {
${dexes.map((dex) => `  '${dex}': [${stats.get(Number(dex)).join(', ')}],`).join('\n')}
};

// Moves that use Sp. Atk against Sp. Def; every other move uses Attack against Defense.
export const SPECIAL_MOVES = new Set([
${special.sort().map((id) => `  '${id}',`).join('\n')}
]);

// How each unit plays (see classes.js). A unit file's \`role\` overrides it.
export const ROLE_OF = {
${Object.entries(roles).sort().map(([id, role]) => `  '${id}': '${role}',`).join('\n')}
};
`);
const count = Object.values(roles).reduce((n, r) => ({ ...n, [r]: (n[r] ?? 0) + 1 }), {});
console.log(`Wrote stats for ${dexes.length} Pokemon; ${special.length} special moves; roles`, count);
