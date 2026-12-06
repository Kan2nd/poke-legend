// Battle HUD: team cards, move buttons, health bars, floating text and the zone prompt.
import * as THREE from 'three';
import { MOVES, PACE, TYPE_COLORS, SELF_KINDS, effectiveness, verdict, swing, ROLE_INFO, roleOf, categoryOf, guardFactor } from './content/index.js';
import { itemTile, moveIcon, title, typeChips } from './icons.js';
import { CATEGORY_NAMES } from './symbols.js';
import { STATUS } from './game.js';

// "×2", "×½" and so on, for a damage move against some types.
// On harder difficulties the matchup counts for more, and the number says so (×2.5 on Hard).
function matchup(moveId, types, difficulty) {
  const move = MOVES[moveId];
  if (SELF_KINDS.has(move.kind) && move.kind !== 'nova') return null;
  if (!move.power && !move.status) return null;
  const multiplier = effectiveness(move.type, types);
  const result = verdict(multiplier);
  const felt = swing(multiplier, difficulty);
  const plain = { 0.25: '¼', 0.5: '½' }[felt];
  const short = multiplier === 0 ? 'No effect' : multiplier === 1 ? '×1' : `×${plain ?? +felt.toFixed(felt < 1 ? 2 : 1)}`;
  return { multiplier, short, kind: result?.kind ?? 'even', text: result?.text ?? 'Normal damage' };
}

const STAT_SHORT = { atk: 'Atk', def: 'Def', spd: 'Speed', acc: 'Accuracy', eva: 'Evasion', crit: 'Crit' };

export function createUI(camera) {
  let game = null;
  const el = (id) => document.getElementById(id);
  const labels = el('labels');
  const bars = new Map();
  let members = [];
  let moveButtons = [];
  let picks = []; // the healer's choice of friends
  let shownHero = null;
  let bannerTimer = null;
  let ordered = false; // has the player given any order yet?
  let note = ''; // a message that replaces the hint, for example while a potion is picked up
  let tip = ''; // advice shown there for a while
  let tipTimer = null;

  function toScreen(point) {
    const p = new THREE.Vector3().copy(point).project(camera);
    return { x: (p.x + 1) / 2 * window.innerWidth, y: (1 - p.y) / 2 * window.innerHeight };
  }

  // Where each kind of floating text sits relative to the Pokemon's head.
  const LIFT = { super: -22, weak: -22, immune: -16, critical: -38, status: -10, move: -4, heal: 8, dmg: 14 };

  function popup(point, text, kind) {
    const node = document.createElement('div');
    node.className = `pop ${kind}`;
    node.textContent = text;
    const { x, y } = toScreen(point);
    const first = kind.split(' ')[0];
    node.style.left = `${x + (Math.random() - 0.5) * (first === 'dmg' ? 56 : 18)}px`;
    node.style.top = `${y + (LIFT[first] ?? 0)}px`;
    node.addEventListener('animationend', () => node.remove());
    labels.append(node);
  }

  function banner(text) {
    const node = el('banner');
    node.textContent = text;
    node.hidden = false;
    clearTimeout(bannerTimer);
    bannerTimer = setTimeout(() => { node.hidden = true; }, 1600);
  }

  function advise(text, seconds = 7) {
    tip = text;
    clearTimeout(tipTimer);
    tipTimer = setTimeout(() => { tip = ''; }, seconds * 1000);
  }

  // Returns the cards so the caller can attach dragging to them.
  function buildParty(game) {
    shownHero = null;
    ordered = false;
    el('party').replaceChildren();
    el('party').style.setProperty('--count', game.heroes.length);
    members = game.heroes.map((hero, index) => {
      const card = document.createElement('div');
      card.className = 'member';
      card.style.setProperty('--mon', hero.def.color);

      const main = document.createElement('button');
      main.type = 'button';
      main.className = 'member-main';
      main.title = `${hero.name} (key ${index + 1}). Drag onto an enemy or the floor.`;
      main.innerHTML = `
        <span class="who">
          <span class="pic"><kbd>${index + 1}</kbd><img class="face" src="/sprites/${hero.dex}/portrait.png" alt="" draggable="false">${hero.def.item ? itemTile(hero.def.item) : ''}</span>
          <span class="who-text">
            <span class="name">${hero.name}<small>Lv ${hero.def.level}</small></span>
            <span class="types">${typeChips(hero.types)}<i class="role" title="${ROLE_INFO[roleOf(hero.def)].info}">${ROLE_INFO[roleOf(hero.def)].name}</i></span>
            <span class="status"></span>
            <span class="health"><span></span><span class="bar"><i></i></span></span>
          </span>
        </span>`;
      main.addEventListener('click', () => game.select(hero));

      const foot = document.createElement('div');
      foot.className = 'member-foot';
      const minis = hero.def.skills.map((id) => ({ id, icon: moveIcon(id), was: 0 }));
      foot.append(...minis.map((m) => m.icon));
      for (let i = minis.length; i < 3; i++) {
        const gap = document.createElement('span');
        gap.className = 'mini-empty';
        gap.title = 'Not learned yet';
        foot.append(gap);
      }

      card.append(main, foot);
      el('party').append(card);
      return {
        hero, card, main, minis,
        status: main.querySelector('.status'),
        health: main.querySelector('.health'),
        hpText: main.querySelector('.health > span'),
        fill: main.querySelector('.health i'),
      };
    });
    return members;
  }

  function buildMoves(game) {
    shownHero = game.selected;
    const panel = el('moves');
    panel.style.setProperty('--mon', shownHero.def.color);
    const heading = document.createElement('div');
    heading.className = 'moves-title';
    heading.textContent = `${shownHero.name}'s moves`;
    moveButtons = shownHero.def.skills.map((id, index) => {
      const move = MOVES[id];
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'move-btn';
      const category = categoryOf(move);
      button.title = `${move.name}: ${move.info}. ${title(move.type)} type, ${CATEGORY_NAMES[category]}. Recharges in ${Math.round(move.cooldown * PACE.cooldown)}s.${move.friendly ? ' Hurts your own Pokémon inside its area too.' : ''}`;
      const icon = moveIcon(id);
      const text = document.createElement('span');
      text.className = 'move-text';
      // what it is (type, physical or special), then what it does
      text.innerHTML = `<strong>${move.name}</strong><span class="tags">${typeChips([move.type])}<i class="side cat-${category}">${CATEGORY_NAMES[category]}</i>${category === 'status' ? '' : `<i class="power">${move.power}</i>`}</span><span>${move.info}${move.friendly ? ' · hits friends too' : ''}</span><em></em>`;
      const side = document.createElement('span');
      side.className = 'move-side';
      side.innerHTML = `<kbd>${'QWE'[index]}</kbd><span class="vs"></span>`;
      button.append(icon, text, side);
      button.addEventListener('click', () => game.useSkill(shownHero, index));
      return { id, button, icon, state: text.querySelector('em'), vs: side.querySelector('.vs'), was: shownHero.cooldowns[id] ?? 0 };
    });
    const empty = [0, 1, 2].slice(moveButtons.length).map((index, i) => {
      const later = shownHero.def.upcoming?.[i];
      const slot = document.createElement('div');
      slot.className = 'move-empty';
      slot.innerHTML = `<kbd>${'QWE'[index]}</kbd><span>${later ? `<strong>${MOVES[later.move].name}</strong><em>Learned at Lv ${later.level}</em>` : '<strong>No move</strong><em>Nothing more to learn</em>'}</span>`;
      return slot;
    });
    picks = shownHero.def.healer ? healPicks(game, shownHero) : [];
    const picker = [];
    if (picks.length) {
      const box = document.createElement('div');
      box.className = 'heal-pick';
      box.setAttribute('role', 'group');
      box.setAttribute('aria-label', `Who ${shownHero.name} heals`);
      box.innerHTML = '<span>Who to heal</span><div></div>';
      box.lastChild.append(...picks.map((p) => p.button));
      picker.push(box);
    }
    panel.replaceChildren(heading, ...picker, ...moveButtons.map((m) => m.button), ...empty);
  }

  // A button for each friend (the healer itself too), and one to leave the choice to it.
  function healPicks(game, healer) {
    const make = (friend, label, inner) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = friend ? 'pick-face' : 'pick-auto';
      button.title = label;
      button.setAttribute('aria-label', label);
      button.innerHTML = inner;
      button.addEventListener('click', () => (friend ? game.assist(healer, friend) : game.autoAssist(healer)));
      return { friend, button, fill: button.querySelector('i i') };
    };
    return [
      make(null, 'Auto: heal whoever is hurt the most', 'Auto'),
      ...game.heroes.map((friend) => make(friend, friend === healer ? `Heal itself (${friend.name})` : `Heal ${friend.name}`,
        `<img src="/sprites/${friend.dex}/portrait.png" alt="" draggable="false"><i><i></i></i>`)),
    ];
  }

  // Draws one icon's recharge; flashes it the moment the move comes back.
  function recharge(item, hero) {
    const left = hero.dead ? 0 : hero.cooldowns[item.id] ?? 0;
    item.icon.style.setProperty('--cd', Math.min(1, left / (hero.cooldownMax?.[item.id] || MOVES[item.id].cooldown)).toFixed(3));
    const seconds = left > 0 ? String(Math.ceil(left)) : '';
    const number = item.icon.querySelector('b');
    if (number.textContent !== seconds) number.textContent = seconds;
    if (item.was > 0 && left === 0 && !hero.dead) {
      item.icon.classList.add('flash');
      item.icon.addEventListener('animationend', () => item.icon.classList.remove('flash'), { once: true });
    }
    item.was = left;
    return left;
  }

  function statusOf(hero) {
    if (hero.dead) return 'Fainted';
    const ailments = Object.keys(hero.status).map((id) => STATUS[id].label);
    const changes = Object.entries(hero.stages).filter(([, s]) => s.n)
      .map(([stat, s]) => `${STAT_SHORT[stat]} ${(s.n > 0 ? '▲' : '▼').repeat(Math.abs(s.n))}`);
    if (ailments.length || changes.length) return [...ailments, ...changes].join(' · ');
    if (hero.armed) return 'Choosing a target';
    if (hero.ally && !hero.ally.dead) return `Healing ${hero.ally === hero ? 'itself' : hero.ally.name}`;
    const target = hero.queued?.target ?? hero.target;
    if (target && !target.dead) return `${hero.moving ? 'Closing in on' : 'Attacking'} ${target.name}`;
    if (hero.destination) return 'Moving';
    if (hero.autoHeal) return 'Watching the team';
    return hero.inGrass ? 'Hidden in tall grass' : 'Waiting for orders';
  }

  function setText(node, text) {
    if (node.textContent !== text) node.textContent = text;
  }

  function removeBar(unit) {
    bars.get(unit)?.remove();
    bars.delete(unit);
  }

  function updateHint(game) {
    const hint = el('hint');
    const hero = game.selected;
    let text = '';
    if (note) text = note;
    else if (tip) text = tip;
    else if (game.state === 'playing' && hero?.armed) text = `${MOVES[hero.armed].name}: click an enemy (Esc cancels)`;
    else if (game.state === 'playing' && !ordered) text = 'Drag a Pokémon onto an enemy or the floor';
    else if (game.state === 'playing' && hero?.def.healer && !hero.ally && !hero.autoHeal) text = `Pick who ${hero.name} heals under "Who to heal", or drag it onto a friend`;
    setText(hint, text);
    hint.classList.toggle('urgent', Boolean(hero?.armed) || Boolean(note));
    hint.classList.toggle('advice', Boolean(tip) && text === tip); // (.tip is the title screen's)
    ordered ||= game.heroes.some((h) => h.target || h.destination || h.ally);
  }

  // The card beside the pointer: what this attack would do to the enemy under it.
  function preview(aim) {
    const box = el('preview');
    if (!aim) { box.hidden = true; return; }
    const { hero, enemy, friend, x, y } = aim;
    if (friend) {
      box.dataset.key = '';
      box.innerHTML = `<strong>Heal ${friend === hero ? 'itself' : friend.name}</strong><span>${hero.name}: ${MOVES[hero.def.healer].name}</span>`;
      box.hidden = false;
      box.style.left = `${Math.max(4, Math.min(x + 18, window.innerWidth - box.offsetWidth - 4))}px`;
      box.style.top = `${Math.max(4, y - box.offsetHeight - 10)}px`;
      return;
    }
    const moveId = hero.armed ?? hero.def.basic;
    const result = matchup(moveId, enemy.types, game?.difficulty);
    const far = enemy.perch ? game?.outOfReach(hero, enemy, moveId) : null;
    const key = `${hero.dex}${moveId}${enemy.dex}${far ?? ''}`;
    // How the foe's Defense or Sp. Def meets this move.
    const side = MOVES[moveId].special ? 'special' : 'physical';
    const guard = MOVES[moveId].power > 0 ? guardFactor(enemy.dex, MOVES[moveId].special) : 1;
    if (box.dataset.key !== key) {
      box.dataset.key = key;
      box.innerHTML = `
        <strong>${enemy.name}</strong>
        <span class="types">${typeChips(enemy.types)}${enemy.role ? `<i class="role">${ROLE_INFO[enemy.role].name}</i>` : ''}</span>
        <span>${hero.name}: ${MOVES[moveId].name}</span>
        ${far ? `<em class="immune">${far} Melee can't reach</em>` : result ? `<em class="${result.kind}">${result.text}</em>` : ''}
        ${guard >= 1.15 ? `<em class="super">Weak guard against ${side} moves</em>` : guard <= 0.87 ? `<em class="weak">Tough against ${side} moves</em>` : ''}`;
    }
    box.hidden = false;
    const left = x + 18 + box.offsetWidth > window.innerWidth ? x - 18 - box.offsetWidth : x + 18;
    box.style.left = `${Math.max(4, left)}px`;
    box.style.top = `${Math.max(4, Math.min(y + 14, window.innerHeight - box.offsetHeight - 4))}px`;
  }

  function update(current) {
    game = current; // the card beside the pointer asks it who can reach whom
    for (const unit of [...game.heroes, ...game.enemies, ...game.props]) {
      if (unit.def.boss) continue;
      // Rocks and bushes show their health only once damaged.
      if (unit.dead || (unit.team === 'prop' && unit.hp === unit.maxHp) || (unit.emerge && unit.emerge.t < 0)) { removeBar(unit); continue; }
      let bar = bars.get(unit);
      if (!bar) {
        bar = document.createElement('div');
        bar.innerHTML = '<i></i><b></b>';
        labels.prepend(bar);
        bars.set(unit, bar);
      }
      const { x, y } = toScreen(game.head(unit));
      bar.className = `hp ${unit.team}${unit.def.mini ? ' mini' : ''}${unit === game.selected ? ' selected' : ''}`;
      bar.style.left = `${x}px`;
      bar.style.top = `${y}px`;
      bar.firstChild.style.width = `${(unit.hp / unit.maxHp) * 100}%`;
      // where it is, when that decides who can reach it
      const where = !unit.perch ? '' : unit.perch === 'pool' ? `In ${unit.way.home}` : unit.low > 0 ? 'Swooping' : 'Up high';
      setText(bar.lastChild, where);
      bar.lastChild.className = unit.perch === 'pool' ? unit.way.home : unit.perch === 'air' ? (unit.low > 0 ? 'low' : 'air') : '';
    }

    for (const m of members) {
      const { hero } = m;
      m.card.classList.toggle('selected', hero === game.selected);
      m.card.classList.toggle('down', hero.dead);
      m.main.setAttribute('aria-pressed', String(hero === game.selected));
      const status = statusOf(hero);
      setText(m.status, status);
      m.status.classList.toggle('waiting', status === 'Waiting for orders');
      m.status.classList.toggle('ailing', !hero.dead && Object.keys(hero.status).length > 0);
      setText(m.hpText, String(Math.ceil(hero.hp)));
      m.fill.style.width = `${(hero.hp / hero.maxHp) * 100}%`;
      m.health.classList.toggle('low', hero.hp < hero.maxHp * 0.3);
      for (const mini of m.minis) {
        recharge(mini, hero);
        mini.icon.classList.toggle('armed', hero.armed === mini.id);
      }
    }

    if (game.selected && game.selected !== shownHero) buildMoves(game);
    for (const { friend, button, fill } of picks) {
      const chosen = friend ? !shownHero.autoHeal && shownHero.ally === friend : Boolean(shownHero.autoHeal);
      button.setAttribute('aria-pressed', String(chosen));
      button.disabled = shownHero.dead || Boolean(friend?.dead);
      if (!friend) continue;
      button.classList.toggle('tended', Boolean(shownHero.autoHeal) && shownHero.ally === friend);
      fill.style.width = `${(friend.hp / friend.maxHp) * 100}%`;
      fill.classList.toggle('low', friend.hp < friend.maxHp * 0.3);
    }
    const target = shownHero?.target && !shownHero.target.dead ? shownHero.target : null;
    for (const item of moveButtons) {
      const left = recharge(item, shownHero);
      const armed = shownHero.armed === item.id;
      const queued = shownHero.queued?.id === item.id;
      item.button.disabled = shownHero.dead || left > 0;
      item.button.classList.toggle('armed', armed);
      item.button.classList.toggle('queued', queued);
      let state = 'Ready';
      if (shownHero.dead) state = 'Fainted';
      else if (left > 0) state = `Recharging ${Math.ceil(left)}s`;
      else if (armed) state = 'Click an enemy';
      else if (queued) state = 'Moving into range';
      else if (!SELF_KINDS.has(MOVES[item.id].kind) && !target) state = 'Pick a target';
      else if (target?.perch && game.outOfReach(shownHero, target, item.id)) state = "Can't reach it there";
      setText(item.state, state);

      const result = target ? matchup(item.id, target.types, game?.difficulty) : null;
      setText(item.vs, result ? result.short : '');
      item.vs.className = `vs ${result?.kind ?? ''}`;
      item.vs.title = result ? `${result.text} against ${target.name}` : '';
    }

    updateHint(game);
    const zone = game.level?.zones[game.zone];
    const waves = game.waveCount > 1 ? ` · Wave ${Math.min(game.wave, game.waveCount)}/${game.waveCount}` : '';
    const where = game.level?.den ? game.level.name : `${game.level?.number} ${game.level?.name} · ${game.difficulty?.name} · Zone ${game.zone + 1}/${game.level?.zones.length}`;
    setText(el('wave'), game.heroes.length && zone ? `${where}${waves}` : '');
    const boss = game.enemies.find((e) => e.def.boss);
    el('boss').hidden = !boss;
    if (boss) {
      const [name, number] = el('boss').querySelectorAll('.boss-name > span');
      if (name.dataset.unit !== boss.name) {
        name.dataset.unit = boss.name;
        name.innerHTML = `${boss.name} <span class="types">${typeChips(boss.types)}</span>`;
      }
      setText(number, `${Math.ceil(boss.hp)} / ${boss.maxHp}`);
      el('boss').querySelector('i.fill').style.width = `${(boss.hp / boss.maxHp) * 100}%`;
    }
  }

  function clearMoves() {
    el('moves').replaceChildren();
    moveButtons = [];
    picks = [];
    shownHero = null;
  }

  // Shown between zones: what was earned, and the button to walk on.
  function showCleared(reward) {
    const box = el('cleared');
    if (!reward) { box.hidden = true; return; }
    el('cleared-reward').textContent = `+${reward.coins} coins · +${reward.xp} XP`;
    el('cleared-ups').textContent = reward.levelUps
      .map((u) => `${u.name} reached Lv ${u.level}${u.canEvolve ? ' and can evolve' : ''}`)
      .join('. ');
    box.hidden = false;
    el('next-zone').focus();
  }

  // Clears the battle HUD when leaving a level.
  function clear() {
    el('party').replaceChildren();
    members = [];
    clearMoves();
    preview(null);
    showCleared(null);
    el('banner').hidden = true;
    tip = '';
    labels.replaceChildren();
    bars.clear();
    for (const id of ['wave', 'hint']) el(id).textContent = '';
    el('boss').hidden = true;
  }

  const setNote = (text) => { note = text; };

  return { toScreen, popup, banner, tip: advise, setNote, buildParty, preview, update, removeBar, clearMoves, showCleared, clear };
}
