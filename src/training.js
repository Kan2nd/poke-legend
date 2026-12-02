// The panel shown on the training ground: damage done, a log of every hit, and the dummies'
// types, so you can try any move against any type.
import { TYPE_COLORS } from './content/index.js';
import { title } from './icons.js';

const TYPES = Object.keys(TYPE_COLORS);
const WINDOW = 8; // seconds of damage the DPS counts

export function createTraining({ game, onLeave }) {
  const panel = document.getElementById('training');
  const options = (selected, blank) => `${blank ? '<option value="">None</option>' : ''}${TYPES.map((t) => `<option value="${t}"${t === selected ? ' selected' : ''}>${title(t)}</option>`).join('')}`;
  panel.innerHTML = `
    <header class="t-head"><strong>Training</strong><button type="button" class="t-btn" data-t="leave">Leave</button></header>
    <div class="t-stats">
      <span><small>Damage / sec</small><b data-out="dps">0</b></span>
      <span><small>Total</small><b data-out="total">0</b></span>
      <button type="button" class="t-btn" data-t="reset">Reset</button>
    </div>
    <fieldset class="t-types"><legend>Dummy type</legend>
      <select data-type="0" aria-label="First type">${options('normal')}</select>
      <select data-type="1" aria-label="Second type">${options('', true)}</select>
    </fieldset>
    <label class="t-check"><input type="checkbox" data-t="back"> Dummies fire back</label>
    <ol class="t-log" aria-label="Recent hits"></ol>`;
  const log = panel.querySelector('.t-log');
  const out = (name) => panel.querySelector(`[data-out="${name}"]`);
  let hits = [];
  let total = 0;

  const types = () => {
    const [a, b] = [...panel.querySelectorAll('select')].map((s) => s.value);
    return b && b !== a ? [a, b] : [a];
  };
  function reset() {
    hits = [];
    total = 0;
    log.replaceChildren();
    out('total').textContent = '0';
    out('dps').textContent = '0';
  }

  panel.addEventListener('change', (event) => {
    if (event.target.matches('select')) game.setDummies([types(), types(), types()]);
    if (event.target.matches('[data-t="back"]') && game.training) game.training.fightBack = event.target.checked;
  });
  panel.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (button?.dataset.t === 'reset') { reset(); game.setDummies([types(), types(), types()]); }
    if (button?.dataset.t === 'leave') onLeave();
  });

  function hit({ attacker, target, move, amount, multiplier, critical }) {
    if (!game.training || attacker.team !== 'hero') return;
    hits.push({ at: game.clock, amount });
    total += amount;
    const row = document.createElement('li');
    const kind = multiplier > 1 ? 'super' : multiplier < 1 ? 'weak' : '';
    row.innerHTML = `<span>${attacker.name} · ${move.name}</span><b class="${kind}">${amount}${critical ? '!' : ''}</b><small>×${multiplier}</small>`;
    row.title = `${attacker.name} used ${move.name} on ${target.name}`;
    log.prepend(row);
    while (log.children.length > 9) log.lastChild.remove();
  }

  function update() {
    if (panel.hidden) return;
    hits = hits.filter((h) => game.clock - h.at <= WINDOW);
    const span = Math.min(WINDOW, Math.max(1, game.clock - (game.training?.since ?? 0)));
    const dps = String(Math.round(hits.reduce((sum, h) => sum + h.amount, 0) / span));
    if (out('dps').textContent !== dps) out('dps').textContent = dps;
    const sum = String(total);
    if (out('total').textContent !== sum) out('total').textContent = sum;
  }

  return {
    types,
    show() { reset(); panel.hidden = false; panel.querySelector('[data-t="back"]').checked = false; },
    hide() { panel.hidden = true; },
    hit,
    update,
  };
}
