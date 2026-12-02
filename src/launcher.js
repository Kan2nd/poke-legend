// Started with "npm run play" (tools/play.mjs), progress lives in save/save.json and the game
// stops with its window. With "npm run dev" this returns null and the browser keeps the save.
import { SAVE_KEY } from './profile.js';

const HEADERS = { 'x-pokemon-legend': '1' };

function warn() {
  if (document.getElementById('save-warning')) return;
  const note = document.createElement('p');
  note.id = 'save-warning';
  note.setAttribute('role', 'alert');
  note.textContent = 'Progress is not being saved. Close this window and start the game again.';
  document.body.append(note);
}

export async function connectLauncher() {
  let answer;
  try {
    const response = await fetch('/__game/save', { cache: 'no-store' });
    if (!response.headers.get('content-type')?.startsWith('application/json')) return null;
    answer = await response.json();
  } catch {
    return null;
  }
  if (!answer.play) return null;

  // While this stays open the game keeps running.
  const line = new EventSource('/__game/alive');

  let text = answer.save;
  let queue = Promise.resolve(); // one write at a time, in order
  const write = (value) => {
    queue = queue
      .then(() => fetch('/__game/save', { method: 'POST', headers: HEADERS, body: value, keepalive: true }))
      .then((response) => { if (!response.ok) throw new Error('not saved'); })
      .catch(warn);
  };
  // The first time, bring along what this browser had already saved.
  if (text === null) {
    try {
      text = window.localStorage.getItem(SAVE_KEY);
    } catch { /* nothing to bring */ }
    if (text !== null) write(text);
  }

  return {
    storage: { getItem: () => text, setItem: (_, value) => { text = value; write(value); } },
    async quit() {
      await queue;
      line.close();
      await fetch('/__game/quit', { method: 'POST', headers: HEADERS }).catch(() => {});
      window.close();
      // Some windows may not close themselves.
      setTimeout(() => {
        document.body.innerHTML = '<p id="closed">Game closed. Your progress is saved. You can close this window.</p>';
      }, 300);
    },
  };
}
