// Downloads the sprites this prototype uses and records who made them.
// Run with: npm run assets
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { ANIMS as EFFECTS } from '../src/content/fx.js';
import { ITEMS } from '../src/content/items.js';
import { ROOT, loadUnits } from './content.mjs';
import { TILESETS, TILE_FILES } from '../src/content/tilesets.js';
import { ENEMIES } from '../src/content/enemies.js';

const PMD = 'https://raw.githubusercontent.com/PMDCollab/SpriteCollab/master';
const FX = 'https://play.pokemonshowdown.com/fx';
const PARTICLES = 'https://raw.githubusercontent.com/PMDCollab/RawAsset/master/Particle';
const MAP_TILES = 'https://raw.githubusercontent.com/pret/pokefirered/master/data/tilesets';
const ITEM_SPRITES = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items';

// What to download is read from the unit and move files, so adding one needs no change here.
const units = await loadUnits();
const POKEMON = Object.fromEntries([...Object.values(units), ...Object.values(ENEMIES).filter((e) => !e.dummy)].map((u) => [u.dex, u.name]));
const ANIMS = ["Idle", "Walk", "Attack", "Shoot", "Charge", "Hurt", "Faint", "Sleep"];

async function get(url) {
  const res = await fetch(url);
  if (!res.ok) return null;
  return Buffer.from(await res.arrayBuffer());
}

// Returns the file's size. Files already on disk are not downloaded again.
async function save(url, path) {
  try {
    return (await stat(path)).size;
  } catch { /* not there yet */ }
  const data = await get(url);
  if (!data) return false;
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, data);
  return data.length;
}

const text = async (url, path) => ((await save(url, path)) ? readFile(path, 'utf8') : null);

function parseAnimData(xml) {
  const anims = {};
  for (const [, body] of xml.matchAll(/<Anim>([\s\S]*?)<\/Anim>/g)) {
    const tag = (t) => body.match(new RegExp(`<${t}>(.*?)</${t}>`))?.[1];
    anims[tag('Name')] = {
      copyOf: tag('CopyOf'),
      w: Number(tag('FrameWidth')),
      h: Number(tag('FrameHeight')),
      hit: tag('HitFrame') ? Number(tag('HitFrame')) : null,
      durations: [...body.matchAll(/<Duration>(\d+)<\/Duration>/g)].map((m) => Number(m[1])),
    };
  }
  return anims;
}

let total = 0;
let count = 0;
const manifest = {};
const credits = [];

async function fetchPokemon([dex, name]) {
  const dir = join(ROOT, 'public', 'sprites', dex);
  const xml = await text(`${PMD}/sprite/${dex}/AnimData.xml`, join(dir, 'AnimData.xml'));
  if (!xml) { console.log(`Missing sprites: ${name}`); return; }
  const all = parseAnimData(xml);
  const entry = { name, anims: {} };

  await Promise.all(ANIMS.map(async (anim) => {
    let source = anim;
    if (!all[source]) return;
    while (all[source].copyOf) source = all[source].copyOf;
    const [sheet, shadow] = await Promise.all([
      save(`${PMD}/sprite/${dex}/${source}-Anim.png`, join(dir, `${source}-Anim.png`)),
      save(`${PMD}/sprite/${dex}/${source}-Shadow.png`, join(dir, `${source}-Shadow.png`)),
    ]);
    if (!sheet || !shadow) return;
    total += sheet + shadow;
    count += 2;
    const { w, h, hit, durations } = all[source];
    entry.anims[anim] = { file: source, w, h, hit, durations };
  }));
  // Keep the animations in a steady order, whatever finished first.
  entry.anims = Object.fromEntries(ANIMS.filter((a) => entry.anims[a]).map((a) => [a, entry.anims[a]]));
  manifest[dex] = entry;

  const portrait = await save(`${PMD}/portrait/${dex}/Normal.png`, join(dir, 'portrait.png'));
  if (portrait) { total += portrait; count += 1; } else console.log(`Missing portrait: ${name}`);
  for (const kind of ['sprite', 'portrait']) {
    const list = await text(`${PMD}/${kind}/${dex}/credits.txt`, join(dir, `credits-${kind}.txt`));
    if (list) credits.push({ dex, name, kind, text: list });
  }
}

const queue = Object.entries(POKEMON).sort();
let next = 0;
await Promise.all(Array.from({ length: 6 }, async () => {
  while (next < queue.length) {
    await fetchPokemon(queue[next++]);
    if (next % 25 === 0) console.log(`${next}/${queue.length} Pokemon`);
  }
}));
credits.sort((a, b) => a.dex.localeCompare(b.dex) || a.kind.localeCompare(b.kind));

for (const file of Object.values(EFFECTS)) {
  const size = await save(`${PARTICLES}/${file}.png`, join(ROOT, 'public', 'anim', `${file}.png`));
  if (size) { total += size; count += 1; } else console.log(`Missing effect: ${file}`);
}
// FireRed's own field objects and effects (rocks, cut-trees, boulders, grass, ripples).
const GBA = 'https://raw.githubusercontent.com/pret/pokefirered/master/graphics';
for (const file of ['object_events/pics/misc/rock_smash_rock', 'object_events/pics/misc/cut_tree', 'object_events/pics/misc/strength_boulder',
  'field_effects/pics/tall_grass', 'field_effects/pics/ripple', 'field_effects/pics/jump_tall_grass']) {
  const size = await save(`${GBA}/${file}.png`, join(ROOT, 'public', 'fx', 'gba', `${file.split('/').pop()}.png`));
  if (size) { total += size; count += 1; } else console.log(`Missing object picture: ${file}`);
}
// The one still picture still taken from Pokemon Showdown.
const bolt = await save(`${FX}/lightning.png`, join(ROOT, 'public', 'fx', 'lightning.png'));
if (bolt) { total += bolt; count += 1; }

for (const { sprite, name } of Object.values(ITEMS)) {
  const size = await save(`${ITEM_SPRITES}/${sprite}.png`, join(ROOT, 'public', 'items', `${sprite}.png`));
  if (size) { total += size; count += 1; } else console.log(`Missing item picture: ${name}`);
}

for (const [name, path] of Object.entries(TILESETS)) {
  for (const file of TILE_FILES) {
    const size = await save(`${MAP_TILES}/${path}/${file}`, join(ROOT, 'public', 'tiles', name, file));
    if (size) { total += size; count += 1; } else console.log(`Missing map tiles: ${name}/${file}`);
  }
}

await writeFile(join(ROOT, 'public', 'sprites', 'manifest.json'), JSON.stringify(manifest, null, 1));

// Turn contributor IDs into names where the repository lists them.
const names = {};
const table = (await get(`${PMD}/credit_names.txt`))?.toString('utf8') ?? '';
for (const line of table.split(/\r?\n/).slice(1)) {
  const [name, discord] = line.split('\t');
  if (discord) names[discord] = name || discord;
}
const contributors = (text) => [...new Set(
  text.split(/\r?\n/).filter(Boolean).map((line) => {
    const id = line.split('\t')[1];
    return names[id] || id;
  }),
)].join(', ');

await writeFile(join(ROOT, 'CREDITS.md'), `# Credits

Personal, non-commercial fan prototype. Pokémon and all related names and designs belong to
Nintendo, Game Freak and The Pokémon Company. The licence below does not cover those rights.

## Pokémon sprites and portraits

From PMDCollab SpriteCollab (https://github.com/PMDCollab/SpriteCollab), shared for
non-commercial use with credit (CC BY-NC 4.0, https://creativecommons.org/licenses/by-nc/4.0/).
CHUNSOFT marks sprites taken from the Mystery Dungeon games.

${credits.map((c) => `- ${c.name} ${c.kind}: ${contributors(c.text)}`).join('\n')}

## Pokémon data

Types, base stats, evolutions and rarity flags of the first 151 came from PokeAPI (https://pokeapi.co).
HP, attack, speed and egg rarity in the unit files are derived from them for this game.

## Move effects

Animated effects from PMDCollab RawAsset (https://github.com/PMDCollab/RawAsset), taken from the
Pokémon Mystery Dungeon games. The lightning picture is from Pokémon Showdown
(https://play.pokemonshowdown.com/fx/).

## Map tiles

Trees, ground, water and rocks are Pokémon FireRed map tiles from the pret/pokefirered
decompilation (https://github.com/pret/pokefirered). They are the original game's artwork.

## Item pictures

From the PokeAPI sprites collection (https://github.com/PokeAPI/sprites).
That repository states that all image contents are Copyright The Pokémon Company.
`);

console.log(`Saved ${count} files, ${(total / 1024).toFixed(0)} KB`);
