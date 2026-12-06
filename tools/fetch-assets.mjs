// Downloads the sprites this prototype uses and records who made them.
// Run with: npm run assets
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { ANIMS as EFFECTS, animFile } from '../src/content/fx.js';
import { ITEMS, SUPPLIES } from '../src/content/items.js';
import { ROOT, loadUnits } from './content.mjs';
import { TILESETS, TILE_FILES, familyOf } from '../src/content/tilesets.js';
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

for (const file of Object.values(EFFECTS).map(animFile)) {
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

for (const { sprite, name } of [...Object.values(ITEMS), ...Object.values(SUPPLIES)]) {
  const size = await save(`${ITEM_SPRITES}/${sprite}.png`, join(ROOT, 'public', 'items', `${sprite}.png`));
  if (size) { total += size; count += 1; } else console.log(`Missing item picture: ${name}`);
}

for (const [name, path] of Object.entries(TILESETS)) {
  for (const file of TILE_FILES) {
    const size = await save(`${MAP_TILES.replace('pokefirered', familyOf(name).game)}/${path}/${file}`, join(ROOT, 'public', 'tiles', name, file));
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
)].join(', ').replace(/</g, '&lt;'); // a name like <ElGian> would vanish as an HTML tag

await writeFile(join(ROOT, 'CREDITS.md'), `# Credits

Personal, non-commercial fan prototype. Pokémon and all related names and designs belong to
Nintendo, Game Freak, Creatures and The Pokémon Company. None of the licences named here cover those rights.

## Pokémon sprites and portraits

From PMDCollab SpriteCollab (https://github.com/PMDCollab/SpriteCollab), shared for
non-commercial use with credit (CC BY-NC 4.0, https://creativecommons.org/licenses/by-nc/4.0/).
CHUNSOFT marks sprites taken from the Mystery Dungeon games.

${credits.map((c) => `- ${c.name} ${c.kind}: ${contributors(c.text)}`).join('\n')}

## Pokémon data

Types, base stats, evolutions and rarity flags of the Kanto and Johto Pokémon (#1 to #251) came from
PokeAPI (https://pokeapi.co). HP, attack, speed and egg rarity in the unit files are derived from
them for this game.

Which moves each Pokémon learns, and at what level (\`src/content/gameLearnsets.js\`), was generated
from PokeAPI's data files (https://github.com/PokeAPI/pokeapi, \`data/v2/csv\`). So were the base stats
in \`src/content/baseStats.js\` and the pages in \`research/\`, which cover all 1025 Pokémon.

## Move effects

Animated effects from PMDCollab RawAsset (https://github.com/PMDCollab/RawAsset), taken from the
Pokémon Mystery Dungeon games. The lightning picture is from Pokémon Showdown
(https://play.pokemonshowdown.com/fx/).

## Class effects

The slash, shield, drain and healer's mark are drawn with pixelfx (https://github.com/patch-gg/pixelfx),
MIT licence, Copyright (c) 2026 Patch and Copyright (c) 2026 Hugo Duprez. Its core and two of its effects
(double slash, shield block, the latter with a size option added here) are in \`src/vendor/pixelfx\`, with
its licence and notices; the drain and the mark are new effects written for this game with its tools.
Parts of pixelfx adapt Sprite Fusion's effects (Hugo Duprez, MIT,
https://www.spritefusion.com/pixel-art-vfx) and Hollow Crown (rehan-remade, MIT,
https://github.com/rehan-remade/hollow-crown).

## Font

Pixelify Sans (https://github.com/eifetx/Pixelify-Sans), Copyright 2021 The Pixelify Sans Project Authors,
SIL Open Font License 1.1, taken from Google Fonts (https://github.com/google/fonts). The font file is in
\`public/fonts\` with its licence beside it (\`PixelifySans-OFL.txt\`).

## Menu and map animation

The held-step motion, shared clock and layering of the title, menu and maps follow the method of pixelcore
(https://github.com/xikhar/pixelcore, MIT licence, Copyright (c) 2026 Shikhar). Only the ideas are used; none of
its code or art is in the game.

## Map tiles

Trees, ground, water, rocks and buildings are Pokémon FireRed map tiles from the pret/pokefirered
decompilation (https://github.com/pret/pokefirered). They are the original game's artwork. So are the
rocks, cut trees, boulders, tall grass and ripples in \`public/fx/gba\`. The shores of water, lava and ice
are made from the same games' squares.
The harbours (stone quays, houses, boats, cargo) are Pokémon Emerald map tiles, the same way, from
the pret/pokeemerald decompilation (https://github.com/pret/pokeemerald).

## Village scenery

The houses, trees and village things of Route 29 are from "Serene Village - revamped" by LimeZu
(https://limezu.itch.io/serenevillagerevamped), used under CC BY 4.0
(https://creativecommons.org/licenses/by/4.0/). The game cuts pieces out of the sheet and trims empty
rows under them. The tall grass drawn beside them is this game's own.

## Sounds

The move, hit and menu sounds are from the asset repository of the fan game PokeRogue
(https://github.com/pagefaultgames/pokerogue-assets), which shares what it can license under
CC BY-NC-SA 4.0. The recordings are largely from the Pokemon games, and belong to their owners.
Fetched by \`node tools/fetch-sounds.mjs\`.

## Item pictures

From the PokeAPI sprites collection (https://github.com/PokeAPI/sprites).
That repository states that all image contents are Copyright The Pokémon Company.

## Software

- three.js (https://threejs.org), MIT licence, by the three.js authors: draws the battlefield.
- Vite (https://vite.dev), MIT licence, by VoidZero and the Vite contributors: builds and serves the game.
- Node.js (https://nodejs.org): runs the launcher and the tools.

The game uses the fonts already on your computer; none are shipped with it.

## Ideas

- The party combat (drag your fighters onto their targets) is inspired by the game *Legend of Roland*.
  Nothing from that game is used.
- Moves, types, abilities, places and battle rules follow the Pokémon games.

## Made with help from

- Claude Code (https://claude.com/claude-code), Anthropic's AI coding assistant, wrote much of the code
  with the author.
- The *impeccable* design skill by Paul Bakaus (https://github.com/pbakaus/impeccable, Apache 2.0) guided
  the menu design. None of its code is in this project.
- *Claude Code Game Studios* by Donchitos (https://github.com/Donchitos/Claude-Code-Game-Studios, MIT) was
  read for level-design ideas. None of its files are in this project.

## This game's own work

The code, menus, title scene, world maps, move and type symbols, app icons and the scenery drawn in
\`src/pixelart.js\`.
`);

console.log(`Saved ${count} files, ${(total / 1024).toFixed(0)} KB`);
