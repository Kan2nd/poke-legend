// Main menu and its screens: adventure, team, item boxes, bag and the result of a run.
import {
  UNITS, MOVES, LEVELS, AREAS, ITEMS, RARITIES, MAX_STARS, BOXES, GROWTH, FORMATION, DIFFICULTIES, THEMES, describeItem, isRanged,
  STARTERS, EGGS, HATCH, TMS, POKEMON_SHOP, TYPE_COLORS, canUseTM, ABILITIES, abilityOf, mobilityOf,
} from './content/index.js';
import { trainingStats, allMovesOf } from './profile.js';
import { titleScreen, worldScreen, levelScreen } from './screens.js';
import { animateBuddies } from './buddy.js';
import { eggIcon, itemTile, moveIcon, portrait, title, typeChips } from './icons.js';

const BALL = (lid) => `<svg class="ball" viewBox="0 0 64 64" aria-hidden="true">
  <circle cx="32" cy="32" r="29" fill="#f2f5fa"/><path d="M3 32a29 29 0 0 1 58 0Z" fill="${lid}"/>
  <rect x="3" y="29" width="58" height="6" fill="#1a2130"/><circle cx="32" cy="32" r="10" fill="#1a2130"/>
  <circle cx="32" cy="32" r="5.5" fill="#f2f5fa"/><circle cx="32" cy="32" r="29" fill="none" stroke="#1a2130" stroke-width="3"/></svg>`;
const BOX_COLORS = { poke: '#e5483f', master: '#8e4fd0' };
const RARITY_ORDER = ['legendary', 'epic', 'rare', 'common'];
// The first 151, in Pokedex order.
const KANTO = Object.values(UNITS).filter((u) => u.dex <= '0151').sort((a, b) => a.dex.localeCompare(b.dex));

const HELP = [
  ['Attack', 'Drag one of your Pokémon onto an enemy. Melee Pokémon walk up to it, ranged ones fire from where they stand.'],
  ['Move', 'Drag a Pokémon to a spot on the ground, or select it and click the spot.'],
  ['Heal', 'Drag a healer onto a friend, or onto their card at the bottom.'],
  ['Skills', 'Keys Q, W and E use the three moves of the selected Pokémon. Keys 1 to 4 pick a Pokémon.'],
  ['Scenery', 'Break rocks and bushes for coins and potions. Tall grass hides and protects, and fire burns it away.'],
  ['Pause', 'Space pauses the battle. Right click or Escape cancels a move you were aiming.'],
  ['Grow', 'Win eggs and coins. Hatch, evolve, change moves and shop between battles.'],
];

// Every form in a Pokemon's line, with the level each is reached at.
function lineOf(family) {
  const out = [];
  const walk = (id, level) => {
    out.push({ unit: UNITS[id], level });
    for (const next of [UNITS[id].evolvesTo ?? []].flat()) walk(next.unit, next.level);
  };
  walk(family, 1);
  return out;
}

// Pictures for the reward cards.
const ART = {
  coins: '<svg viewBox="0 0 48 48" aria-hidden="true"><ellipse cx="24" cy="36" rx="17" ry="6" fill="#a86f00"/><ellipse cx="24" cy="33" rx="17" ry="6" fill="#ffcb05" stroke="#7a4f00" stroke-width="2"/><ellipse cx="24" cy="26" rx="17" ry="6" fill="#ffcb05" stroke="#7a4f00" stroke-width="2"/><ellipse cx="24" cy="19" rx="17" ry="6" fill="#ffe27a" stroke="#7a4f00" stroke-width="2"/><path d="M18 19h12" stroke="#c48a00" stroke-width="2.5" stroke-linecap="round"/></svg>',
  xp: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M6 24 14 16v16Zm36 0-8-8v16Z" fill="#7ad0ff" stroke="#1c4a7a" stroke-width="2" stroke-linejoin="round"/><rect x="13" y="13" width="22" height="22" rx="11" fill="#4fa8ff" stroke="#1c4a7a" stroke-width="2.5"/><path d="M18 22a6 6 0 0 1 6-5" stroke="#d8f0ff" stroke-width="3" stroke-linecap="round" fill="none"/><text x="24" y="29" font-size="10" font-weight="900" text-anchor="middle" fill="#fff">EXP</text></svg>',
  bonus: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 5l5.5 11.5 12.5 1.6-9.2 8.7 2.4 12.4L24 33.2 12.8 39.2l2.4-12.4L6 18.1l12.5-1.6Z" fill="#ffcb05" stroke="#7a4f00" stroke-width="2.5" stroke-linejoin="round"/><circle cx="24" cy="23" r="5" fill="#fff6c8"/></svg>',
  loot: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 30c0-9 7-15 16-15s16 6 16 15v8H8Z" fill="#9a9a8a" stroke="#3a3a30" stroke-width="2.5"/><path d="M14 24l6 4m6-9 2 7m6-3-3 6" stroke="#5a5a50" stroke-width="2"/><circle cx="34" cy="35" r="6" fill="#ffcb05" stroke="#7a4f00" stroke-width="2"/></svg>',
  unlock: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M16 22v-6a8 8 0 0 1 15-4" fill="none" stroke="#3a3a30" stroke-width="5" stroke-linecap="round"/><path d="M16 22v-6a8 8 0 0 1 15-4" fill="none" stroke="#d9d2b4" stroke-width="2" stroke-linecap="round"/><rect x="10" y="21" width="28" height="20" rx="4" fill="#ffcb05" stroke="#3a3a30" stroke-width="2.5"/><circle cx="24" cy="29" r="3" fill="#3a3a30"/><path d="M24 31v5" stroke="#3a3a30" stroke-width="3"/></svg>',
};

export function createMenu({ profile, onStart, onTrain, onShow, onArea, onQuit }) {
  const root = document.getElementById('screen');
  let screen = 'home';
  let focus = null; // family shown on the Team screen
  let reveal = null; // last box opening
  let result = null;
  let level = null; // the level picked inside a big zone
  let area = null; // the big zone picked on the world map
  let difficulty = 'easy';
  let confirmReset = false;
  let opening = false;
  let starterPick = STARTERS[1];
  let slot = 0; // which of the three moves is being changed
  let shopTab = 'pokemon';
  let hatched = null; // what the last egg gave
  let hatching = null; // colour of the egg that is shaking
  let teamBack = 'home'; // where Back on the Team screen leads
  let visit = -1; // times the main menu was opened, to turn its tip
  let tall = false; // the level path is drawn upright on narrow screens
  const isTall = () => window.innerWidth < 700 && window.innerHeight > window.innerWidth;
  // The training ground's team: any Pokemon, any level, any of its moves.
  let trainTeam = null;
  let trainFocus = 0;
  let trainSlot = 0;
  let trainSearch = '';
  let trainType = '';
  let trainLook = 'route';

  const h = (html) => {
    const template = document.createElement('template');
    template.innerHTML = html.trim();
    return template.content.firstElementChild;
  };

  function show(name = screen) {
    // Until you have a Pokemon there is only the main menu, the choice and the help.
    if (!profile.data.starter) { if (!['starter', 'help', 'training'].includes(name)) name = 'home'; }
    else if (name === 'starter') name = 'home';
    if (name === 'home' && (screen !== 'home' || visit < 0)) visit++;
    if (name !== screen) { confirmReset = false; root.scrollTop = 0; }
    screen = name;
    root.hidden = false;
    onShow();
    const view = VIEWS[name]();
    root.replaceChildren(view);
  }
  const hide = () => { root.hidden = true; };

  // Every screen but the home screen has the same top bar.
  function frame(heading, body, { back = 'home' } = {}) {
    const view = h(`<div class="menu">
      <header class="menu-bar">
        <button type="button" class="back" data-go="${back}">Back</button>
        <h2>${heading}</h2>
        <span class="coins" title="Coins">${profile.data.coins.toLocaleString()}</span>
      </header></div>`);
    view.append(...body);
    return view;
  }

  const readyToEvolve = () => profile.owned().filter((f) => profile.evolution(f)?.ready).length;

  const isOpen = (entry, difficultyId) => profile.unlocked(LEVELS, entry.id, difficultyId);
  const clearedIn = (zone, difficultyId = 'easy') => zone.levels.filter((l) => profile.timesCleared(l.id, difficultyId)).length;

  // The level to suggest inside a big zone: the first open one not yet cleared.
  const nextLevel = (zone) => zone.levels.find((l) => isOpen(l) && !profile.timesCleared(l.id))
    ?? [...zone.levels].reverse().find((l) => isOpen(l)) ?? zone.levels[0];

  // The furthest big zone that is open.
  const newestZone = () => [...AREAS].reverse().find((zone) => isOpen(zone.levels[0])) ?? AREAS[0];

  // ---- views ---------------------------------------------------------------
  const VIEWS = {
    starter() {
      onArea('route');
      const picked = UNITS[starterPick];
      return h(`<div class="menu home starter-menu">
        <header class="menu-bar"><button type="button" class="back" data-go="home">Back</button></header>
        <h1>Pokémon Legend</h1>
        <p class="lead">Choose your first Pokémon. The rest of your team hatches from the eggs you win.</p>
        <div class="starters">${STARTERS.map((id) => {
          const unit = UNITS[id];
          return `<button type="button" class="pick" data-starter="${id}" aria-pressed="${id === starterPick}" style="--mon:${unit.color}">
            ${portrait(unit)}<strong>${unit.name}</strong><span class="types">${typeChips(unit.types)}</span>
            <small>${isRanged(unit.basic) ? 'Ranged' : 'Melee'} · ${unit.skills.map((s) => MOVES[s].name).join(', ')}</small></button>`;
        }).join('')}</div>
        <button type="button" class="primary big" data-action="choose">I choose ${picked.name}</button>
      </div>`);
    },

    home() {
      return titleScreen({ profile, confirmReset, visit, canQuit: Boolean(onQuit) });
    },

    // The training ground: pick any four Pokemon, any level and any of their moves.
    training() {
      if (!trainTeam) {
        const start = profile.data.starter ? profile.data.team.map((f) => profile.formOf(f).id) : ['charmander', 'squirtle', 'pikachu', 'happiny'];
        trainTeam = start.map((id) => ({ id, level: 20, skills: [...UNITS[id].skills] }));
      }
      trainFocus = Math.min(trainFocus, trainTeam.length - 1);
      const everyone = Object.values(UNITS).sort((a, b) => a.dex.localeCompare(b.dex) || a.id.localeCompare(b.id));
      const search = trainSearch.trim().toLowerCase();
      const shown = everyone.filter((u) => (!search || u.name.toLowerCase().includes(search)) && (!trainType || u.types.includes(trainType)));
      const picked = new Set(trainTeam.map((t) => t.id));
      const grid = h(`<div class="roster train-roster">${shown.map((unit) => `<button type="button" class="pick" data-train-add="${unit.id}" aria-pressed="${picked.has(unit.id)}" style="--mon:${unit.color}" title="${unit.name}">
        ${portrait(unit)}<strong>${unit.name}</strong><small>#${Number(unit.dex)}</small></button>`).join('') || '<p class="muted">No Pokémon match.</p>'}</div>`);
      const filters = h(`<div class="train-filters">
        <input type="search" class="field" data-train-search placeholder="Search Pokémon" value="${trainSearch.replace(/"/g, '&quot;')}" aria-label="Search Pokémon">
        <select class="field" data-train-type aria-label="Type"><option value="">All types</option>${Object.keys(TYPE_COLORS).map((t) => `<option value="${t}"${t === trainType ? ' selected' : ''}>${title(t)}</option>`).join('')}</select>
        <select class="field" data-train-look aria-label="Place">${Object.keys(THEMES).map((t) => `<option value="${t}"${t === trainLook ? ' selected' : ''}>${title(t)}</option>`).join('')}</select>
      </div>`);

      const slots = trainTeam.map((entry, i) => {
        const unit = UNITS[entry.id];
        return `<button type="button" class="train-slot" data-train-focus="${i}" aria-pressed="${i === trainFocus}" style="--mon:${unit.color}">
          ${portrait(unit)}<span><strong>${unit.name}</strong><small>Lv ${entry.level}</small></span>
          <span class="x" data-train-remove="${i}" role="button" aria-label="Remove ${unit.name}" title="Remove">×</span></button>`;
      }).join('');
      const entry = trainTeam[trainFocus];
      const panel = h('<section class="panel detail train-detail"></section>');
      if (entry) {
        const unit = UNITS[entry.id];
        const ability = ABILITIES[abilityOf(unit)];
        panel.innerHTML = `<div class="detail-head">${portrait(unit)}<div><h3>${unit.name}</h3><span class="types">${typeChips(unit.types)}</span>
            <p>${unit.healer ? 'Healer' : isRanged(unit.basic) ? 'Ranged' : 'Melee'} · ${title(mobilityOf(unit))}</p></div></div>
          <p class="ability"><b>${ability.name}</b> ${ability.info}</p>
          <label class="level-pick">Level <b>${entry.level}</b><input type="range" min="1" max="${GROWTH.maxLevel}" value="${entry.level}" data-train-level></label>
          <div class="slots" role="group" aria-label="Move slot to change"></div>
          <div class="learn"></div>`;
        panel.querySelector('.slots').append(...entry.skills.map((id, i) => {
          const button = h(`<button type="button" class="slot-btn" data-train-slot="${i}" aria-pressed="${i === trainSlot}"><small>${'QWE'[i]}</small><strong>${MOVES[id].name}</strong></button>`);
          button.prepend(moveIcon(id));
          return button;
        }));
        panel.querySelector('.learn').append(...allMovesOf(unit, UNITS).sort((a, b) => MOVES[a].power - MOVES[b].power).map((id) => {
          const move = MOVES[id];
          const used = entry.skills.indexOf(id);
          const button = h(`<button type="button" data-train-move="${id}" class="${used >= 0 ? 'used' : ''}">
            <span><strong>${move.name}</strong><small>${title(move.type)} · ${move.power ? `${move.power} power · ` : ''}${move.cooldown}s · ${move.info}</small></span><em>${used >= 0 ? `Slot ${'QWE'[used]}` : ''}</em></button>`);
          button.prepend(moveIcon(id));
          return button;
        }));
      }
      const side = h(`<div class="train-side"><div class="train-team">${slots}${trainTeam.length < FORMATION.length ? '<p class="muted">Pick up to four from the list.</p>' : ''}</div></div>`);
      side.append(panel);
      const columns = h('<div class="team-screen train-screen"></div>');
      const left = h('<div class="train-left"></div>');
      left.append(filters, grid);
      columns.append(left, side);
      const start = h(`<div class="actions"><p class="muted">Every move is open here. Nothing you do on the training ground is saved.</p>
        <button type="button" class="primary big" data-action="train" ${trainTeam.length ? '' : 'disabled'}>Start training</button></div>`);
      return frame('Training ground', [columns, start]);
    },

    help() {
      return frame('How to play', [h(`<ul class="help-list">${HELP.map(([what, how]) => `<li><b>${what}</b><span>${how}</span></li>`).join('')}</ul>`)]);
    },

    eggs() {
      let stage = '<p class="muted">Clear a level to win an egg. Its colour shows how rare the Pokémon inside is.</p>';
      if (hatching) {
        stage = `<div class="hatch">${eggIcon(hatching)}<p class="textbox">Oh? The egg is moving...</p></div>`;
      } else if (hatched) {
        const unit = profile.formOf(hatched.family);
        const rarity = EGGS[hatched.rarity];
        const inTeam = profile.data.team.includes(hatched.family);
        stage = `<div class="hatched" style="--rarity:${rarity.color}">
          <span class="rarity-tag">${rarity.name}${hatched.isNew ? ' · New!' : ` · ★${hatched.stars}`}</span>
          ${portrait(unit)}
          <div class="textbox"><b>${unit.name} hatched!</b><span class="types" style="justify-content:center">${typeChips(unit.types)}</span>
            ${hatched.isNew ? (inTeam ? 'It joined your team.' : 'It is waiting on the Team screen.') : `You had one already: +${hatched.xp} XP and ${Math.round(HATCH.starBonus * 100)}% stronger per star.`}</div></div>`;
      }
      const list = profile.data.eggs.map((egg, i) => `<button type="button" class="egg-card" data-hatch="${i}" style="--rarity:${EGGS[egg.rarity].color}" ${hatching ? 'disabled' : ''}>
        ${eggIcon(EGGS[egg.rarity].color)}<strong>${EGGS[egg.rarity].name}</strong><small>Hatch</small></button>`).join('');
      return frame(`Eggs <small>${profile.data.eggs.length}</small>`, [
        h(`<div class="stage" role="status">${stage}</div>`),
        h(`<div class="eggs">${list || '<p class="muted">No eggs waiting.</p>'}</div>`),
        h(`<p class="muted center">${Object.values(EGGS).map((e) => `<b style="color:${e.color}">${e.name}</b>`).join(' · ')}<br>
          Better eggs come from later levels and harder difficulties.</p>`),
      ]);
    },

    pokedex() {
      const have = KANTO.filter((u) => profile.data.caught[u.id]).length;
      const grid = h(`<div class="dex">${KANTO.map((unit) => {
        const caught = profile.data.caught[unit.id];
        const rarity = EGGS[UNITS[unit.family].rarity];
        return `<figure class="${caught ? 'caught' : ''}" style="--rarity:${rarity.color}" title="${caught ? unit.name : `Not yet found · ${rarity.name} line`}">
          ${portrait(unit)}<figcaption><small>#${Number(unit.dex)}</small>${caught ? unit.name : '???'}</figcaption></figure>`;
      }).join('')}</div>`);
      return frame(`Pokédex <small>${have} of ${KANTO.length}</small>`, [grid]);
    },

    // The world map of Kanto, with a marker for each big zone.
    adventure() {
      if (!area || !isOpen(area.levels[0])) area = newestZone();
      onArea(area.look);
      return worldScreen({ profile, area, isOpen, clearedIn });
    },

    // The level path inside one big zone.
    area() {
      // What was remembered may be locked, for example after the save was reset.
      if (!area || !isOpen(area.levels[0])) { area = AREAS[0]; level = null; }
      if (!level || level.areaId !== area.id || !isOpen(level)) level = nextLevel(area);
      if (!isOpen(level, difficulty)) difficulty = 'easy';
      onArea(area.look);
      tall = isTall();
      return levelScreen({ profile, area, level, difficulty, isOpen, tall });
    },

    team() {
      if (!profile.data.pokemon[focus]) focus = profile.data.team[0];
      const roster = h(`<div class="roster">${profile.owned().map((family) => {
        const unit = profile.formOf(family);
        const slot = profile.data.team.indexOf(family);
        return `<button type="button" class="pick" data-focus="${family}" aria-pressed="${family === focus}" style="--mon:${unit.color}">
          ${slot >= 0 ? `<span class="slot">${slot + 1}</span>` : ''}
          ${profile.evolution(family)?.ready ? '<span class="up">Evolve</span>' : ''}
          ${portrait(unit)}<strong>${unit.name}</strong><small>Lv ${profile.data.pokemon[family].level}</small>
          ${profile.itemOf(family) ? itemTile(profile.itemOf(family)) : ''}</button>`;
      }).join('')}</div>`);

      const mine = profile.data.pokemon[focus];
      const stats = profile.battleStats(focus);
      const unit = profile.formOf(focus);
      const options = profile.evolutions(focus);
      const inTeam = profile.data.team.includes(focus);
      const full = profile.data.team.length >= FORMATION.length;
      const need = GROWTH.xpToNext(mine.level);

      const line = lineOf(focus).map((step) => `<figure class="${step.unit.id === mine.form ? 'now' : ''}">${portrait(step.unit)}
        <figcaption>${step.unit.name}<small>${step.level > 1 ? `Lv ${step.level}` : 'Start'}</small></figcaption></figure>`);

      const holdable = Object.keys(profile.data.items).filter((item) => profile.canHold(focus, item))
        .sort((a, b) => RARITY_ORDER.indexOf(ITEMS[a].rarity) - RARITY_ORDER.indexOf(ITEMS[b].rarity));
      const signature = Object.keys(ITEMS).find((item) => ITEMS[item].family === focus);

      const detail = h(`<section class="panel detail" style="--mon:${unit.color}">
        <div class="detail-head">${portrait(unit)}
          <div><h3>${unit.name}</h3><span class="types">${typeChips(unit.types)}</span>
            <p>Lv ${mine.level} · ${unit.healer ? 'Healer' : isRanged(unit.basic) ? 'Ranged' : 'Melee'}${mine.stars ? ` · ${'★'.repeat(mine.stars)}` : ''}</p></div>
        </div>
        <p class="ability"><b>${ABILITIES[abilityOf(unit)].name}</b> ${ABILITIES[abilityOf(unit)].info} · ${title(mobilityOf(unit))}</p>
        <div class="xp"><div class="bar"><i style="width:${mine.level >= GROWTH.maxLevel ? 100 : (mine.xp / need) * 100}%"></i></div>
          <small>${mine.level >= GROWTH.maxLevel ? 'Max level' : `${mine.xp} / ${need} XP to Lv ${mine.level + 1}`}</small></div>
        <dl class="stats"><div><dt>HP</dt><dd>${stats.hp}</dd></div><div><dt>Attack</dt><dd>${Math.round(stats.power * 100)}</dd></div>
          <div><dt>Speed</dt><dd>${stats.speed.toFixed(1)}</dd></div></dl>
        <h4>Moves</h4>
        <ul class="moves-list basic"></ul>
        <div class="slots" role="group" aria-label="Move slot to change"></div>
        <p class="muted">Pick a slot above, then a move below.</p>
        <div class="learn"></div>
        ${line.length > 1 ? `<div class="line">${line.join('')}</div>` : ''}
        ${options.map((next) => `<button type="button" class="primary" data-evolve="${next.unit.id}" ${next.ready ? '' : 'disabled'}>
          ${next.ready ? `Evolve into ${next.unit.name}` : `${next.unit.name} at Lv ${next.level}`}</button>`).join('')}
        <h4>Held item</h4>
        <div class="held">${itemTile(mine.item, profile.data.items[mine.item])}
          <p>${mine.item ? `<strong>${ITEMS[mine.item].name}</strong><br>${describeItem(mine.item, profile.data.items[mine.item])}` : 'Nothing held'}</p>
          ${mine.item ? '<button type="button" data-equip="">Take off</button>' : ''}</div>
        <div class="choices">${holdable.filter((item) => item !== mine.item).map((item) => {
          const holder = profile.holderOf(item);
          return `<button type="button" data-equip="${item}">${itemTile(item, profile.data.items[item])}
            <span><strong>${ITEMS[item].name}</strong><small>${describeItem(item, profile.data.items[item])}${holder ? ` · held by ${profile.formOf(holder).name}` : ''}</small></span></button>`;
        }).join('') || (holdable.length ? '' : '<p class="muted">Open item boxes to find items.</p>')}</div>
        ${signature && !profile.data.items[signature] ? `<p class="muted">Signature item not found yet: ${ITEMS[signature].name}.</p>` : ''}
        <button type="button" data-action="team" ${!inTeam && full ? 'disabled' : ''}>
          ${inTeam ? 'Remove from team' : full ? 'Team is full: remove one first' : 'Add to team'}</button>
      </section>`);

      const basics = unit.healer ? [unit.basic, unit.healer] : [unit.basic];
      detail.querySelector('.moves-list').append(...basics.map((id) => {
        const kind = MOVES[id].kind === 'heal' ? 'Basic heal' : 'Basic attack';
        const row = h(`<li><span><strong>${MOVES[id].name}</strong><small>${kind} · ${title(MOVES[id].type)}</small></span></li>`);
        row.prepend(moveIcon(id));
        return row;
      }));
      const chosenMoves = profile.movesOf(focus);
      slot = Math.min(slot, chosenMoves.length - 1);
      detail.querySelector('.slots').append(...chosenMoves.map((id, i) => {
        const button = h(`<button type="button" class="slot-btn" data-slot="${i}" aria-pressed="${i === slot}" title="${MOVES[id].info}">
          <small>${'QWE'[i]}</small><strong>${MOVES[id].name}</strong></button>`);
        button.prepend(moveIcon(id));
        return button;
      }));
      const order = (m) => (m.unlocked ? 0 : m.level ?? 100);
      detail.querySelector('.learn').append(...profile.moveList(focus).sort((x, y) => order(x) - order(y)).map((entry) => {
        const move = MOVES[entry.move];
        const used = chosenMoves.indexOf(entry.move);
        const how = entry.unlocked ? (used >= 0 ? `In slot ${'QWE'[used]}` : entry.tm && entry.owned ? 'TM' : 'Learned')
          : entry.level ? `At Lv ${entry.level}${entry.tm ? ' or TM' : ''}` : 'TM in the shop';
        const button = h(`<button type="button" data-learn="${entry.move}" ${entry.unlocked ? '' : 'disabled'} class="${used >= 0 ? 'used' : ''}">
          <span><strong>${move.name}</strong><small>${title(move.type)} · ${move.power ? `${move.power} power · ` : ''}${move.cooldown}s · ${move.info}</small></span><em>${how}</em></button>`);
        button.prepend(moveIcon(entry.move));
        return button;
      }));

      const columns = h('<div class="team-screen"></div>');
      columns.append(roster, detail);
      return frame(`Team <small>${profile.data.team.length} of ${FORMATION.length}</small>`, [columns], { back: teamBack });
    },

    shop() {
      const tabs = h(`<div class="tabs" role="tablist">${[['pokemon', 'Pokémon'], ['tms', 'TMs'], ['boxes', 'Item boxes']].map(([id, label]) =>
        `<button type="button" role="tab" data-tab="${id}" aria-selected="${shopTab === id}">${label}</button>`).join('')}</div>`);
      return frame('Shop', [tabs, ...shopViews[shopTab]()]);
    },

    pokemonShelf() {
      const offers = profile.shelf();
      const cards = h(`<div class="shelf">${offers.map(({ family, rarity, price }) => {
        const unit = UNITS[family];
        return `<section class="panel offer" style="--rarity:${EGGS[rarity].color}">
          ${portrait(unit)}<h3>${unit.name}</h3><span class="types">${typeChips(unit.types)}</span>
          <small>${EGGS[rarity].name} · ${unit.healer ? 'Healer' : isRanged(unit.basic) ? 'Ranged' : 'Melee'}</small>
          <button type="button" class="primary" data-buy="${family}" ${profile.data.coins < price ? 'disabled' : ''}>${price} coins</button>
        </section>`;
      }).join('') || '<p class="muted">Sold out. Clear a level or change the shelf.</p>'}</div>`);
      const foot = h(`<div class="actions"><p class="muted">The shelf changes after every cleared level.</p>
        <button type="button" data-action="restock" ${profile.data.coins < POKEMON_SHOP.refresh ? 'disabled' : ''}>Change the shelf (${POKEMON_SHOP.refresh} coins)</button></div>`);
      return [cards, foot];
    },

    tmShelf() {
      const list = h('<div class="tm-list"></div>');
      list.append(...TMS.map((tm) => {
        const move = MOVES[tm.move];
        const owned = profile.data.tms[tm.move];
        const users = profile.owned().filter((f) => canUseTM(profile.formOf(f), tm)).map((f) => profile.formOf(f).name);
        const row = h(`<section class="panel tm">
          <span><strong>${move.name}</strong><small>${title(move.type)} · ${move.power ? `${move.power} power · ` : ''}${move.info}</small>
            <small>${users.length ? `For: ${users.slice(0, 4).join(', ')}${users.length > 4 ? ` and ${users.length - 4} more` : ''}` : 'None of your Pokémon can use it yet'}</small></span>
          <button type="button" class="${owned ? '' : 'primary'}" data-tm="${tm.move}" ${owned || profile.data.coins < tm.price ? 'disabled' : ''}>${owned ? 'Owned' : `${tm.price} coins`}</button>
        </section>`);
        row.prepend(moveIcon(tm.move));
        return row;
      }));
      return [h('<p class="muted center">Buy a TM once, then choose the move for any Pokémon able to learn it, on the Team screen.</p>'), list];
    },

    boxShelf() {
      const boxes = h(`<div class="boxes">${BOXES.map((box) => {
        const since = profile.data.pity[box.id] ?? 0;
        return `<section class="panel box">
          ${BALL(BOX_COLORS[box.id])}<h3>${box.name}</h3>
          <ul>${Object.entries(box.odds).map(([rarity, chance]) =>
            `<li style="--rarity:${RARITIES[rarity].color}"><span>${RARITIES[rarity].name}</span><b>${Math.round(chance * 100)}%</b></li>`).join('')}</ul>
          <p class="muted">${box.pity ? `Legendary certain within ${box.pity - since} more` : ' '}</p>
          <button type="button" class="primary" data-box="${box.id}" ${profile.data.coins < box.price || opening ? 'disabled' : ''}>Open for ${box.price} coins</button>
        </section>`;
      }).join('')}</div>`);

      let stage = '<p class="muted">Win battles to earn coins. Boxes use coins from the game only, never real money.</p>';
      if (opening) stage = `<div class="shake">${BALL(BOX_COLORS[opening])}</div>`;
      else if (reveal) {
        const item = ITEMS[reveal.item];
        const rarity = RARITIES[reveal.rarity];
        const owner = item.family ? profile.formOf(item.family).name : null;
        stage = `<div class="prize" style="--rarity:${rarity.color}">${itemTile(reveal.item)}
          <div><small>${rarity.name}${reveal.isNew ? ' · New!' : reveal.refund ? '' : ` · now ★${reveal.stars}`}</small>
            <h3>${item.name}</h3>
            <p>${describeItem(reveal.item, reveal.stars)}${owner ? `<br>Signature item of ${owner}` : ''}</p>
            ${reveal.refund ? `<p>Already ★${MAX_STARS}: ${reveal.refund} coins back</p>` : ''}</div></div>`;
      }
      return [boxes, h(`<div class="stage" role="status">${stage}</div>`)];
    },

    bag() {
      const owned = Object.keys(profile.data.items).length;
      const sections = RARITY_ORDER.map((rarity) => {
        const items = Object.keys(ITEMS).filter((id) => ITEMS[id].rarity === rarity);
        return h(`<section class="panel"><h3 style="color:${RARITIES[rarity].color}">${RARITIES[rarity].name}</h3>
          <div class="bag">${items.map((id) => {
            const stars = profile.data.items[id];
            const family = ITEMS[id].family;
            const holder = profile.holderOf(id);
            const forWhom = family ? `For ${profile.formOf(family).name}` : 'Anyone';
            if (!stars) return `<div class="entry missing">${itemTile(null)}<span><strong>Not found</strong><small>${family ? forWhom : ''}</small></span></div>`;
            return `<div class="entry">${itemTile(id, stars)}<span><strong>${ITEMS[id].name} <i>★${stars}</i></strong>
              <small>${describeItem(id, stars)} · ${forWhom}${holder ? ` · held by ${profile.formOf(holder).name}` : ''}</small></span></div>`;
          }).join('')}</div></section>`);
      });
      return frame(`Bag <small>${owned} of ${Object.keys(ITEMS).length} found</small>`, sections);
    },

    result() {
      const { won, coins, xp, zones, levelUps, loot = 0, bonus = 0, drop = null } = result;
      const after = LEVELS[LEVELS.findIndex((l) => l.id === level.id) + 1];
      const canGoOn = won && after && isOpen(after);
      const grew = new Map(levelUps.map((u) => [u.family, u]));
      const team = result.team.filter((family) => profile.data.pokemon[family]);
      const winners = team.map((family) => {
        const unit = profile.formOf(family);
        return `<figure class="${grew.has(family) ? 'grew' : ''}">${portrait(unit)}<figcaption>${unit.name}<span>Lv ${profile.data.pokemon[family].level}</span></figcaption></figure>`;
      }).join('');

      // Every reward is a card of its own, turned over one after another.
      const cards = [];
      const card = (kind, art, value, label, extra = '') => cards.push(`<li class="reward is-${kind}" style="--i:${cards.length};${extra}"><span class="reward-art">${art}</span><b>${value}</b><small>${label}</small></li>`);
      if (coins - bonus > 0) card('coin', ART.coins, `+${coins - bonus}`, 'Coins');
      if (bonus > 0) card('bonus', ART.bonus, `+${bonus}`, 'First clear bonus');
      if (loot > 0) card('loot', ART.loot, `+${loot}`, 'From rocks and bushes');
      if (xp > 0) card('xp', ART.xp, `+${xp}`, 'EXP for each Pokémon');
      for (const up of levelUps) card('up', portrait(UNITS[profile.data.pokemon[up.family]?.form ?? up.family]), `Lv ${up.level}`, up.canEvolve ? `${up.name} can evolve!` : `${up.name} grew`);
      const egg = result.egg && profile.data.eggs.length ? result.egg : null;
      if (egg) card('egg', eggIcon(EGGS[egg.rarity].color), `${EGGS[egg.rarity].name} egg`, 'Hatch it on the Eggs screen', `--rarity:${EGGS[egg.rarity].color}`);
      if (drop) {
        const item = ITEMS[drop.item];
        const rarity = RARITIES[drop.rarity];
        card('item', itemTile(drop.item), item.name, drop.refund ? `Already ★${MAX_STARS}: +${drop.refund} coins` : `${rarity.name} item${drop.isNew ? ' · New!' : ` · now ★${drop.stars}`}`, `--rarity:${rarity.color}`);
      }
      if (won && result.firstClear) {
        if (difficulty === 'easy' && after && level.last) card('unlock', ART.unlock, after.areaName, 'New big zone open');
        else if (difficulty === 'easy' && after) card('unlock', ART.unlock, `Level ${after.number}`, 'Now open');
        const next = DIFFICULTIES[DIFFICULTIES.findIndex((d) => d.id === difficulty) + 1];
        if (next) card('unlock', ART.unlock, next.name, `Open for ${level.number}`);
      }
      const line = won ? `Every zone of ${level.name} is clear.` : `Your team fainted in zone ${Math.min(zones + 1, level.zones.length)} of ${level.zones.length}. You keep what the cleared zones gave.`;

      const body = h(`<section class="panel result">
        <div class="ribbon${won ? '' : ' lost'}">${won ? 'Level clear!' : 'Defeated'}</div>
        <p class="result-sub">${level.number} ${level.name} · ${DIFFICULTIES.find((d) => d.id === difficulty).name}</p>
        <div class="winners">${winners}</div>
        <p class="textbox">${line}</p>
        ${cards.length ? `<h3 class="rewards-title">Rewards</h3><ul class="rewards">${cards.join('')}</ul>` : '<p class="muted center">No rewards this time.</p>'}
        <div class="actions">
          <button type="button" data-go="home">Main menu</button>
          ${egg ? '<button type="button" data-action="hatch-new">Hatch egg</button>' : ''}
          ${readyToEvolve() ? '<button type="button" data-go="team">Evolve</button>' : ''}
          <button type="button" data-go="area">Levels</button>
          <button type="button" class="${canGoOn ? '' : 'primary'}" data-action="play">Play again</button>
          ${canGoOn ? `<button type="button" class="primary" data-action="next">Next: ${after.number}</button>` : ''}
        </div></section>`);
      return frame('Results', [body]);
    },
  };

  const shopViews = { pokemon: () => VIEWS.pokemonShelf(), tms: () => VIEWS.tmShelf(), boxes: () => VIEWS.boxShelf() };

  // ---- clicks --------------------------------------------------------------
  root.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button || button.disabled) return;
    const { go, action, box, equip } = button.dataset;
    if (button.dataset.area) {
      // One click picks a big zone; clicking the picked one goes in.
      const zone = AREAS.find((a) => a.id === button.dataset.area);
      if (!isOpen(zone.levels[0])) return;
      const again = zone === area;
      area = zone;
      level = null;
      difficulty = 'easy';
      show(again ? 'area' : 'adventure');
      return;
    }
    if (action === 'enter') { level = null; show('area'); return; }
    if (button.dataset.level) { level = LEVELS.find((l) => l.id === button.dataset.level); show(); return; }
    if (button.dataset.difficulty) { difficulty = button.dataset.difficulty; show(); return; }
    const shown = button.dataset.focus;

    if (button.dataset.trainAdd) {
      const id = button.dataset.trainAdd;
      const at = trainTeam.findIndex((t) => t.id === id);
      if (at >= 0) trainFocus = at;
      else if (trainTeam.length < FORMATION.length) { trainTeam.push({ id, level: 20, skills: [...UNITS[id].skills] }); trainFocus = trainTeam.length - 1; }
      else { trainTeam[trainFocus] = { id, level: trainTeam[trainFocus].level, skills: [...UNITS[id].skills] }; }
      trainSlot = 0;
      show();
      return;
    }
    if (event.target.closest('[data-train-remove]')) {
      trainTeam.splice(Number(event.target.closest('[data-train-remove]').dataset.trainRemove), 1);
      trainFocus = 0;
      show();
      return;
    }
    if (button.dataset.trainFocus !== undefined) { trainFocus = Number(button.dataset.trainFocus); trainSlot = 0; show(); return; }
    if (button.dataset.trainSlot !== undefined) { trainSlot = Number(button.dataset.trainSlot); show(); return; }
    if (button.dataset.trainMove) {
      const skills = trainTeam[trainFocus].skills;
      const move = button.dataset.trainMove;
      const already = skills.indexOf(move);
      if (already >= 0) skills[already] = skills[trainSlot];
      skills[trainSlot] = move;
      trainSlot = (trainSlot + 1) % 3;
      show();
      return;
    }
    if (action === 'train') {
      hide();
      onTrain(trainTeam.map((t) => trainingStats(UNITS[t.id], t.level, t.skills)), trainLook);
      return;
    }
    if (button.dataset.manage) { focus = button.dataset.manage; slot = 0; teamBack = 'area'; show('team'); return; }
    if (go) {
      if (go === 'team') teamBack = ['area', 'result'].includes(screen) ? 'area' : 'home';
      if (go === 'shop') reveal = null;
      if (go === 'eggs') hatched = null;
      show(go);
      return;
    }
    if (button.dataset.tab) { shopTab = button.dataset.tab; reveal = null; show(); return; }
    if (button.dataset.buy) { profile.buyPokemon(button.dataset.buy); show(); return; }
    if (button.dataset.tm) { profile.buyTM(button.dataset.tm); show(); return; }
    if (button.dataset.slot !== undefined) { slot = Number(button.dataset.slot); show(); return; }
    if (button.dataset.learn) { profile.setMove(focus, slot, button.dataset.learn); show(); return; }
    if (action === 'restock') { profile.refreshShelf(); show(); return; }
    if (button.dataset.starter) { starterPick = button.dataset.starter; show(); return; }
    if (button.dataset.evolve) { profile.evolve(focus, button.dataset.evolve); show(); return; }
    if (button.dataset.hatch !== undefined) { hatchEgg(Number(button.dataset.hatch)); return; }
    if (action === 'hatch-new') {
      screen = 'eggs';
      hatchEgg(profile.data.eggs.length - 1);
      return;
    }
    if (action === 'quit') { onQuit(); return; }
    if (action === 'choose') {
      profile.chooseStarter(starterPick);
      // Straight into the first battle.
      level = LEVELS[0];
      area = AREAS[0];
      difficulty = 'easy';
      screen = 'home';
      hide();
      onStart(level, difficulty);
      return;
    }
    if (shown) { focus = shown; slot = 0; show(); return; }
    if (equip !== undefined) { profile.equip(focus, equip || null); show(); return; }
    if (box) { open(box); return; }

    if (action === 'team') {
      const team = profile.data.team;
      if (!team.includes(focus)) profile.setTeam([...team, focus]);
      else if (team.length > 1) profile.setTeam(team.filter((f) => f !== focus));
    }
    if (action === 'next') {
      level = LEVELS[LEVELS.findIndex((l) => l.id === level.id) + 1];
      area = AREAS.find((a) => a.id === level.areaId);
      difficulty = isOpen(level, difficulty) ? difficulty : 'easy';
    }
    if (action === 'play' || action === 'next') {
      hide();
      onStart(level, difficulty);
      return;
    }
    if (action === 'reset') {
      if (confirmReset) { profile.reset(); focus = null; level = null; area = null; difficulty = 'easy'; hatched = null; }
      confirmReset = !confirmReset;
    }
    show();
  });

  // Typing in the training search keeps the cursor where it was.
  root.addEventListener('input', (event) => {
    const input = event.target;
    if (input.matches('[data-train-search]')) {
      trainSearch = input.value;
      const at = input.selectionStart;
      show();
      const again = root.querySelector('[data-train-search]');
      again.focus();
      again.setSelectionRange(at, at);
    }
    if (input.matches('[data-train-level]')) {
      trainTeam[trainFocus].level = Number(input.value);
      input.closest('label').querySelector('b').textContent = input.value;
      root.querySelector(`[data-train-focus="${trainFocus}"] small`).textContent = `Lv ${input.value}`;
    }
  });
  root.addEventListener('change', (event) => {
    if (event.target.matches('[data-train-type]')) { trainType = event.target.value; show(); }
    if (event.target.matches('[data-train-look]')) { trainLook = event.target.value; }
  });

  // The egg shakes, then the Pokemon appears. It is saved at once.
  function hatchEgg(index) {
    if (hatching) return;
    const egg = profile.data.eggs[index];
    if (!egg) return;
    hatching = EGGS[egg.rarity].color;
    root.scrollTop = 0;
    hatched = null;
    const prize = profile.hatch(index);
    show('eggs');
    setTimeout(() => {
      hatching = null;
      hatched = prize;
      if (screen === 'eggs' && !root.hidden) show();
    }, 1850);
  }

  // The box shakes for a moment, then shows what was inside.
  function open(boxId) {
    if (opening) return;
    const prize = profile.openBox(boxId); // saved at once, so closing now loses nothing
    if (!prize) return;
    opening = boxId;
    reveal = null;
    show();
    setTimeout(() => {
      opening = false;
      reveal = prize;
      if (screen === 'shop' && !root.hidden) show();
    }, 900);
  }

  function showResult(summary) {
    result = summary;
    ({ level, difficulty } = summary);
    area = AREAS.find((a) => a.id === level.areaId);
    show('result');
  }

  // Escape goes one step out.
  const back = () => {
    if (root.hidden || screen === 'home') return;
    show(screen === 'area' ? 'adventure' : screen === 'team' ? teamBack : 'home');
  };
  window.addEventListener('resize', () => { if (!root.hidden && screen === 'area' && tall !== isTall()) show(); });
  animateBuddies(root);

  return { show, hide, showResult, back };
}
