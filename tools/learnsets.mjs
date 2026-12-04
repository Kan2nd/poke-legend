// Writes src/content/gameLearnsets.js: what each Pokemon of this game learns by level in the
// real games (FireRed and LeafGreen; a later game for the few Pokemon not in those).
// Needs moves.csv and pokemon_moves.csv from PokeAPI (github.com/PokeAPI/pokeapi, data/v2/csv):
//     node tools/learnsets.mjs <folder holding the two files>
import fs from 'node:fs';
import path from 'node:path';
import { loadUnits } from './content.mjs';
import { MOVES } from '../src/content/moves.js';

const folder = process.argv[2];
if (!folder) throw new Error('Say which folder holds moves.csv and pokemon_moves.csv');
const lines = (file) => fs.readFileSync(path.join(folder, file), 'utf8').trim().split(/\r?\n/).slice(1);

const plain = (text) => text.toLowerCase().replace(/[^a-z0-9]/g, '');
const byName = new Map();
// Where two moves here share a name, the first one is the player's version.
for (const [id, move] of Object.entries(MOVES)) {
  const key = plain(move.name);
  if (!byName.has(key)) byName.set(key, id);
}
byName.set('rockthrow', 'pebbleThrow');
byName.set('feint', 'feintStrike'); // the move with the id "feint" here is called Bite

const real = new Map(lines('moves.csv').map((row) => row.split(',')).map(([id, name]) => [id, name]));
const units = await loadUnits();
const dexes = new Set(Object.values(units).map((u) => Number(u.dex)));
const rows = {}; // dex -> version group -> [[move, level, order]]
for (const row of lines('pokemon_moves.csv')) {
  const [pokemon, group, move, method, level, order] = row.split(',');
  if (method !== '1' || !dexes.has(Number(pokemon))) continue;
  ((rows[pokemon] ??= {})[group] ??= []).push([move, Number(level), Number(order)]);
}

const WANTED = ['7', '9', '15', '18']; // FireRed/LeafGreen, Platinum, X/Y, Ultra Sun/Moon
const unknown = new Set();
const out = [];
for (const [id, unit] of Object.entries(units).sort((a, b) => a[1].dex.localeCompare(b[1].dex) || a[0].localeCompare(b[0]))) {
  const groups = rows[Number(unit.dex)];
  if (!groups) throw new Error(`No data for ${id}`);
  const group = WANTED.find((g) => groups[g]) ?? Object.keys(groups).sort((a, b) => b - a)[0];
  const seen = new Set();
  const list = [];
  for (const [move, level] of groups[group].sort((a, b) => a[1] - b[1] || a[2] - b[2])) {
    const name = real.get(move);
    const mine = byName.get(plain(name));
    if (!mine) { unknown.add(name); continue; }
    if (!seen.has(mine)) { seen.add(mine); list.push([mine, Math.max(1, level)]); }
  }
  out.push(`  '${id}': [${list.map(([move, level]) => `['${move}', ${level}]`).join(', ')}],`);
}
if (unknown.size) throw new Error(`Moves not in this game: ${[...unknown].join(', ')}`);

fs.writeFileSync(new URL('../src/content/gameLearnsets.js', import.meta.url), `// Made by tools/learnsets.mjs from PokeAPI's data: what each Pokemon learns by level in the real
// games, as [move, level]. Do not edit by hand; to change one Pokemon, give its unit file a \`learn\`.
export const GAME_LEARNSETS = {
${out.join('\n')}
};
`);
console.log(`Wrote learnsets for ${out.length} Pokemon`);
