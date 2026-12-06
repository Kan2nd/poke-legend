// The three screens that look like places rather than lists: the main menu, the
// world map and the level path inside a big zone. Clicks are handled in menu.js.
import {
  UNITS, LEVELS, AREAS, STARTERS, DIFFICULTIES, FORMATION, enemyDef, enemyEntry, foeOf, zonePay, firstClearBonus, suggestedLevel, eggOdds, EGGS, LEVEL_DROPS, RARITIES, TYPE_COLORS,
} from './content/index.js';
import { sceneLayout } from './content/scenes.js';
import { habitatsOf, COUNTERS } from './content/habitats.js';
import { THEMES } from './content/themes.js';
import { drawWorldMap, drawLandmark, drawAreaMap, MAP_WIDTH, MAP_HEIGHT } from './worldmap.js';
import { playScenes, SCENE_NAMES, currentScene, W as SCENE_W, H as SCENE_H } from './titlescenes.js';
import { animateSea } from './mapfx.js';
import { buddy } from './buddy.js';
import { portrait } from './icons.js';

const h = (html) => {
  const template = document.createElement('template');
  template.innerHTML = html.trim();
  return template.content.firstElementChild;
};

const LOCK = '<svg class="lock" viewBox="0 0 24 28" aria-hidden="true"><path d="M5 13V8a7 7 0 0 1 14 0v5" fill="none" stroke="#2f2a1c" stroke-width="5"/><path d="M5 13V8a7 7 0 0 1 14 0v5" fill="none" stroke="#d9d2b4" stroke-width="2"/><rect x="2" y="12" width="20" height="15" rx="3" fill="#8c8456" stroke="#2f2a1c" stroke-width="2.5"/><circle cx="12" cy="18" r="2.6" fill="#2f2a1c"/><path d="M12 19v4.5" stroke="#2f2a1c" stroke-width="2.6"/></svg>';
const HOME = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11 12 3l9 8v10h-6v-6H9v6H3Z" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/></svg>';
const COMPASS = '<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="17" cy="17" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M17 3v7M17 24v7M3 17h7M24 17h7" stroke="currentColor" stroke-width="2"/><path d="M12 8l7 8-4 3Z" fill="#e8483a"/><path d="M22 26l-7-8 4-3Z" fill="currentColor"/><text x="1" y="9" font-size="10" font-weight="800" fill="currentColor">N</text></svg>';
// A Poke Ball that bobs over whatever is chosen.
const POINTER = '<svg class="pointer" viewBox="0 0 32 40" aria-hidden="true"><path d="M6 24l10 14 10-14Z" fill="#ffd23a" stroke="#3b2716" stroke-width="2.5" stroke-linejoin="round"/><circle cx="16" cy="15" r="13" fill="#f6f8fb"/><path d="M3 15a13 13 0 0 1 26 0Z" fill="#e5483f"/><path d="M3 15h26" stroke="#1a2130" stroke-width="3"/><circle cx="16" cy="15" r="4" fill="#f6f8fb" stroke="#1a2130" stroke-width="2.5"/><circle cx="16" cy="15" r="13" fill="none" stroke="#1a2130" stroke-width="2.5"/></svg>';

// A scroll-shaped cloud for the edges of a map.
const cloud = (where) => {
  const puffs = [[36, 52, 24], [68, 36, 30], [106, 44, 26], [134, 58, 20], [80, 62, 28], [46, 64, 20], [112, 66, 20]];
  const circles = (extra) => puffs.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" ${extra}/>`).join('');
  return `<svg class="cloud ${where}" viewBox="0 0 164 100" aria-hidden="true">${circles('fill="#b89a78" stroke="#b89a78" stroke-width="9"')}${circles('fill="#fffaf0"')}
    <path d="M60 52c-2-16 22-20 24-6 1 10-14 12-14 3 0-4 5-5 7-2M110 66c0-10 16-11 16-1 0 6-8 7-9 2" fill="none" stroke="#d6bd9a" stroke-width="3.5" stroke-linecap="round"/></svg>`;
};

const coins = (profile) => `<span class="coin-plaque" title="Coins">${profile.data.coins.toLocaleString()}</span>`;
const unitOf = (enemy) => enemyDef(enemyEntry(enemy).unit);

const HOME_NAMES = { water: 'In water', lava: 'In lava', air: 'In the air' };
// Where foes of this level can take cover, so the team can be picked for it.
function homesIn(level) {
  const wet = level.zones.some((_, z) => sceneLayout(level.areaId, z, level.step)?.pools.length);
  return habitatsOf(level, { defOf: enemyDef, liquid: wet ? THEMES[level.look]?.pools : null });
}
const homeChips = (homes) => homes.map((home) => `<i class="home-chip ${home}" title="Bring ${COUNTERS[home]}">${HOME_NAMES[home]}</i>`).join('');

// ---- main menu -------------------------------------------------------------

const TIPS = [
  'Remember to set your moves before starting!',
  'Drag a Pokémon onto an enemy to make it attack.',
  'Drag a healer onto a friend to heal them.',
  'Rocks and bushes can be broken. They hide coins and potions.',
  'Standing in tall grass softens the hits you take.',
  'Super effective moves hit much harder. Check the type before you drag.',
  'Every cleared level gives an egg. Hatch it to meet someone new.',
  'Red shapes on the floor show where a robot is about to strike. Step out!',
  'Flying Pokémon cross water and ledges; Water types swim, Fire and Rock types cross lava.',
  'Foes in water, lava or the air are out of melee reach. Bring ranged moves.',
  'Try any Pokémon and move on the Training ground.',
];

export function titleScreen({ profile, confirmReset, visit, canQuit }) {
  const started = Boolean(profile.data.starter);
  const eggs = started ? profile.data.eggs.length : 0;
  const ready = started ? profile.owned().filter((f) => profile.evolution(f)?.ready).length : 0;
  const button = (attrs, label, badge, kind = '') =>
    `<button type="button" class="plaque ${kind}" ${attrs}><span>${label}</span>${badge ? `<em>${badge}</em>` : ''}</button>`;
  // a row of one of the little glowing windows
  const item = (attrs, label, badge, kind = '') =>
    `<button type="button" class="lofi-item ${kind}" ${attrs}><span>${label}</span>${badge ? `<em>${badge}</em>` : ''}</button>`;
  const panel = (kind, title, items) => `<nav class="window ${kind}" aria-label="${title}"><h2>${title}</h2>${items.join('')}</nav>`;

  // Your own team lives in the pictures (a new game shows the four starters).
  const party = started ? profile.data.team.map((f) => profile.formOf(f)) : ['pikachu', ...STARTERS.filter((s) => s !== 'pikachu')].map((id) => UNITS[id]);

  const windows = started
    ? [
      panel('w-play', 'Play', [item('data-go="adventure"', 'Adventure', '', 'main'), item('data-go="dens"', 'Candy Dens'), item('data-go="training"', 'Training')]),
      panel('w-party', 'Party', [item('data-go="team"', 'Team', ready ? `${ready} can evolve` : ''), item('data-go="eggs"', 'Eggs', eggs || ''), item('data-go="pokedex"', 'Pokédex')]),
      panel('w-town', 'Town', [item('data-go="shop"', 'Shop'), item('data-go="bag"', 'Bag')]),
      panel('w-more', 'More', [item('data-go="help"', 'How to play'), item('data-action="reset"', confirmReset ? 'Click to erase' : 'Erase save', '', confirmReset ? 'danger' : 'quiet')]),
    ]
    : [
      panel('w-play', 'Play', [item('data-go="starter"', 'New game', '', 'main')]),
      panel('w-more', 'More', [item('data-go="training"', 'Training'), item('data-go="help"', 'How to play')]),
    ];

  const view = h(`<div class="full title-screen">
    <canvas class="title-art" width="${SCENE_W}" height="${SCENE_H}" aria-hidden="true"></canvas>
    <h1 class="logo"><span class="logo-top">Pokémon</span><span class="logo-bottom">Legend</span></h1>
    ${started ? coins(profile) : ''}
    ${canQuit ? button('data-action="quit"', 'Quit game', '', 'quit') : ''}
    <div class="windows">${windows.join('')}</div>
    <div class="scene-bar" role="group" aria-label="Scene">
      <button type="button" class="scene-step" data-scene="-1" aria-label="Previous scene">◀</button>
      <span class="scene-name" aria-live="polite">${SCENE_NAMES[currentScene()]}</span>
      <span class="scene-dots">${SCENE_NAMES.map((_, i) => `<i class="${i === currentScene() ? 'on' : ''}"></i>`).join('')}</span>
      <button type="button" class="scene-step" data-scene="1" aria-label="Next scene">▶</button>
    </div>
    ${started ? `<div class="dev-bar">
      ${button('data-action="dev" aria-pressed="' + Boolean(profile.data.dev) + '"', `Dev mode: ${profile.data.dev ? 'on' : 'off'}`, '', 'quiet')}
      ${profile.data.dev ? button('data-action="dev-all" aria-pressed="' + profile.lent() + '"', profile.lent() ? 'Return lent Pokémon' : 'Unlock all Pokémon', '', 'quiet') : ''}
    </div>` : ''}
    <p class="tip">${TIPS[visit % TIPS.length]}</p>
    <p class="credit">Fan-made, not for sale</p>
  </div>`);
  const name = view.querySelector('.scene-name');
  const dots = [...view.querySelectorAll('.scene-dots i')];
  const scenes = playScenes(view.querySelector('.title-art'), party.slice(0, 4).map((unit) => unit.dex), (i) => {
    name.textContent = SCENE_NAMES[i];
    dots.forEach((dot, k) => dot.classList.toggle('on', k === i));
  });
  for (const step of view.querySelectorAll('.scene-step')) {
    step.addEventListener('click', (event) => { event.stopPropagation(); scenes.next(Number(step.dataset.scene)); });
  }
  return view;
}

// ---- the world map ---------------------------------------------------

const mapTop = (heading, { compass = false } = {}, profile) => `<header class="map-top">
  ${compass ? `<button type="button" class="wood-btn" data-go="adventure" aria-label="World map" title="World map">${COMPASS}</button>` : coins(profile)}
  <h2 class="wood-banner">${heading}</h2>
  <button type="button" class="wood-btn" data-go="home" aria-label="Main menu" title="Main menu">${HOME}</button>
</header>`;

// The boss waiting at the end of a big zone.
const zoneBoss = (zone) => unitOf(zone.levels.at(-1).zones.at(-1).enemies.find((e) => e.boss));

export function worldScreen({ profile, area, isOpen, clearedIn }) {
  const zones = AREAS.filter((zone) => zone.region === area.region);
  const regions = [...new Set(AREAS.map((zone) => zone.region))].map((region) => {
    const open = isOpen(AREAS.find((zone) => zone.region === region).levels[0]);
    return `<button type="button" class="wood-btn text" data-region="${region}" aria-pressed="${region === area.region}"
      ${open ? '' : 'title="Opens after every earlier big zone is cleared"'}>${region}${open ? '' : ' (locked)'}</button>`;
  }).join('');
  const markers = zones.map((zone) => {
    const open = isOpen(zone.levels[0]);
    const finished = clearedIn(zone) === zone.levels.length;
    const [x, y] = zone.map;
    return `<button type="button" class="marker${open ? '' : ' locked'}${finished ? ' finished' : ''}" data-area="${zone.id}"
      aria-pressed="${zone === area}" style="left:${(x / MAP_WIDTH) * 100}%;top:${(y / MAP_HEIGHT) * 100}%"
      aria-label="${zone.name}${open ? '' : ', locked'}">
      ${zone === area ? POINTER : ''}
      <span class="sticker"><img src="${drawLandmark(zone.look)}" alt="" draggable="false">${buddy(zoneBoss(zone))}</span>
      ${open ? '' : LOCK}
      <span class="label">${zone.order}. ${zone.name}</span>
    </button>`;
  }).join('');
  const done = clearedIn(area);

  const view = h(`<div class="full map-screen world-screen">
    ${mapTop(`Zone ${area.order} · ${area.name}`, {}, profile)}
    <div class="map-stage">
      <div class="map-board" style="--w:${MAP_WIDTH};--h:${MAP_HEIGHT}">
        <img class="map-art" src="${drawWorldMap(area.region, zones)}" alt="Map of ${area.region}" draggable="false">
        <div class="regions" role="group" aria-label="Region">${regions}</div>
        ${cloud('top-left')}${cloud('top-right')}${cloud('bottom-left')}${cloud('bottom-mid')}
        ${markers}
        <button type="button" class="go-btn on-map" data-action="enter" ${isOpen(area.levels[0]) ? '' : 'disabled'}>Enter</button>
      </div>
    </div>
    <footer class="map-foot">
      <div class="textbox">
        <p><strong>${area.name}</strong> ${area.info}</p>
        <p>${done} of ${area.levels.length} levels cleared · Medium ${clearedIn(area, 'medium')} · Hard ${clearedIn(area, 'hard')} · Boss: ${zoneBoss(area).name}</p>
      </div>
    </footer>
  </div>`);
  animateSea(view.querySelector('.map-board'));
  return view;
}

// ---- the level path inside a big zone --------------------------------------

// Where the eight levels sit, in percent, on a wide map and on a tall one.
const WIDE = { w: 50, h: 25, spots: [[8, 70], [19, 31], [31, 70], [43, 30], [56, 68], [68, 30], [80, 69], [91, 33]] };
const TALL = { w: 26, h: 36, spots: [[27, 90], [73, 80], [29, 67], [72, 56], [28, 44], [72, 33], [29, 21], [71, 10]] };

// Orange arrows from each level to the next.
function arrows(points, open, w, ht) {
  const trim = 3.4;
  const paths = points.slice(1).map(([bx, by], i) => {
    const [ax, ay] = points[i];
    const length = Math.hypot(bx - ax, by - ay);
    const ux = (bx - ax) / length;
    const uy = (by - ay) / length;
    const bend = (i % 2 ? -1 : 1) * Math.min(3, length * 0.2);
    const d = `M${ax + ux * trim} ${ay + uy * trim}Q${(ax + bx) / 2 - uy * bend} ${(ay + by) / 2 + ux * bend} ${bx - ux * trim} ${by - uy * trim}`;
    const kind = open[i + 1] ? 'lit' : 'dim';
    return `<path class="edge" d="${d}"/><path class="way ${kind}" d="${d}" marker-end="url(#tip-${kind})"/>`;
  }).join('');
  const tip = (kind) => `<marker id="tip-${kind}" class="head ${kind}" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="2.6" markerHeight="2.6" markerUnits="userSpaceOnUse" orient="auto"><path d="M1 1 9 5 1 9Z"/></marker>`;
  return `<svg class="ways" viewBox="0 0 ${w} ${ht}" aria-hidden="true"><defs>${tip('lit')}${tip('dim')}</defs>${paths}</svg>`;
}

const medals = (profile, level) => DIFFICULTIES.map((d) => {
  const won = profile.timesCleared(level.id, d.id) > 0;
  return `<i class="medal ${d.id}${won ? ' won' : ''}" title="${d.name}${won ? ' cleared' : ''}"></i>`;
}).join('');

// The Pokemon shown standing on a level: its boss, or else the strongest of its last zone.
const faceOf = (level) => {
  const last = level.zones.at(-1).enemies;
  return unitOf(last.find((e) => e.boss || e.role === 'mini') ?? last[0]);
};

// The waves of a level and what winning it gives, before you start.
function previewCard({ profile, level, chosen, after }) {
  const types = new Set();
  const places = level.zones.map((zone, z) => {
    const waves = zone.waves.map((wave, w) => `<li><b>Wave ${w + 1}</b><span>${wave.slice(0, chosen.maxPerWave ?? wave.length).map((raw, i) => {
      const entry = foeOf(raw, level, chosen, z + w + i); // as grown as they are on this difficulty
      const unit = enemyDef(entry.unit);
      unit.types.forEach((t) => types.add(t));
      const label = entry.role === 'boss' ? 'Boss' : entry.role === 'mini' ? 'Mini boss' : entry.role === 'big' ? 'Strong' : '';
      return `<i class="mon ${entry.role}" title="${unit.name}${label ? ` (${label.toLowerCase()})` : ''} · ${unit.types.join('/')}">${portrait(unit)}${label ? `<em>${label}</em>` : ''}</i>`;
    }).join('')}</span></li>`).join('');
    return `<section><h4>Place ${z + 1}</h4><ol>${waves}</ol></section>`;
  }).join('');
  const total = level.zones.reduce((sum, _, i) => {
    const pay = zonePay(level, i, chosen);
    return { coins: sum.coins + pay.coins, xp: sum.xp + pay.xp };
  }, { coins: 0, xp: 0 });
  const first = !profile.timesCleared(level.id, chosen.id);
  const eggs = Object.entries(eggOdds(level, chosen)).map(([r, p]) => `<i class="odds-chip" style="--rarity:${EGGS[r].color}">${Math.round(p * 100)}% ${EGGS[r].name}</i>`).join('');
  const kind = level.last ? LEVEL_DROPS.final : level.step === 3 ? LEVEL_DROPS.mini : LEVEL_DROPS.level;
  const chance = Math.min(1, kind.chance + (LEVEL_DROPS.difficulty[chosen.id] ?? 0));
  const drops = Object.entries(kind.odds).map(([r, p]) => `<i class="odds-chip" style="--rarity:${RARITIES[r].color}">${Math.round(p * 100)}% ${RARITIES[r].name}</i>`).join('');
  const homes = homesIn(level);
  const lurking = homes.length ? `<div class="homes-line"><b>Out of melee reach</b><ul>${homes.map((home) => `<li>${homeChips([home])}<span>Bring ${COUNTERS[home]}.</span></li>`).join('')}</ul></div>` : '';
  const unlocks = [after ? (level.last ? `Big zone: ${after.areaName}` : `Level ${after.number}`) : null, DIFFICULTIES[DIFFICULTIES.indexOf(chosen) + 1]?.name].filter(Boolean);
  return `<div class="preview" role="dialog" aria-label="Waves and rewards">
    <header><h3>${level.number} ${level.name} · ${chosen.name}</h3><button type="button" class="wood-btn text" data-action="preview">Close</button></header>
    <div class="places">${places}</div>
    <div class="types-line"><b>Types you will meet</b>${[...types].map((t) => `<i class="type" style="--type:${TYPE_COLORS[t]}">${t[0].toUpperCase()}${t.slice(1)}</i>`).join('')}</div>
    ${lurking}
    <dl class="rewards-line">
      <div><dt>Coins</dt><dd>+${total.coins}${first ? ` and ${firstClearBonus(level, chosen)} the first time` : ''}</dd></div>
      <div><dt>EXP</dt><dd>+${total.xp} for each Pokémon</dd></div>
      <div><dt>Egg</dt><dd>${profile.data.eggsGiven === 0 ? 'The first egg always holds a healer' : eggs}</dd></div>
      <div><dt>Item</dt><dd>${Math.round(chance * 100)}% to drop one: ${drops}</dd></div>
      <div><dt>Opens</dt><dd>${unlocks.length ? unlocks.join(', ') : 'Nothing more'}</dd></div>
    </dl></div>`;
}

export function levelScreen({ profile, area, level, difficulty, isOpen, tall, preview = false }) {
  const afterLevel = LEVELS[LEVELS.findIndex((l) => l.id === level.id) + 1];
  const layout = tall ? TALL : WIDE;
  const points = layout.spots.map(([x, y]) => [(x / 100) * layout.w, (y / 100) * layout.h]);
  const open = area.levels.map((entry) => isOpen(entry));
  const chosen = DIFFICULTIES.find((d) => d.id === difficulty);

  const nodes = area.levels.map((entry, i) => {
    const [x, y] = layout.spots[i];
    const picked = entry.id === level.id;
    return `<button type="button" class="node${entry.last ? ' final' : ''}${open[i] ? '' : ' locked'}" data-level="${entry.id}"
      aria-pressed="${picked}" style="left:${x}%;top:${y}%" ${open[i] ? '' : 'disabled'} aria-label="${entry.number} ${entry.name}${open[i] ? '' : ', locked'}">
      ${picked ? POINTER : ''}
      <span class="sticker"><img src="${drawLandmark(area.look)}" alt="" draggable="false">${buddy(faceOf(entry))}</span>
      ${open[i] ? '' : LOCK}
      <span class="label">${entry.number}${open[i] ? `<span class="medals">${medals(profile, entry)}</span>` : ''}</span>
    </button>`;
  }).join('');

  const total = level.zones.reduce((sum, _, i) => {
    const pay = zonePay(level, i, chosen);
    return { coins: sum.coins + pay.coins, xp: sum.xp + pay.xp };
  }, { coins: 0, xp: 0 });
  const first = !profile.timesCleared(level.id, difficulty);

  const route = level.zones.map((zone, i) => {
    const units = [...new Set(zone.enemies.map((e, k) => enemyDef(foeOf(e, level, chosen, i + k).unit)))]; // grown as on this difficulty
    const boss = zone.enemies.some((e) => e.boss || e.role === 'mini');
    return `<li class="${boss ? 'boss-zone' : ''}" title="${units.map((u) => u.name).join(', ')}"><b>${zone.enemies.some((e) => e.boss) ? 'Boss' : boss ? 'Mini boss' : `Zone ${i + 1}`} · ${zone.waves.length}w</b>
      <span>${units.slice(0, 5).map(portrait).join('')}</span></li>`;
  }).join('');

  const mine = profile.data.team.map((family, i) => {
    const unit = profile.formOf(family);
    return `<button type="button" class="mate" data-manage="${family}" title="${unit.name}, Lv ${profile.data.pokemon[family].level}">
      <span class="mate-art">${buddy(unit, i % 2 ? 1 : 2)}</span><small>Lv ${profile.data.pokemon[family].level}</small></button>`;
  }).join('');
  const ready = profile.owned().filter((f) => profile.evolution(f)?.ready).length;

  const view = h(`<div class="full map-screen level-screen${tall ? ' tall' : ''}">
    ${preview ? previewCard({ profile, level, chosen, after: afterLevel }) : ''}
    ${mapTop(`${level.number} ${level.name}`, { compass: true }, profile)}
    <div class="map-stage">
      <div class="map-board" style="--w:${layout.w};--h:${layout.h}">
        <img class="map-art" src="${drawAreaMap(area, points, layout.w, layout.h)}" alt="" draggable="false">
        ${arrows(points, open, layout.w, layout.h)}
        ${cloud('top-left')}${cloud('bottom-right')}
        ${nodes}
      </div>
    </div>
    <footer class="level-foot">
      <section class="party" aria-label="Your team">
        <div class="mates">${mine}</div>
        <div class="party-btns"><button type="button" class="wood-btn text" data-go="team">Team ${profile.data.team.length}/${FORMATION.length}${ready ? `<em>${ready} can evolve</em>` : ''}</button>
        <button type="button" class="wood-btn text story-btn" data-action="story" title="Hear this place's story again">Story</button></div>
      </section>
      <section class="brief textbox">
        <div class="brief-head">
          <div class="difficulty" role="group" aria-label="Difficulty">${DIFFICULTIES.map((d, i) => {
            const can = isOpen(level, d.id);
            return `<button type="button" class="${d.id}" data-difficulty="${d.id}" aria-pressed="${d.id === difficulty}" ${can ? '' : `disabled title="Clear ${DIFFICULTIES[i - 1].name} first"`}>${d.name}</button>`;
          }).join('')}</div>
          <span class="suggest">Suggested Lv ${suggestedLevel(LEVELS, level, chosen)}</span>
        </div>
        <ol class="route">${route}</ol>
        ${homesIn(level).length ? `<p class="homes">Out of melee reach: ${homeChips(homesIn(level))}</p>` : ''}
        <button type="button" class="wood-btn text preview-btn" data-action="preview">Waves and rewards</button>
        <p>+${total.coins} coins · +${total.xp} XP each${first ? ` · +${firstClearBonus(level, chosen)} first clear` : ''} · 1 egg</p>
      </section>
      <button type="button" class="go-btn" data-action="play">Start<small>${chosen.name}</small></button>
    </footer>
  </div>`);
  animateSea(view.querySelector('.map-board'));
  return view;
}
