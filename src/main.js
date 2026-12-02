import * as THREE from 'three';
import { createArena } from './arena.js';
import { loadPokemon } from './sprites.js';
import { createEffects } from './effects.js';
import { createGame } from './game.js';
import { createUI } from './ui.js';
import { createOrders } from './orders.js';
import { createMenu } from './menu.js';
import { createProfile } from './profile.js';
import { loadTiles } from './tiles.js';
import { loadObjects } from './objects.js';
import { connectLauncher } from './launcher.js';
import { setMoveArt } from './icons.js';
import { createTraining } from './training.js';
import { UNITS, LEVELS, MOVES, ENEMIES, enemyEntry, validate } from './content/index.js';

const el = (id) => document.getElementById(id);
const canvas = el('view');

// Saving still works as far as the browser allows; without storage the game just forgets.
function safeStorage() {
  try {
    return window.localStorage;
  } catch {
    return { getItem: () => null, setItem: () => {} };
  }
}

async function start() {
  const launcher = await connectLauncher(); // first, so a reload is noticed at once
  const problems = validate(UNITS, LEVELS);
  if (problems.length) throw new Error(problems.join('. '));
  const arena = createArena(canvas);
  await Promise.all([loadTiles(), loadObjects()]);
  arena.setLook('route');
  const [library, effects] = await Promise.all([loadPokemon(), createEffects(arena.scene)]);
  setMoveArt(Object.fromEntries(Object.entries(MOVES).map(([id, move]) => [id, effects.icon(move.icon, move.iconAt)])));
  const ui = createUI(arena.camera);
  const orders = createOrders(el('orders'), ui.toScreen);
  const profile = createProfile({ units: UNITS, levels: LEVELS, storage: launcher?.storage ?? safeStorage() });
  let run = null; // what the current level has paid out so far
  let paused = false;
  let drag = null; // the order being pulled out with the mouse or a finger
  let pointer = null; // last mouse position over the room, for the matchup card
  const mouse = { x: 0, y: 0 };

  const game = createGame({
    scene: arena.scene,
    library,
    effects,
    events: {
      popup: ui.popup,
      banner: ui.banner,
      removed: ui.removeBar,
      field: () => arena.field(),
      loot: (coins) => {
        if (!run) return;
        profile.earn(coins);
        run.loot += coins;
      },
      hit: (event) => training.hit(event),
      shake: () => {
        for (const node of [canvas, el('orders')]) {
          node.classList.remove('shake-hit');
          void node.getBoundingClientRect(); // restart the animation
          node.classList.add('shake-hit');
        }
      },
      party: () => {
        orders.clear();
        ui.clearMoves();
        ui.buildParty(game).forEach((card) => card.main.addEventListener('pointerdown', (e) => beginDrag(e, card.hero)));
      },
      zone: (index) => {
        ui.showCleared(null);
        const zone = game.level.zones[index];
        const boss = zone.enemies.some((e) => e.boss);
        arena.setLook(game.level.look, game.level.step + index, boss, game.level.step);
        const fade = el('fade');
        fade.classList.remove('play');
        void fade.offsetWidth; // restart the animation
        fade.classList.add('play');
      },
      cleared: (index, last) => {
        drag = null;
        const reward = profile.rewardZone(game.level, index, run.team, run.difficulty);
        run.zones++;
        run.coins += reward.coins;
        run.xp += reward.xp;
        run.firstClear ||= reward.firstClear;
        run.bonus += reward.bonus;
        run.egg ??= reward.egg;
        run.drop ??= reward.drop;
        reward.levelUps.forEach((up) => run.levelUps.set(up.family, up));
        if (!last) ui.showCleared(reward);
      },
      over: (won) => {
        drag = null;
        const summary = { ...run, level: game.level, won, levelUps: [...run.levelUps.values()] };
        setTimeout(() => { leave(); menu.showResult(summary); }, won ? 1400 : 1000);
      },
    },
  });

  let loading = false;

  async function startLevel(level, difficulty = 'easy') {
    if (loading) return;
    loading = true;
    const team = profile.data.team.map((family) => profile.battleStats(family));
    const enemies = level.zones.flatMap((zone) => zone.enemies.map((e) => ENEMIES[enemyEntry(e).unit].dex));
    ui.banner('Loading…');
    try {
      await library.ensure([...team.map((stats) => stats.dex), ...enemies]);
    } finally {
      loading = false;
    }
    run = { difficulty, egg: null, drop: null, team: [...profile.data.team], zones: 0, coins: 0, loot: 0, bonus: 0, xp: 0, firstClear: false, levelUps: new Map() };
    ui.clear();
    setPaused(false);
    document.body.classList.add('in-battle');
    game.start(level, team, difficulty);
    layout();
  }

  // The training ground: team is a list of battle stats; nothing is saved.
  async function startTraining(team, look) {
    if (loading) return;
    loading = true;
    ui.banner('Loading…');
    try {
      await library.ensure(team.map((stats) => stats.dex));
    } finally {
      loading = false;
    }
    run = null;
    ui.clear();
    setPaused(false);
    document.body.classList.add('in-battle', 'in-training');
    game.startTraining(team, { look, dummyTypes: [training.types(), training.types(), training.types()] });
    training.show();
    layout();
  }

  function leave() {
    training.hide();
    document.body.classList.remove('in-training');
    game.quit();
    orders.clear();
    effects.clear();
    ui.clear();
    setPaused(false);
    document.body.classList.remove('in-battle');
    arena.setLook('route');
  }

  const menu = createMenu({ profile, onQuit: launcher?.quit, onStart: startLevel, onTrain: startTraining, onShow: () => { drag = null; }, onArea: (look) => arena.setLook(look) });
  const training = createTraining({ game, onLeave: () => { leave(); menu.show('training'); } });

  el('next-zone').addEventListener('click', () => {
    ui.showCleared(null);
    game.advance(run.team.map((family) => profile.battleStats(family)));
  });
  el('leave').addEventListener('click', () => {
    leave();
    menu.show('home');
  });

  // ---- layout: keep the room clear of the HUD ----------------------------
  function layout() {
    const party = el('party').offsetHeight;
    const bottom = party ? party + 16 : 90;
    document.documentElement.style.setProperty('--party-h', `${bottom + 4}px`);
    const wide = window.innerWidth > 560;
    arena.setInsets({
      top: 52,
      bottom: wide ? bottom : bottom + 92,
      right: wide ? (window.innerWidth > 900 && window.innerHeight > 520 ? 200 : 150) : 0,
    });
  }
  new ResizeObserver(layout).observe(el('party'));
  window.addEventListener('resize', layout);
  layout();

  // ---- input -------------------------------------------------------------
  const raycaster = new THREE.Raycaster();
  const ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const playing = () => !paused && game.state === 'playing';

  function groundAt(event) {
    const pointer = new THREE.Vector2((event.clientX / window.innerWidth) * 2 - 1, 1 - (event.clientY / window.innerHeight) * 2);
    raycaster.setFromCamera(pointer, arena.camera);
    return raycaster.ray.intersectPlane(ground, new THREE.Vector3());
  }

  // The Pokemon under the pointer, front-most first. `slack` widens the catch area.
  function unitAt(event, units, slack = 0) {
    return units
      .filter((u) => !u.dead)
      .sort((a, b) => b.z - a.z)
      .find((u) => {
        const feet = ui.toScreen(new THREE.Vector3(u.x, 0, u.z));
        const top = ui.toScreen(new THREE.Vector3(u.x, u.height, u.z));
        const half = Math.max(20, (feet.y - top.y) * 0.55) + slack;
        return Math.abs(event.clientX - feet.x) < half
          && event.clientY > top.y - 8 - slack && event.clientY < feet.y + 12 + slack;
      });
  }

  // An enemy under the pointer, or failing that a rock or bush.
  const targetAt = (event, slack = 0) => unitAt(event, game.enemies, slack) ?? unitAt(event, game.props, slack / 3);

  const overRoom = (event) => document.elementFromPoint(event.clientX, event.clientY) === canvas;

  function beginDrag(event, hero) {
    if (event.button !== 0 || !playing() || hero.dead) return;
    game.select(hero);
    drag = { hero, x: event.clientX, y: event.clientY, moved: false, enemy: null, friend: null, spot: null };
  }

  // The friend a healer is being dragged onto: its picture in the field, or its team card.
  function friendAt(event, healer) {
    const card = document.elementFromPoint(event.clientX, event.clientY)?.closest('.member');
    if (card) return game.heroes[[...el('party').children].indexOf(card)] ?? null;
    if (!overRoom(event)) return null;
    return unitAt(event, game.heroes.filter((h) => h !== healer), 10) ?? null;
  }

  canvas.addEventListener('pointerdown', (event) => {
    if (event.button !== 0 || !playing()) return;
    event.preventDefault();
    const hero = unitAt(event, game.heroes);
    const enemy = targetAt(event, 6);
    // With a move waiting for a target, a click on an enemy wins over a hero in front of it.
    if (hero && !(game.selected.armed && enemy)) { beginDrag(event, hero); return; }
    if (enemy) game.attack(game.selected, enemy);
    else {
      const spot = groundAt(event);
      if (spot) game.moveTo(game.selected, spot.x, spot.z);
    }
  });

  window.addEventListener('pointermove', (event) => {
    mouse.x = event.clientX;
    mouse.y = event.clientY;
    pointer = overRoom(event) ? { clientX: event.clientX, clientY: event.clientY } : null;
    if (!drag) {
      if (event.target !== canvas) return;
      const enemy = playing() && targetAt(event, 6);
      const hero = playing() && unitAt(event, game.heroes);
      canvas.style.cursor = enemy || game.selected?.armed ? 'crosshair' : hero ? 'grab' : 'default';
      return;
    }
    drag.moved ||= Math.hypot(event.clientX - drag.x, event.clientY - drag.y) > 12;
    const inRoom = overRoom(event);
    drag.friend = drag.hero.def.healer ? friendAt(event, drag.hero) : null;
    if (drag.friend?.dead) drag.friend = null;
    drag.enemy = inRoom && !drag.friend ? targetAt(event, 18) ?? null : null;
    const spot = inRoom && !drag.enemy && !drag.friend ? groundAt(event) : null;
    drag.spot = spot ? { x: spot.x, z: spot.z } : null;
    document.body.style.cursor = canvas.style.cursor = drag.enemy || drag.friend ? 'crosshair' : 'grabbing';
  });

  function endDrag(event) {
    if (!drag) return;
    const { hero, moved, enemy, friend, spot } = drag;
    drag = null;
    document.body.style.cursor = canvas.style.cursor = 'default';
    if (!moved || !event || !playing()) return;
    if (friend && !friend.dead) game.assist(hero, friend);
    else if (enemy && !enemy.dead) game.attack(hero, enemy);
    else if (spot) game.moveTo(hero, spot.x, spot.z);
  }
  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', () => endDrag(null));

  function cancel() {
    drag = null;
    game.disarm();
    document.body.style.cursor = canvas.style.cursor = 'default';
  }
  window.addEventListener('contextmenu', (event) => { event.preventDefault(); cancel(); });

  function setPaused(value) {
    paused = value;
    drag = null;
    el('pause').classList.toggle('paused', paused);
    el('leave').hidden = !paused;
    const label = paused ? 'Resume (Space)' : 'Pause (Space)';
    el('pause').title = label;
    el('pause').setAttribute('aria-label', label);
  }
  el('pause').addEventListener('click', () => setPaused(!paused));

  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (key === 'escape') menu.back();
    if (event.repeat || game.state !== 'playing') return;
    if (key === ' ') { event.preventDefault(); setPaused(!paused); return; }
    if (paused) return;
    if (key === 'escape') cancel();
    if ('1234'.includes(key)) game.select(game.heroes[Number(key) - 1]);
    const skill = ['q', 'w', 'e'].indexOf(key);
    if (skill >= 0) game.useSkill(game.selected, skill);
  });

  menu.show('home');

  // ---- loop ----------------------------------------------------------------
  function tick(dt) {
    if (!paused) {
      game.update(dt);
      effects.update(dt);
    }
    if (drag?.enemy?.dead) drag.enemy = null;
    ui.update(game);
    training.update();
    orders.update(game, drag);
    // The matchup card follows the pointer while it is over an enemy.
    const hero = drag?.hero ?? game.selected;
    const friend = drag?.moved ? drag.friend : null;
    const enemy = drag ? drag.enemy : pointer && playing() ? targetAt(pointer, 6) : null;
    const show = game.state === 'playing' && hero && !hero.dead && (friend || (pointer && enemy));
    ui.preview(show ? { hero, enemy, friend, x: mouse.x, y: mouse.y } : null);
  }

  // The screen may refresh 120 or 144 times a second; the game needs 60 in a fight and far
  // fewer in a menu or when paused. Frames that are not needed are skipped before any work.
  const FRAME = { fight: 1000 / 60, still: 100 };
  let last = performance.now();
  let due = 0;
  let frozen = false; // set from the test handle to inspect single frames
  arena.renderer.setAnimationLoop((now) => {
    const fighting = document.body.classList.contains('in-battle') && !paused;
    const every = fighting ? FRAME.fight : FRAME.still;
    if (now < due - 1) return;
    due = Math.max(due + every, now);
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    if (!frozen) tick(dt);
    arena.renderer.render(arena.scene, arena.camera);
  });

  // Handle for testing from the browser console while developing.
  if (import.meta.env.DEV) {
    window.__game = {
      game,
      profile,
      menu,
      startLevel,
      toScreen: (x, y, z) => ui.toScreen(new THREE.Vector3(x, y, z)),
      freeze(value = true) { frozen = value; },
      step(seconds) {
        for (let t = 0; t < seconds; t += 1 / 60) tick(1 / 60);
        arena.renderer.render(arena.scene, arena.camera);
      },
    };
  }
}

// Installed as an app: keep the game's files for playing offline. Not while developing.
// Not with the play launcher: there the save is a file, and an offline copy would keep its own.
async function offlineCopy() {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator) || !window.isSecureContext) return;
  const launched = await fetch('/__game/save', { cache: 'no-store' }).then((r) => r.headers.get('content-type')?.startsWith('application/json')).catch(() => false);
  if (!launched) navigator.serviceWorker.register('/sw.js').catch(() => {});
}
window.addEventListener('load', offlineCopy);

start().catch((error) => {
  console.error(error);
  el('screen').textContent = `Could not start: ${error.message}. If sprites are missing, run "npm run assets".`;
});
