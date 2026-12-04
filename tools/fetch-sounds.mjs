// Downloads the recorded sounds the game plays: one for each of its moves that has one, plus a few
// general ones. From the PokeRogue fan game's asset repository (see CREDITS.md). Run once:
//   node tools/fetch-sounds.mjs
import { mkdir, writeFile, stat } from 'node:fs/promises';
import { MOVES } from '../src/content/moves.js';

const REPO = 'pagefaultgames/pokerogue-assets';
const HEADERS = { 'User-Agent': 'asset-fetch' };
const out = new URL('../public/sounds/', import.meta.url);
const GENERAL = {
  se: ['hit', 'hit_strong', 'hit_weak', 'faint', 'restore', 'shing', 'charge', 'level_up_fanfare'],
  ui: ['select', 'menu_open'],
};

const plain = (name) => name.toLowerCase().replace(/[^a-z0-9]/g, '');

async function get(url) {
  const response = await fetch(url, { headers: HEADERS });
  if (!response.ok) throw new Error(`${response.status} for ${url}`);
  return response;
}
const list = async (folder) => (await (await get(`https://api.github.com/repos/${REPO}/git/trees/HEAD:audio%2F${folder}`)).json()).tree;

// what to fetch: [folder, file in the repository, size, name to save as]
const wanted = [];
const moves = {};
const files = (await list('battle_anims'))
  .map((file) => ({ ...file, match: file.path.match(/^PRSFX- (.*?)\s*(\d*)\.(wav|m4a)$/i) }))
  .filter((file) => file.match);
for (const name of new Set(Object.values(MOVES).map((move) => move.name))) {
  // a move with several parts: the first one, which is the move leaving
  const own = files.filter((f) => plain(f.match[1]) === plain(name)).sort((a, b) => Number(a.match[2] || 0) - Number(b.match[2] || 0));
  if (!own.length) continue;
  const saved = `moves/${plain(name)}.${own[0].match[3].toLowerCase()}`;
  moves[plain(name)] = saved;
  wanted.push(['battle_anims', own[0].path, own[0].size, saved]);
}
for (const [folder, names] of Object.entries(GENERAL)) {
  const there = await list(folder);
  for (const name of names) {
    const file = there.find((f) => f.path === `${name}.wav`);
    if (!file) throw new Error(`no ${folder}/${name}.wav`);
    wanted.push([folder, file.path, file.size, `general/${name}.wav`]);
  }
}
console.log(`${wanted.length} files, ${(wanted.reduce((n, w) => n + w[2], 0) / 1e6).toFixed(1)} MB`);

await mkdir(new URL('moves/', out), { recursive: true });
await mkdir(new URL('general/', out), { recursive: true });
let fetched = 0;
const queue = [...wanted];
async function worker() {
  for (let next = queue.shift(); next; next = queue.shift()) {
    const [folder, path, size, saved] = next;
    const target = new URL(saved, out);
    if ((await stat(target).catch(() => null))?.size === size) continue;
    const url = `https://raw.githubusercontent.com/${REPO}/HEAD/audio/${folder}/${encodeURIComponent(path)}`;
    const data = Buffer.from(await (await get(url)).arrayBuffer());
    const kind = data.toString('latin1', 0, 4) === 'RIFF' || data.toString('latin1', 4, 8) === 'ftyp';
    if (data.length !== size || !kind) throw new Error(`${path}: not the sound that was listed`);
    await writeFile(target, data);
    fetched++;
  }
}
await Promise.all(Array.from({ length: 6 }, worker));
await writeFile(new URL('manifest.json', out), JSON.stringify(moves));
console.log(`downloaded ${fetched}; ${Object.keys(moves).length} moves have a sound`);
