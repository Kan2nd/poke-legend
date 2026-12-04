// Writes research/: one .md file for every Pokemon, move lists, class lists and rankings.
// Needs these PokeAPI files (github.com/PokeAPI/pokeapi, data/v2/csv): pokemon, pokemon_species,
// pokemon_species_names, pokemon_stats, pokemon_types, pokemon_abilities, pokemon_moves, abilities,
// ability_names, moves, move_names, move_effect_prose and types (.csv).
//     node tools/research.mjs <folder holding the files>
// The classes are this project's own rules (see classOf below), not something from the games.
import fs from 'node:fs';
import path from 'node:path';
import { CLASSES, classOf } from '../src/content/classes.js';
import { loadUnits, ROOT } from './content.mjs';
import { MOVES } from '../src/content/moves.js';
import { learnset, basicOf } from '../src/content/learnsets.js';
import { TYPE_COLORS, effectiveness } from '../src/content/types.js';

const folder = process.argv[2];
if (!folder) throw new Error('Say which folder holds the PokeAPI .csv files');
const OUT = path.join(ROOT, 'research');
const ENGLISH = '9';

// A CSV reader that copes with quoted fields holding commas and line breaks.
function table(name) {
  const text = fs.readFileSync(path.join(folder, `${name}.csv`), 'utf8');
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c !== '"') field += c;
      else if (text[i + 1] === '"') field += text[++i];
      else quoted = false;
    } else if (c === '"') quoted = true;
    else if (c === ',') { row.push(field); field = ''; }
    else if (c === '\n') { row.push(field.replace(/\r$/, '')); rows.push(row); row = []; field = ''; }
    else field += c;
  }
  if (field || row.length) { row.push(field); rows.push(row); }
  const [head, ...body] = rows;
  return body.map((r) => Object.fromEntries(head.map((key, i) => [key, r[i]])));
}

const group = (rows, key) => {
  const out = new Map();
  for (const row of rows) (out.get(row[key]) ?? out.set(row[key], []).get(row[key])).push(row);
  return out;
};
const cap = (id) => id.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join(' ');
const english = (rows, key) => new Map(rows.filter((r) => r.local_language_id === ENGLISH).map((r) => [r[key], r]));
const cell = (text) => String(text).replace(/\|/g, '/').replace(/\s+/g, ' ').trim();
const mdTable = (head, rows) => [`| ${head.join(' | ')} |`, `|${head.map(() => '---').join('|')}|`, ...rows.map((r) => `| ${r.map(cell).join(' | ')} |`)].join('\n');
const write = (file, text) => {
  const full = path.join(OUT, file);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, `${text.trim()}\n`);
};

// ---------- moves ----------
const typeName = new Map(table('types').map((t) => [t.id, t.identifier]));
const KIND = { 1: 'status', 2: 'physical', 3: 'special' };
const KIND_NAME = { status: 'Status', physical: 'Physical', special: 'Special' };
const moveNames = english(table('move_names'), 'move_id');
const effects = english(table('move_effect_prose'), 'move_effect_id');
const describe = (row) => (effects.get(row.effect_id)?.short_effect ?? '')
  .replaceAll('$effect_chance', row.effect_chance)
  .replace(/\[([^\]]*)\]\{[^:}]*:([^}]*)\}/g, (_, text, link) => text || link.replace(/-/g, ' '));

const moves = new Map();
for (const row of table('moves')) {
  // 10000 and up are the side games' "shadow" moves; Z-Moves come in twice, once per kind.
  if (Number(row.id) >= 10000 || row.identifier.endsWith('--special')) continue;
  const zMove = row.identifier.endsWith('--physical');
  moves.set(row.id, {
    id: row.id,
    slug: row.identifier.replace('--physical', ''),
    name: moveNames.get(row.id)?.name ?? cap(row.identifier.replace('--physical', '')),
    type: typeName.get(row.type_id),
    kind: zMove ? 'z' : KIND[row.damage_class_id],
    gen: row.generation_id,
    power: row.power || '—',
    accuracy: row.accuracy || '—',
    pp: row.pp || '—',
    priority: Number(row.priority),
    effect: describe(row),
    learners: 0,
  });
}

// ---------- Pokemon ----------
// The newest game first; a Pokemon missing from it takes the next one it is in.
const GAMES = [
  ['25', 'Scarlet / Violet'], ['20', 'Sword / Shield'], ['18', 'Ultra Sun / Ultra Moon'], ['16', 'Omega Ruby / Alpha Sapphire'],
  ['23', 'Brilliant Diamond / Shining Pearl'], ['24', 'Legends: Arceus'], ['30', 'Legends: Z-A'],
];
const byLevel = new Map(); // pokemon -> game -> rows
const byMachine = new Map();
{
  const text = fs.readFileSync(path.join(folder, 'pokemon_moves.csv'), 'utf8').split(/\r?\n/).slice(1);
  for (const line of text) {
    if (!line) continue;
    const [pokemon, game, move, method, level, order] = line.split(',');
    const target = method === '1' ? byLevel : method === '4' ? byMachine : null;
    if (!target || Number(pokemon) > 1025) continue;
    const games = target.get(pokemon) ?? target.set(pokemon, new Map()).get(pokemon);
    (games.get(game) ?? games.set(game, []).get(game)).push({ move, level: Number(level), order: Number(order) });
  }
}

const STATS = ['hp', 'atk', 'def', 'spa', 'spd', 'spe'];
const STAT_NAME = { hp: 'HP', atk: 'Attack (physical damage)', def: 'Defense (physical defense)', spa: 'Sp. Atk (special damage)', spd: 'Sp. Def (special defense)', spe: 'Speed' };
const SHORT = { hp: 'HP', atk: 'Atk', def: 'Def', spa: 'SpA', spd: 'SpD', spe: 'Spe' };
const statRows = group(table('pokemon_stats'), 'pokemon_id');
const typeRows = group(table('pokemon_types'), 'pokemon_id');
const statsOf = (id) => Object.fromEntries(STATS.map((key, i) => [key, Number(statRows.get(id).find((r) => r.stat_id === String(i + 1)).base_stat)]));
const typesOf = (id) => [...typeRows.get(id)].sort((a, b) => a.slot - b.slot).map((r) => typeName.get(r.type_id));
const total = (stats) => STATS.reduce((sum, key) => sum + stats[key], 0);
const at50 = (key, base) => base + (key === 'hp' ? 75 : 20); // perfect IVs, no EVs, neutral nature

const abilityNames = english(table('ability_names'), 'ability_id');
const abilityIds = new Map(table('abilities').map((a) => [a.id, a.identifier]));
const abilityRows = group(table('pokemon_abilities'), 'pokemon_id');
const speciesNames = english(table('pokemon_species_names'), 'pokemon_species_id');
const species = table('pokemon_species');
const speciesById = new Map(species.map((s) => [s.id, s]));
const forms = group(table('pokemon').filter((p) => p.is_default === '0'), 'species_id');

// Moves that matter for the tags, counted only when learned by level.
const TEAM_HEALS = ['heal-pulse', 'floral-healing', 'life-dew', 'wish', 'jungle-healing', 'lunar-blessing', 'revival-blessing'];
const SELF_HEALS = ['recover', 'roost', 'soft-boiled', 'milk-drink', 'slack-off', 'synthesis', 'moonlight', 'morning-sun', 'shore-up', 'strength-sap', 'heal-order', 'rest'];
const BOOSTS = ['swords-dance', 'nasty-plot', 'dragon-dance', 'calm-mind', 'bulk-up', 'quiver-dance', 'shell-smash', 'shift-gear', 'coil', 'growth', 'work-up', 'hone-claws', 'iron-defense', 'amnesia', 'victory-dance', 'tail-glow'];

const TAGS = {
  healer: ['Healer', `Learns a move by level that heals a teammate (${TEAM_HEALS.map(cap).join(', ')}).`],
  'self-healer': ['Self-healer', 'Learns a move by level that heals itself.'],
  booster: ['Booster', 'Learns a move by level that sharply raises its own stats.'],
};

const tierOf = (bst) => (bst >= 540 ? 'Elite' : bst >= 450 ? 'Strong' : bst >= 350 ? 'Middle' : 'Early');

const units = await loadUnits();
const unitsByDex = group(Object.values(units), 'dex');

const mons = species.map((row) => {
  const id = row.id;
  const stats = statsOf(id);
  const game = GAMES.find(([g]) => byLevel.get(id)?.has(g));
  const level = game
    ? byLevel.get(id).get(game[0]).sort((a, b) => a.level - b.level || a.order - b.order).filter((e) => moves.has(e.move))
    : [];
  const machine = game ? [...new Set((byMachine.get(id)?.get(game[0]) ?? []).map((e) => e.move))].filter((m) => moves.has(m)) : [];
  for (const move of new Set([...level.map((e) => e.move), ...machine])) moves.get(move).learners++;
  const slugs = new Set(level.map((e) => moves.get(e.move).slug));
  const tags = [['healer', TEAM_HEALS], ['self-healer', SELF_HEALS], ['booster', BOOSTS]]
    .filter(([, list]) => list.some((m) => slugs.has(m))).map(([tag]) => tag);
  const name = speciesNames.get(id)?.name ?? cap(row.identifier);
  return {
    id, row, name,
    genus: speciesNames.get(id)?.genus ?? '',
    file: `${id.padStart(4, '0')}-${row.identifier}.md`,
    stats, types: typesOf(id), bst: total(stats),
    phys: Math.round((at50('hp', stats.hp) * at50('def', stats.def)) / 100),
    spec: Math.round((at50('hp', stats.hp) * at50('spd', stats.spd)) / 100),
    cls: classOf(stats), tags, game: game?.[1], level, machine,
    rank: row.is_mythical === '1' ? 'Mythical' : row.is_legendary === '1' ? 'Legendary' : row.is_baby === '1' ? 'Baby' : '',
  };
});
const monById = new Map(mons.map((m) => [m.id, m]));

// "Better than X% of all Pokemon" for one number.
const sortedValues = Object.fromEntries([...STATS, 'bst', 'phys', 'spec'].map((key) =>
  [key, mons.map((m) => (key in m.stats ? m.stats[key] : m[key])).sort((a, b) => a - b)]));
const beats = (key, value) => `${Math.round((sortedValues[key].findIndex((v) => v >= value) / mons.length) * 100)}%`;

function matchups(types) {
  const buckets = {};
  for (const attack of Object.keys(TYPE_COLORS)) {
    const m = effectiveness(attack, types);
    if (m !== 1) (buckets[m] ??= []).push(cap(attack));
  }
  const label = { 4: 'Weak ×4', 2: 'Weak ×2', 0.5: 'Resists ×½', 0.25: 'Resists ×¼', 0: 'Immune' };
  return [4, 2, 0.5, 0.25, 0].filter((m) => buckets[m]).map((m) => `- **${label[m]}:** ${buckets[m].join(', ')}`).join('\n');
}

const link = (mon, from = '') => `[${mon.name}](${from}${mon.file})`;
const types = (list) => list.map(cap).join(' / ');
const kindName = (kind) => (kind === 'z' ? 'Z-Move' : KIND_NAME[kind]);

function inGame(mon) {
  const list = unitsByDex.get(mon.id.padStart(4, '0'));
  if (!list) return '';
  return list.map((unit) => {
    const { basic } = basicOf(unit);
    return [
      `## In Pokemon Legend: ${unit.name}`,
      '',
      mdTable(['HP', 'Attack multiplier', 'Walk speed', 'Egg rarity', 'Healer', 'Repeating attack'],
        [[unit.hp, unit.power, unit.speed, unit.rarity ?? '—', unit.healer ? 'Yes' : 'No', MOVES[basic].name]]),
      '',
      'In battle, physical moves meet Defense and special moves meet Sp. Def, using the base stats above.',
      '',
      mdTable(['Level', 'Move', 'Power'], learnset(unit).map(({ move, level }) => [level, MOVES[move].name, MOVES[move].power || '—'])),
    ].join('\n');
  }).join('\n\n');
}

function otherForms(mon) {
  const rows = (forms.get(mon.id) ?? [])
    .filter((f) => statRows.has(f.id) && typeRows.has(f.id))
    .map((f) => ({ name: cap(f.identifier), stats: statsOf(f.id), types: typesOf(f.id) }))
    .filter((f) => STATS.some((k) => f.stats[k] !== mon.stats[k]) || f.types.join() !== mon.types.join());
  if (!rows.length) return '';
  return `## Other forms\n\n${mdTable(['Form', 'Types', ...STATS.map((k) => SHORT[k]), 'Total', 'Class'],
    rows.map((f) => [f.name, types(f.types), ...STATS.map((k) => f.stats[k]), total(f.stats), CLASSES[classOf(f.stats)][0]]))}`;
}

function page(mon) {
  const { stats } = mon;
  const before = monById.get(mon.row.evolves_from_species_id);
  const after = mons.filter((m) => m.row.evolves_from_species_id === mon.id);
  const abilities = [...(abilityRows.get(mon.id) ?? [])].sort((a, b) => a.slot - b.slot)
    .map((a) => `${abilityNames.get(a.ability_id)?.name ?? cap(abilityIds.get(a.ability_id))}${a.is_hidden === '1' ? ' (hidden)' : ''}`);
  const machineBy = (kind) => mon.machine.map((m) => moves.get(m)).filter((m) => m.kind === kind).map((m) => m.name).sort();
  const hits = stats.atk - stats.spa >= 10 ? 'physical moves' : stats.spa - stats.atk >= 10 ? 'special moves' : 'either kind of move';
  const takes = stats.def - stats.spd >= 10 ? 'physical hits' : stats.spd - stats.def >= 10 ? 'special hits' : 'both about equally';

  return [
    `# #${mon.id.padStart(4, '0')} ${mon.name}`,
    '',
    [mon.genus, `Generation ${mon.row.generation_id}`, types(mon.types), mon.rank].filter(Boolean).join(' · '),
    '',
    `**Class:** ${CLASSES[mon.cls][0]} · **Tier:** ${tierOf(mon.bst)}${mon.tags.length ? ` · **Also:** ${mon.tags.map((t) => TAGS[t][0]).join(', ')}` : ''}`,
    '',
    before ? `Evolves from ${link(before)}.` : '',
    after.length ? `Evolves into ${after.map((m) => link(m)).join(', ')}.` : '',
    '',
    '## Base stats',
    '',
    mdTable(['Stat', 'Base', 'At level 50', 'Higher than'],
      [...STATS.map((k) => [STAT_NAME[k], stats[k], at50(k, stats[k]), beats(k, stats[k])]), ['**Total**', mon.bst, '', beats('bst', mon.bst)]]),
    '',
    `- **Physical bulk:** ${mon.phys} (higher than ${beats('phys', mon.phys)})`,
    `- **Special bulk:** ${mon.spec} (higher than ${beats('spec', mon.spec)})`,
    `- Hits harder with ${hits}; takes ${takes === 'both about equally' ? takes : `${takes} better`}.`,
    '',
    '## Abilities',
    '',
    abilities.join(', ') || '—',
    '',
    '## Type matchups (damage taken)',
    '',
    matchups(mon.types),
    '',
    `## Moves learned by level${mon.game ? ` (${mon.game})` : ''}`,
    '',
    mon.level.length
      ? mdTable(['Level', 'Move', 'Type', 'Kind', 'Power', 'Accuracy', 'PP'], mon.level.map((e) => {
        const m = moves.get(e.move);
        return [e.level || 'Evolve', m.name, cap(m.type), kindName(m.kind), m.power, m.accuracy, m.pp];
      }))
      : 'No data.',
    '',
    mon.machine.length ? `## Moves from TMs${mon.game ? ` (${mon.game})` : ''}` : '',
    '',
    ...['physical', 'special', 'status'].map((kind) => (machineBy(kind).length ? `- **${KIND_NAME[kind]}:** ${machineBy(kind).join(', ')}` : '')).filter(Boolean),
    '',
    otherForms(mon),
    '',
    inGame(mon),
  ].join('\n').replace(/\n{3,}/g, '\n\n');
}

for (const mon of mons) write(`pokemon/${mon.file}`, page(mon));

// ---------- lists ----------
const listHead = ['#', 'Pokemon', 'Types', ...STATS.map((k) => SHORT[k]), 'Total', 'Class', 'Also'];
const listRow = (from) => (m) => [m.id, link(m, from), types(m.types), ...STATS.map((k) => m.stats[k]), m.bst, CLASSES[m.cls][0], m.tags.map((t) => TAGS[t][0]).join(', ')];

write('pokemon-index.md', `# All ${mons.length} Pokemon\n\n${mdTable(listHead, mons.map(listRow('pokemon/')))}`);

for (const [id, [name, info]] of Object.entries({ ...CLASSES, ...TAGS })) {
  const members = mons.filter((m) => (id in CLASSES ? m.cls === id : m.tags.includes(id))).sort((a, b) => b.bst - a.bst || a.id - b.id);
  write(`classes/${id}.md`, `# ${name} (${members.length})\n\n${info} Strongest total first.\n\n${mdTable(listHead, members.map(listRow('../pokemon/')))}`);
}

const RANKINGS = [
  ['atk', 'Physical damage (Attack)'], ['spa', 'Special damage (Sp. Atk)'], ['def', 'Physical defense (Defense)'],
  ['spd', 'Special defense (Sp. Def)'], ['hp', 'HP'], ['spe', 'Speed'],
  ['phys', 'Physical bulk (HP and Defense together)'], ['spec', 'Special bulk (HP and Sp. Def together)'],
];
const value = (m, key) => (key in m.stats ? m.stats[key] : m[key]);
write('rankings.md', `# Top 50 rankings\n\n${RANKINGS.map(([key, title]) => `## ${title}\n\n${mdTable(['Place', 'Pokemon', 'Value', 'Types', 'Class'],
  [...mons].sort((a, b) => value(b, key) - value(a, key) || a.id - b.id).slice(0, 50)
    .map((m, i) => [i + 1, link(m, 'pokemon/'), value(m, key), types(m.types), CLASSES[m.cls][0]]))}`).join('\n\n')}`);

const plain = (text) => text.toLowerCase().replace(/[^a-z0-9]/g, '');
const inGameMoves = new Set(Object.values(MOVES).map((m) => plain(m.name)));
const moveList = [...moves.values()];
for (const [kind, title] of [['physical', 'Physical moves'], ['special', 'Special moves'], ['status', 'Status moves'], ['z', 'Z-Moves']]) {
  const of = moveList.filter((m) => m.kind === kind);
  const sections = Object.keys(TYPE_COLORS).map((type) => {
    const list = of.filter((m) => m.type === type).sort((a, b) => (Number(b.power) || 0) - (Number(a.power) || 0) || a.name.localeCompare(b.name));
    return list.length ? `## ${cap(type)}\n\n${mdTable(['Move', 'Power', 'Accuracy', 'PP', 'Priority', 'Gen', 'Learned by', 'In the game', 'Effect'],
      list.map((m) => [m.name, m.power, m.accuracy, m.pp, m.priority || '', m.gen, m.learners, inGameMoves.has(plain(m.name)) ? 'Yes' : '', m.effect || '—']))}` : '';
  }).filter(Boolean);
  const other = of.filter((m) => !(m.type in TYPE_COLORS));
  write(`moves/${kind === 'z' ? 'z-moves' : kind}.md`, `# ${title} (${of.length - other.length})\n\n${sections.join('\n\n')}`);
}

const count = (id) => mons.filter((m) => (id in CLASSES ? m.cls === id : m.tags.includes(id))).length;
const groupTable = (set) => mdTable(['Group', 'Pokemon', 'Meaning'], Object.entries(set).map(([id, [name, info]]) => [`[${name}](classes/${id}.md)`, count(id), info]));
write('README.md', `# Pokemon research

Made by \`tools/research.mjs\` from [PokeAPI](https://github.com/PokeAPI/pokeapi) data. Run it again rather than editing these files by hand: it overwrites them.

## Where to look

- [All Pokemon in one table](pokemon-index.md); one file each in \`pokemon/\`
- [Top 50 rankings](rankings.md): physical damage, special damage, physical defense, special defense and more
- Moves: [physical](moves/physical.md), [special](moves/special.md), [status](moves/status.md), [Z-Moves](moves/z-moves.md)
- Classes: below, one list each in \`classes/\`

## Classes

Every Pokemon has one class, from the shape of its base stats. These are this project's own rules, not an official system; they are in \`classOf\` in \`src/content/classes.js\`.

${groupTable(CLASSES)}

## Extra tags

${groupTable(TAGS)}

## What the numbers mean

- **Attack / Defense** are for physical moves; **Sp. Atk / Sp. Def** for special moves.
- **At level 50:** perfect IVs, no EVs, neutral nature.
- **Physical / special bulk:** level 50 HP × Defense (or Sp. Def) ÷ 100. Higher survives more.
- **Higher than:** the share of all Pokemon with a lower number.
- **Sweeper or attacker:** a hard hitter is a sweeper if Speed is its stand-out stat or is 100 or more.
- **Tier**, from the stat total: Early under 350, Middle 350–449, Strong 450–539, Elite 540 and up.
- **Moves** come from the newest main game that has the Pokemon, named above each table. "Learned by" counts level and TM learners.
- A blank effect (—) means PokeAPI has no English description for that move yet.
- Class, stats and abilities are for the usual form; other forms are listed on the same page. Egg and tutor moves are left out.
`);

console.log(`Pokemon ${mons.length}, moves ${moveList.length} (physical ${moveList.filter((m) => m.kind === 'physical').length}, special ${moveList.filter((m) => m.kind === 'special').length}, status ${moveList.filter((m) => m.kind === 'status').length}), no level list: ${mons.filter((m) => !m.level.length).length}, with game section: ${mons.filter((m) => unitsByDex.has(m.id.padStart(4, '0'))).length}`);
console.log(Object.keys({ ...CLASSES, ...TAGS }).map((id) => `${id} ${count(id)}`).join(', '));
console.log('moves without effect text:', moveList.filter((m) => !m.effect).length, '| types outside the 18:', moveList.filter((m) => !(m.type in TYPE_COLORS)).length);
