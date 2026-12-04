// What makes clicking feel alive: a burst of pixels and a tick where you press, a ring where you
// send a Pokemon, a note saying what a click did, and coins that count to their new total.
// Its look is in polish.css.
const NOTE_SECONDS = 2.4;
const still = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function createPolish({ sound }) {
  const add = (tag, attributes) => {
    const node = document.createElement(tag);
    Object.entries(attributes).forEach(([name, value]) => node.setAttribute(name, value));
    document.body.append(node);
    return node;
  };
  const sparks = add('div', { id: 'sparks', 'aria-hidden': 'true' });
  const notes = add('div', { id: 'toasts', role: 'status' });
  let had = null; // the coins last shown

  // Something short-lived at a place on the screen.
  function flash(className, x, y, { html = '', text = '', ms = 500 } = {}) {
    const node = document.createElement('div');
    node.className = className;
    node.style.left = `${x}px`;
    node.style.top = `${y}px`;
    if (html) node.innerHTML = html;
    if (text) node.textContent = text;
    sparks.append(node);
    setTimeout(() => node.remove(), ms);
  }

  const burst = (x, y) => { if (!still()) flash('spark', x, y, { html: '<i></i>'.repeat(6) }); };
  // Where an order landed: 'go' on the floor, 'foe' on an enemy.
  const ping = (x, y, kind = 'go') => { if (!still()) flash(`ping ${kind}`, x, y); };

  function toast(text) {
    const node = document.createElement('p');
    node.textContent = text;
    notes.append(node);
    while (notes.children.length > 3) notes.firstElementChild.remove();
    setTimeout(() => node.classList.add('going'), NOTE_SECONDS * 1000);
    setTimeout(() => node.remove(), NOTE_SECONDS * 1000 + 200);
  }

  // Called after a screen is drawn: counts its coins up or down from what was shown before.
  function tally(total) {
    const node = document.querySelector('#screen .coins, #screen .coin-plaque');
    if (!node) return;
    const from = had;
    had = total;
    if (from === null || from === total || still()) return;
    const began = performance.now();
    const count = (now) => {
      const share = Math.max(0, Math.min(1, (now - began) / 550));
      node.textContent = Math.round(from + (total - from) * (1 - (1 - share) ** 3)).toLocaleString();
      if (share < 1 && node.isConnected) requestAnimationFrame(count);
    };
    requestAnimationFrame(count);
    const box = node.getBoundingClientRect();
    flash(`coin-change${total < from ? ' spent' : ''}`, box.left + box.width / 2, box.bottom + 2, {
      text: `${total > from ? '+' : '−'}${Math.abs(total - from).toLocaleString()}`, ms: 1100,
    });
  }

  // Every button answers the press. In capture, before a screen redraws and drops the button.
  document.addEventListener('click', (event) => {
    const button = event.target.closest?.('button, [role="button"]');
    if (!button || button.disabled) return;
    let { clientX: x, clientY: y } = event;
    if (!event.detail) { // pressed with the keyboard
      const box = button.getBoundingClientRect();
      x = box.left + box.width / 2;
      y = box.top + box.height / 2;
    }
    burst(x, y);
    // moves and team cards have sounds of their own
    if (!button.closest('#party, #moves, #sound')) sound.play('click');
  }, true);

  return { burst, ping, toast, tally };
}
