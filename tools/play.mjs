// "npm run play": builds the game if anything changed, serves the built copy, opens it in its
// own window, and stops when that window is closed. Progress is kept in save/save.json.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { limitThreads } from './limits.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const saveDir = process.env.PL_SAVE_DIR ?? path.join(root, 'save');
const saveFile = path.join(saveDir, 'save.json');
const PORT = Number(process.env.PL_PORT) || 5180; // not the development port, so the two never share cached files
const URL_ = `http://localhost:${PORT}/`;
const GRACE = 8000; // long enough for a reload to come back

// Temporary files stay in the project folder too.
const tmp = path.join(root, '.tmp');
fs.mkdirSync(tmp, { recursive: true });
fs.mkdirSync(saveDir, { recursive: true });
process.env.TEMP = process.env.TMP = tmp;

const readSave = () => (fs.existsSync(saveFile) ? fs.readFileSync(saveFile, 'utf8') : null);

// Written to a second file first, so closing at a bad moment cannot leave half a save.
function writeSave(text) {
  JSON.parse(text);
  fs.writeFileSync(`${saveFile}.new`, text);
  fs.renameSync(`${saveFile}.new`, saveFile);
}

function openWindow() {
  if (process.env.PL_NO_WINDOW) return;
  const edge = [process.env['ProgramFiles(x86)'], process.env.ProgramFiles]
    .filter(Boolean)
    .map((folder) => path.join(folder, 'Microsoft', 'Edge', 'Application', 'msedge.exe'))
    .find((file) => fs.existsSync(file));
  const [command, args] = edge ? [edge, [`--app=${URL_}`, '--start-maximized']] : ['cmd', ['/c', 'start', '', URL_]];
  spawn(command, args, { detached: true, stdio: 'ignore' }).unref();
}

// The built game is out of date when any source file is newer than it.
function newest(dir) {
  let time = 0;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    time = Math.max(time, entry.isDirectory() ? newest(full) : fs.statSync(full).mtimeMs);
  }
  return time;
}
function stale() {
  const built = path.join(root, 'dist', 'index.html');
  if (!fs.existsSync(built)) return true;
  const sources = Math.max(newest(path.join(root, 'src')), newest(path.join(root, 'public')), fs.statSync(path.join(root, 'index.html')).mtimeMs);
  return sources > fs.statSync(built).mtimeMs;
}

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.png': 'image/png', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json', '.txt': 'text/plain',
  '.xml': 'application/xml', '.bin': 'application/octet-stream', '.pal': 'text/plain',
};
const dist = path.join(root, 'dist');
function serveFile(req, res) {
  let name = decodeURIComponent(req.url.split('?')[0]);
  if (name.endsWith('/')) name += 'index.html';
  let file = path.resolve(dist, `.${name}`);
  if (!file.startsWith(dist + path.sep)) { res.writeHead(403).end(); return; }
  if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) file = path.join(dist, 'index.html');
  const ext = path.extname(file);
  const cache = file.includes(`${path.sep}assets${path.sep}`) ? 'public, max-age=31536000, immutable' : 'no-cache';
  res.writeHead(200, { 'content-type': TYPES[ext] ?? 'application/octet-stream', 'cache-control': cache });
  fs.createReadStream(file).pipe(res);
}

// While the game is being built the window already shows this, and moves on by itself.
let building = false;
let buildFailed = null;
const BUILDING_PAGE = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Pokemon Legend</title><link rel="stylesheet" href="/loading.css"></head><body style="margin:0;background:#0b1c38">
<div id="loading"><h1>Pokémon Legend</h1>
<svg class="ball" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="29" fill="#f2f5fa"/><path d="M3 32a29 29 0 0 1 58 0Z" fill="#e5483f"/><rect x="3" y="29" width="58" height="6" fill="#1a2130"/><circle cx="32" cy="32" r="10" fill="#1a2130"/><circle cx="32" cy="32" r="5.5" fill="#f2f5fa"/><circle cx="32" cy="32" r="29" fill="none" stroke="#1a2130" stroke-width="3"/></svg>
<div class="track busy"><i></i></div>
<p role="status" id="say">Starting the server and putting the newest changes together…</p>
<p class="load-tip">This only happens after the game has changed.</p></div>
<script>
const check = () => fetch('/__game/ready', { cache: 'no-store' }).then((r) => r.json()).then((answer) => {
  if (answer.ready) return location.reload();
  if (answer.error) { document.getElementById('loading').classList.add('failed'); document.getElementById('say').textContent = 'Could not build the game: ' + answer.error; return; }
  setTimeout(check, 700);
}).catch(() => { document.getElementById('say').textContent = 'The game server has stopped. Start the game again.'; document.getElementById('loading').classList.add('failed'); });
check();
</script></body></html>`;

function serveBuilding(req, res) {
  if (req.url.split('?')[0] === '/loading.css') {
    res.writeHead(200, { 'content-type': 'text/css', 'cache-control': 'no-store' });
    fs.createReadStream(path.join(root, 'public', 'loading.css')).pipe(res);
    return;
  }
  // Only a page gets the waiting page; a picture or script asked for meanwhile gets "try again later".
  if (!(req.headers.accept ?? '').includes('text/html')) {
    res.writeHead(503, { 'cache-control': 'no-store', 'retry-after': '3' }).end();
    return;
  }
  res.writeHead(200, { 'content-type': TYPES['.html'], 'cache-control': 'no-store' });
  res.end(BUILDING_PAGE);
}

let server = null;
const windows = new Set(); // one open connection per game window
let closing = null;

async function stop(why) {
  console.log(why);
  clearTimeout(closing);
  for (const response of windows) response.end();
  setTimeout(() => process.exit(0), 1500).unref();
  server.close(() => process.exit(0));
}

function handle(req, res) {
  const route = `${req.method} ${req.url.split('?')[0]}`;
  // Other web pages cannot send this header here, so they cannot touch the save.
  if (req.method === 'POST' && req.headers['x-pokemon-legend'] !== '1') {
    res.writeHead(403).end();
    return;
  }
  if (route === 'GET /ready') {
    res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' });
    res.end(JSON.stringify({ ready: !building, error: buildFailed }));
  } else if (route === 'GET /save') {
    res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' });
    res.end(JSON.stringify({ play: true, save: readSave() }));
  } else if (route === 'POST /save') {
    let body = '';
    req.setEncoding('utf8');
    req.on('data', (chunk) => { body += chunk; if (body.length > 1e6) req.destroy(); });
    req.on('end', () => {
      try {
        writeSave(body);
        res.writeHead(204).end();
      } catch (error) {
        console.error(`Could not save: ${error.message}`);
        res.writeHead(500).end();
      }
    });
  } else if (route === 'GET /alive') {
    res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-store', connection: 'keep-alive' });
    res.write('retry: 1000\n\n');
    windows.add(res);
    clearTimeout(closing);
    res.on('close', () => {
      windows.delete(res);
      if (windows.size) return;
      clearTimeout(closing);
      closing = setTimeout(() => stop('Game window closed. Your progress is saved.'), GRACE);
    });
  } else if (route === 'POST /quit') {
    res.writeHead(204).end(() => stop('Quit from the main menu. Your progress is saved.'));
  } else {
    res.writeHead(404).end();
  }
}

// Already running? Then only open another window.
const running = await fetch(`${URL_}__game/save`, { signal: AbortSignal.timeout(1500) })
  .then((r) => r.json()).then((answer) => answer.play).catch(() => false);
if (running) {
  console.log('The game is already running. Opening a window.');
  openWindow();
  process.exit(0);
}

// Keep what you had at the start of this session, in case something goes wrong.
if (fs.existsSync(saveFile)) fs.copyFileSync(saveFile, path.join(saveDir, 'save.backup.json'));

building = stale();

server = http.createServer((req, res) => {
  if (req.url.startsWith('/__game/')) {
    req.url = req.url.slice('/__game'.length);
    handle(req, res);
  } else if (building) serveBuilding(req, res);
  else serveFile(req, res);
});
server.on('error', (error) => {
  console.error(`Could not start on port ${PORT}: ${error.message}\nClose whatever is using it and try again.`);
  process.exit(1);
});
await new Promise((resolve) => server.listen(PORT, 'localhost', resolve));
console.log(`Pokemon Legend is running at ${URL_}\nSave file: ${saveFile}\nClose the game window (or press Ctrl+C here) to stop.`);
openWindow();

if (building) {
  console.log('Building the game (only after changes)...');
  try {
    limitThreads(); // before the bundler is loaded
    const { build } = await import('vite');
    await build({ root, logLevel: 'error' });
    building = false;
    console.log('Ready.');
  } catch (error) {
    buildFailed = error.message;
    console.error(`Could not build the game: ${error.message}`);
  }
}
