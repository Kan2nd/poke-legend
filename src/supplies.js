// Your potions in battle: a tray of what you carry. Drag one onto a Pokemon (its card at the
// bottom, or the Pokemon in the field), or click it and then click the Pokemon.
import { SUPPLIES } from './content/index.js';

export function createSupplies({ game, profile, ui, fieldHeroAt }) {
  const tray = document.getElementById('supplies');
  const party = document.getElementById('party');
  let drag = null; // { kind, x, y, moved, ghost }
  let armed = null; // a kind waiting for you to click a Pokemon

  const tiles = Object.entries(SUPPLIES).map(([kind, supply]) => {
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = 'supply';
    tile.dataset.kind = kind;
    tile.title = `${supply.name}: ${supply.info}. Drag onto a Pokémon.`;
    tile.innerHTML = `<img src="/items/${supply.sprite}.png" alt="" draggable="false"><span><strong>${supply.name}</strong><small>${supply.info}</small></span><b></b>`;
    tray.append(tile);
    return { kind, tile, count: tile.querySelector('b') };
  });

  const have = (kind) => (game.training || game.lesson ? Infinity : profile.supplyCount(kind));

  function refresh() {
    for (const { kind, tile, count } of tiles) {
      const n = have(kind);
      count.textContent = n === Infinity ? '∞' : `×${n}`;
      tile.disabled = n < 1;
      tile.classList.toggle('armed', armed === kind);
    }
  }

  // The Pokemon of yours under a screen point: a card, or the Pokemon in the field.
  function heroAt(event, kind) {
    const card = document.elementFromPoint(event.clientX, event.clientY)?.closest('.member');
    if (card) return game.heroes[[...party.children].indexOf(card)] ?? null;
    return fieldHeroAt(event, Boolean(SUPPLIES[kind]?.revive)) ?? null;
  }

  function mark(hero) {
    [...party.children].forEach((card, i) => card.classList.toggle('drop-target', game.heroes[i] === hero));
  }

  function disarm() {
    armed = null;
    ui.setNote('');
    refresh();
  }

  function use(hero, kind) {
    if (hero) game.useSupply(hero, kind);
    refresh();
  }

  tray.addEventListener('pointerdown', (event) => {
    const tile = event.target.closest('.supply');
    if (!tile || tile.disabled || event.button !== 0 || game.state !== 'playing') return;
    event.preventDefault();
    drag = { kind: tile.dataset.kind, x: event.clientX, y: event.clientY, moved: false, ghost: null };
  });

  window.addEventListener('pointermove', (event) => {
    if (!drag) return;
    drag.moved ||= Math.hypot(event.clientX - drag.x, event.clientY - drag.y) > 10;
    if (!drag.moved) return;
    if (!drag.ghost) {
      drag.ghost = document.createElement('img');
      drag.ghost.className = 'supply-ghost';
      drag.ghost.src = `/items/${SUPPLIES[drag.kind].sprite}.png`;
      document.body.append(drag.ghost);
    }
    drag.ghost.style.left = `${event.clientX}px`;
    drag.ghost.style.top = `${event.clientY}px`;
    mark(heroAt(event, drag.kind));
  });

  window.addEventListener('pointerup', (event) => {
    if (!drag) return;
    const { kind, moved, ghost } = drag;
    drag = null;
    ghost?.remove();
    mark(null);
    if (moved) use(heroAt(event, kind), kind);
    else {
      // a plain click: arm it, then click the Pokemon
      armed = armed === kind ? null : kind;
      ui.setNote(armed ? `${SUPPLIES[kind].name}: click a Pokémon (Esc cancels)` : '');
      refresh();
    }
  });

  // While one is armed, the next click goes to the Pokemon under it and nothing else.
  window.addEventListener('pointerdown', (event) => {
    if (!armed || event.target.closest('#supplies')) return;
    event.stopPropagation();
    event.preventDefault();
    const kind = armed;
    const hero = heroAt(event, kind);
    disarm();
    use(hero, kind);
  }, true);

  return {
    refresh,
    cancel() {
      drag?.ghost?.remove();
      drag = null;
      mark(null);
      if (armed) disarm();
    },
  };
}
