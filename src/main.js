import * as THREE from 'three';
import { createArena } from './arena.js';
import { createHorizon } from './horizon.js';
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
import { createTraining } from './training.js';
import { createSound } from './sound.js';
import { createLoading } from './loading.js';
import { createPolish } from './polish.js';
import { createStory } from './story.js';
import { PROLOGUE, SCENES } from './content/story.js';
import { createFocus } from './focus.js';
import { createSupplies } from './supplies.js';
import { createTutorial, PRACTICE } from './tutorial.js';
import { UNITS, AREAS, LEVELS, DIFFICULTIES, enemyDef, enemyEntry, foeForms, validate } from './content/index.js';
import { DWELLERS } from './content/habitats.js';

const el = (id) => document.getElementById(id);
const canvas = el('view');
const loadingScreen = createLoading();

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
  const horizon = createHorizon(document.getElementById('horizon'));
  await loadingScreen.track('Loading the maps…', [loadTiles(), loadObjects()]);
  arena.setLook('route');
  const [library, effects] = await loadingScreen.track('Loading Pokémon and moves…', [loadPokemon(), createEffects(arena.scene)]);
  const ui = createUI(arena.camera);
  const orders = createOrders(el('orders'), ui.toScreen, (x, z) => arena.field()?.terrain.heightAt(x, z) ?? 0);
  const profile = createProfile({ units: UNITS, levels: LEVELS, storage: launcher?.storage ?? safeStorage() });
  let run = null; // what the current level has paid out so far
  let paused = false;
  let drag = null; // the order being pulled out with the mouse or a finger
  let pointer = null; // last mouse position over the room, for the matchup card
  const mouse = { x: 0, y: 0 };
  let supplies = null; // the potion tray, made once the game exists
  let tutorial = null; // the coach of the first battle, likewise
  const sound = createSound(safeStorage());
  const polish = createPolish({ sound });
  const focus = createFocus({ canvas: el('focus'), dim: arena.dim, toScreen: ui.toScreen, chest: (u) => game.chest(u) });

  const game = createGame({
    scene: arena.scene,
    library,
    effects,
    events: {
      popup: ui.popup,
      banner: ui.banner,
      tip: ui.tip,
      removed: ui.removeBar,
      sound: sound.play,
      focus: (user, target) => { if (focus.fire(user, target)) sound.play('focus'); },
      spotlight: () => ({ shade: focus.shade, lit: focus.spotlight }),
      field: () => arena.field(),
      // Potions come from your bag; on the training ground there are always enough.
      takeSupply: (kind) => game.training || game.lesson || profile.useSupply(kind),
      landed: (caught) => tutorial.landed(caught),
      supply: (kind, n) => { if (!game.training) { profile.addSupply(kind, n); supplies?.refresh(); } },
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
        arena.setLook(game.level.look, index, boss, game.level.step, game.level.areaId);
        const fade = el('fade');
        fade.classList.remove('play');
        void fade.offsetWidth; // restart the animation
        fade.classList.add('play');
      },
      cleared: (index, last) => {
        drag = null;
        sound.play('win');
        if (game.lesson) return; // the practice battle pays nothing
        if (game.level.den) { // a Candy Den pays candy, nothing else
          run.zones++;
          run.candies = profile.rewardDen(game.level).candies;
          return;
        }
        const reward = profile.rewardZone(game.level, index, run.team, run.difficulty);
        run.zones++;
        run.coins += reward.coins;
        run.xp += reward.xp;
        run.firstClear ||= reward.firstClear;
        run.bonus += reward.bonus;
        run.egg ??= reward.egg;
        run.drop ??= reward.drop;
        reward.levelUps.forEach((up) => run.levelUps.set(up.family, up));
        if (!last) {
          ui.showCleared(reward);
          el('next-zone').textContent = `Go to next zone ${{ W: '←', E: '→', N: '↑', S: '↓' }[arena.field().route.exit]}`;
        }
      },
      over: (won) => {
        drag = null;
        if (game.lesson) return; // the coach takes it from here
        if (!won) sound.play('lose');
        const summary = { ...run, level: game.level, won, levelUps: [...run.levelUps.values()] };
        setTimeout(() => {
          leave();
          menu.showResult(summary);
          const { areaId, last, den } = summary.level;
          if (won && last && !den) story.once(`${areaId}:outro`, SCENES[areaId]?.outro, cast());
        }, won ? 1400 : 1000);
      },
    },
  });

  let loading = false;

  // The pictures a battle needs, behind the loading screen.
  async function fetchPokemon(title, dexNumbers) {
    loading = true;
    loadingScreen.show(title);
    try {
      await loadingScreen.track(title, [...new Set(dexNumbers)].map((dex) => library.ensure([dex])));
      await loadingScreen.hide();
    } catch (error) {
      loadingScreen.fail(`Could not load: ${error.message}. Click to go back.`);
      el('loading').addEventListener('click', () => { loadingScreen.hide(0); menu.show('home'); }, { once: true });
      throw error;
    } finally {
      loading = false;
    }
  }

  async function startLevel(level, difficulty = 'easy') {
    if (loading) return;
    const team = profile.data.team.map((family) => profile.battleStats(family));
    const hardness = DIFFICULTIES.find((d) => d.id === difficulty) ?? DIFFICULTIES[0];
    const enemies = level.zones.flatMap((zone) => zone.enemies.flatMap((e) => foeForms(e, level, hardness).map((id) => enemyDef(id).dex)))
      .concat((DWELLERS[level.areaId] ?? []).map((id) => enemyDef(id).dex)); // those who may be in its pools
    await fetchPokemon(`Off to ${level.name}…`, [...team.map((stats) => stats.dex), ...enemies]);
    run = { difficulty, egg: null, drop: null, team: [...profile.data.team], zones: 0, coins: 0, loot: 0, bonus: 0, xp: 0, firstClear: false, levelUps: new Map() };
    ui.clear();
    setPaused(false);
    document.body.classList.add('in-battle');
    game.start(level, team, difficulty);
    supplies.refresh();
    layout();
  }

  // The opening scene and practice battle with your first Pokemon, then on to `after`.
  async function startTutorial(after) {
    if (loading) return;
    const team = [profile.battleStats(profile.data.team[0])];
    await fetchPokemon('Getting ready…', [...team.map((stats) => stats.dex), ...PRACTICE.zones[0].enemies.map((e) => enemyDef(e.unit).dex)]);
    run = null;
    ui.clear();
    setPaused(false);
    document.body.classList.add('in-battle', 'in-lesson');
    const lesson = tutorial.prepare(() => {
      profile.finishTutorial();
      leave();
      after();
    });
    game.start(PRACTICE, team, 'easy', { lesson });
    supplies.refresh();
    layout();
    tutorial.begin();
  }

  // Who a scene speaks of, and whose portraits it shows.
  const cast = () => ({
    partner: profile.data.pokemon[profile.data.starter] ? profile.formOf(profile.data.starter).name : undefined,
    dexOf: (unit) => UNITS[unit].dex,
  });

  // The first level you ever play is preceded by the tutorial (where Oak introduces himself),
  // then by whatever of the story has not been told yet.
  const play = async (level, difficulty) => {
    if (story.open) return;
    if (!profile.data.tutorialDone) { await startTutorial(() => play(level, difficulty)); return; }
    if (!level.den) {
      await story.once('prologue', PROLOGUE, cast());
      await story.once(`${level.areaId}:intro`, SCENES[level.areaId]?.intro, cast());
    }
    await startLevel(level, difficulty);
  };

  // An area's scenes again, from its screen.
  const retell = (areaId) => {
    const area = AREAS.find((a) => a.id === areaId);
    const finished = ['easy', 'medium', 'hard'].some((d) => profile.timesCleared(area.levels.at(-1).id, d));
    story.play([
      ...(areaId === AREAS[0].id ? PROLOGUE : []),
      ...(SCENES[areaId]?.intro ?? []),
      ...(finished ? SCENES[areaId]?.outro ?? [] : []),
    ], cast());
  };

  // The training ground: team is a list of battle stats; nothing is saved.
  async function startTraining(team, look) {
    if (loading) return;
    await fetchPokemon('To the training ground…', team.map((stats) => stats.dex));
    run = null;
    ui.clear();
    setPaused(false);
    document.body.classList.add('in-battle', 'in-training');
    game.startTraining(team, { look, dummyTypes: [training.types(), training.types(), training.types()] });
    supplies.refresh();
    training.show();
    layout();
  }

  function leave() {
    tutorial.stop();
    training.hide();
    document.body.classList.remove('in-training', 'in-lesson');
    game.quit();
    focus.reset();
    orders.clear();
    effects.clear();
    ui.clear();
    setPaused(false);
    document.body.classList.remove('in-battle');
    arena.setLook('route');
  }

  const menu = createMenu({ profile, polish, onQuit: launcher?.quit, onStart: play, onTrain: startTraining, onStory: retell, onTutorial: () => startTutorial(() => menu.show('help')), onShow: () => { drag = null; }, onArea: (look, areaId) => arena.setLook(look, 0, false, 0, areaId) });
  const story = createStory({ profile, sound });
  tutorial = createTutorial({ game, ui, field: () => arena.field() });
  const training = createTraining({ game, onLeave: () => { leave(); menu.show('training'); } });
  supplies = createSupplies({ game, profile, ui, fieldHeroAt: (event, includeDead) => unitAt(event, game.heroes, 14, includeDead) });

  el('next-zone').addEventListener('click', () => {
    ui.showCleared(null);
    game.advance(run.team.map((family) => profile.battleStats(family)));
  });
  el('leave').addEventListener('click', () => {
    leave();
    menu.show('home');
  });
  el('resume').addEventListener('click', () => setPaused(false));
  el('restart').addEventListener('click', () => {
    const { level } = game;
    const { difficulty } = run;
    leave();
    startLevel(level, difficulty);
  });

  // The sky over an open field: drawn behind the field's canvas, up to where its ground stops.
  let skyArea = '';
  function paintSky(now) {
    const sky = arena.horizon();
    const area = sky ? `${sky.areaId}:${sky.late}` : '';
    if (area !== skyArea) { skyArea = area; horizon.set(sky?.areaId ?? null, sky?.late); }
    if (!sky) return;
    // once per field, the colour of its ground just short of the line, read off the frame just drawn
    if (horizon.wantsGround()) horizon.setGround(groundColour(sky.line + 12));
    horizon.draw(now / 1000, sky.line, sky.pixel, arena.darkness());
  }
  // The usual colour of one row of the picture (the middle of its sorted brightness, so
  // buildings, Pokemon and bushes on that row do not count).
  const row = { data: null };
  function groundColour(cssY) {
    const gl = arena.renderer.getContext();
    const width = gl.drawingBufferWidth;
    const y = Math.round(gl.drawingBufferHeight - cssY * (gl.drawingBufferHeight / window.innerHeight));
    if (y < 0 || y >= gl.drawingBufferHeight) return null;
    if (!row.data || row.data.length !== width * 4) row.data = new Uint8Array(width * 4);
    gl.readPixels(0, y, width, 1, gl.RGBA, gl.UNSIGNED_BYTE, row.data);
    const pixels = [];
    for (let x = 0; x < width; x += 3) {
      const i = x * 4;
      if (row.data[i + 3] < 250) continue;
      pixels.push([row.data[i], row.data[i + 1], row.data[i + 2]]);
    }
    if (!pixels.length) return null;
    pixels.sort((a, b) => (a[0] + a[1] + a[2]) - (b[0] + b[1] + b[2]));
    const middle = pixels.slice(Math.floor(pixels.length * 0.3), Math.ceil(pixels.length * 0.7));
    const mean = [0, 1, 2].map((k) => Math.round(middle.reduce((sum, p) => sum + p[k], 0) / middle.length));
    return `#${mean.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
  }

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
    const at = (height) => {
      ground.constant = -height;
      return raycaster.ray.intersectPlane(ground, new THREE.Vector3());
    };
    // The floor you see under the pointer: try from the highest ground down, as a ledge hides what is behind it.
    const map = arena.field()?.terrain;
    for (let height = 2; map && height > 0.02; height -= 0.05) {
      const spot = at(height);
      if (spot && map.heightAt(spot.x, spot.z) >= height - 0.03) return spot;
    }
    return at(0);
  }

  // The Pokemon under the pointer, front-most first. `slack` widens the catch area.
  function unitAt(event, units, slack = 0, dead = false) {
    return units
      .filter((u) => (dead || !u.dead) && !(u.emerge && u.emerge.t < 0))
      .sort((a, b) => b.z - a.z)
      .find((u) => {
        // The body is drawn above the ground it stands on (ledges), and higher still if it flies;
        // a flier's shadow counts as well.
        const floor = u.groundY ?? 0;
        const body = floor + (u.dead ? 0 : u.lift ?? 0);
        const feet = ui.toScreen(new THREE.Vector3(u.x, body, u.z));
        const top = ui.toScreen(new THREE.Vector3(u.x, body + u.height, u.z));
        const under = ui.toScreen(new THREE.Vector3(u.x, floor, u.z));
        const half = Math.max(20, (feet.y - top.y) * 0.55) + slack;
        return Math.abs(event.clientX - feet.x) < half
          && event.clientY > top.y - 8 - slack && event.clientY < under.y + 12 + slack;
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
    if (enemy) {
      game.attack(game.selected, enemy);
      polish.ping(event.clientX, event.clientY, 'foe');
    } else {
      const spot = groundAt(event);
      if (!spot) return;
      game.moveTo(game.selected, spot.x, spot.z);
      polish.ping(event.clientX, event.clientY);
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
    else return;
    polish.ping(event.clientX, event.clientY, enemy ? 'foe' : 'go');
  }
  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', () => endDrag(null));

  function cancel() {
    drag = null;
    supplies?.cancel();
    game.disarm();
    document.body.style.cursor = canvas.style.cursor = 'default';
  }
  window.addEventListener('contextmenu', (event) => { event.preventDefault(); cancel(); });

  function setPaused(value) {
    paused = value;
    drag = null;
    el('pause').classList.toggle('paused', paused);
    el('paused').hidden = !paused;
    if (paused) el('resume').focus({ preventScroll: true });
    const label = paused ? 'Resume (Space)' : 'Pause (Space)';
    el('pause').title = label;
    el('pause').setAttribute('aria-label', label);
  }
  el('pause').addEventListener('click', () => setPaused(!paused));

  // Twice as fast, for going back over levels and dens. Kept apart from the save, like sound.
  const SPEED_KEY = 'pokemon-legend:speed';
  let speed = safeStorage().getItem(SPEED_KEY) === '2' ? 2 : 1;
  function setSpeed(value) {
    speed = value;
    safeStorage().setItem(SPEED_KEY, String(speed));
    el('speed').textContent = `${speed}×`;
    el('speed').classList.toggle('fast', speed > 1);
    el('speed').setAttribute('aria-label', `Battle speed ${speed}x (F)`);
  }
  setSpeed(speed);
  el('speed').addEventListener('click', () => setSpeed(3 - speed));

  function toggleSound(value = !sound.muted) {
    sound.setMuted(value);
    el('sound').classList.toggle('muted', sound.muted);
    const label = sound.muted ? 'Turn sound on (M)' : 'Mute (M)';
    el('sound').title = label;
    el('sound').setAttribute('aria-label', label);
  }
  toggleSound(sound.muted);
  el('sound').addEventListener('click', () => toggleSound());

  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (key === 'escape') menu.back();
    if (key === 'b' && profile.data.dev && !event.repeat) arena.showBoxes(); // layout boxes
    if (key === 'm' && !event.repeat) toggleSound();
    if (event.repeat || game.state !== 'playing' || tutorial.talking) return;
    if (key === ' ') { event.preventDefault(); setPaused(!paused); return; }
    if (paused) return;
    if (key === 'f' && !game.lesson) setSpeed(3 - speed);
    if (key === 'escape') cancel();
    if ('1234'.includes(key)) game.select(game.heroes[Number(key) - 1]);
    const skill = ['q', 'w', 'e'].indexOf(key);
    if (skill >= 0) game.useSkill(game.selected, skill);
  });

  menu.show('home');
  loadingScreen.hide();

  // ---- loop ----------------------------------------------------------------
  let armed = null; // the skill waiting for its target, to sound once
  let picked = null;
  function tick(dt) {
    if (!paused) {
      const choosing = game.state === 'playing' && !game.lesson?.hold && Boolean(game.selected?.armed);
      // double speed takes two ordinary steps, so nothing jumps further than usual
      for (let i = game.lesson || game.state !== 'playing' ? 1 : speed; i > 0; i--) {
        const pace = focus.update(dt, choosing);
        game.update(dt * pace);
        effects.update(dt * pace);
      }
      const waiting = choosing ? game.selected.armed : null;
      if (waiting && waiting !== armed) sound.play('arm');
      armed = waiting;
      if (game.state === 'playing' && game.selected !== picked) { if (picked) sound.play('select'); picked = game.selected; }
    }
    if (drag?.enemy?.dead) drag.enemy = null;
    ui.update(game);
    if (!paused) tutorial.update(dt);
    training.update();
    // A ring marks the enemy a click would pick.
    orders.update(game, drag, !drag && pointer && playing() ? targetAt(pointer, 6) : null);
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
    paintSky(now);
  });

  // Handle for testing from the browser console while developing.
  if (import.meta.env.DEV) {
    window.__game = {
      game,
      arena,
      profile,
      menu,
      startLevel,
      toScreen: (x, y, z) => ui.toScreen(new THREE.Vector3(x, y, z)),
      freeze(value = true) { frozen = value; },
      step(seconds) {
        for (let t = 0; t < seconds; t += 1 / 60) tick(1 / 60);
        arena.renderer.render(arena.scene, arena.camera);
        paintSky(performance.now());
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
  loadingScreen.fail(`Could not start: ${error.message}. If sprites are missing, run "npm run assets".`);
});
