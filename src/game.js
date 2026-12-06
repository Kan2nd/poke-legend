// Rules of the battle: movement over the terrain, moves, damage, abilities, statuses, enemy
// behaviour and zones. The numbers and the roster live in src/content.
import * as THREE from 'three';
import {
  MOVES, MOTIONS, SELF_KINDS, RULES, PACE, TIER, DIFFICULTIES, TEAM_HANDICAP, BREAKABLES, LOOT, GRASS,
  ENEMIES, ROLES, WAVES, SUPPLIES, enemyEntry, enemyDef, ABILITIES, abilityOf, mobilityOf, effectiveness, verdict,
  learnset, basicOf, autoSkills, STRUGGLE, roleOf, PERKS, attackFactor, guardFactor, swing, SAME_TYPE, foeOf,
} from './content/index.js';
import { PokemonSprite, dummySpecies, PIXEL, pixelTexture } from './sprites.js';
import { createMoveRules, freshState } from './moveRules.js';
import { objectStrip } from './objects.js';
import { react, flourish } from './flourish.js';
import { wadesOf, homesFor, poolKit, MAX_LURKERS } from './content/habitats.js';
import { BOUNDS, canvasTexture, depthOrder } from './arena.js';
import { along, teamSpot, OPPOSITE, SIDE_NAMES } from './content/routes.js';

// What each status does. tick = damage per second, speed = walking and recharge speed.
export const STATUS = {
  burn: { label: 'Burned', tick: 8, tint: '#ffb08a' },
  poison: { label: 'Poisoned', tick: 6, tint: '#dcb0ff' },
  paralysis: { label: 'Paralyzed', speed: 0.5, tint: '#fff09a' },
  slow: { label: 'Slowed', speed: 0.45, tint: '#bfd8ff' },
  freeze: { label: 'Frozen', stop: true, tint: '#8fe4ff' },
  sleep: { label: 'Asleep', stop: true, wakes: true, tint: '#b9b9e8' },
  confusion: { label: 'Confused', tint: '#ffd0f0' },
  bind: { label: 'Trapped', tick: 4, tint: '#d8c0a0' },
  seed: { label: 'Seeded', tick: 5, tint: '#c8f0a8' },
  flinch: { label: 'Flinched', stop: true, tint: '#ffe8c8' },
  drowsy: { label: 'Drowsy', tint: '#d8d8f0' },
  nightmare: { label: 'Nightmare', tick: 10, tint: '#c0a0d8' },
  perish: { label: 'Perish count', tint: '#c8b8d8' },
  disable: { label: 'Sealed', tint: '#e0c8e8' },
};

const NO_BONUS = { hp: 0, power: 0, speed: 0, defense: 0, crit: 0, cooldown: 0, regen: 0, drain: 0 };
const NO_ABILITY = { name: '' };
const STRIKE = 0.35; // seconds of the blow after a charge
const FACE = { W: 2, E: 6, N: 0, S: 4 }; // the way a Pokemon looks on coming in by each side
const LIFT = { walk: 0, swim: 0, dwell: 0, hover: 0.55, fly: 1.35 }; // how high off the ground each kind travels
const SOAR = 1.85; // a flying foe up out of reach ...
const SWOOP = 0.45; // ... and swooped low after an attack, for this long afterwards:
const SWOOP_SECONDS = { small: 3.2, big: 3.2, mini: 3.8, boss: 4.2 };
const EMERGE = 0.9; // seconds to leap out of a pool or glide down from the sky
// A lurker nobody has hurt for this long comes ashore: sooner if nothing in your team can reach it.
const ASHORE = { reachable: 30, hopeless: 8 };

const shadowTexture = canvasTexture(64, 64, (ctx) => {
  const g = ctx.createRadialGradient(32, 32, 4, 32, 32, 30);
  g.addColorStop(0, '#000a');
  g.addColorStop(1, '#0000');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
});
// The water line over a swimming Pokemon.
const waterTexture = (liquid) => canvasTexture(32, 12, (ctx) => {
  ctx.fillStyle = liquid === 'lava' ? '#ff7a2acc' : '#4aa0e8cc';
  ctx.fillRect(0, 3, 32, 9);
  ctx.fillStyle = liquid === 'lava' ? '#ffd27a' : '#e8f6ff';
  for (let x = 0; x < 32; x += 8) { ctx.fillRect(x, 2, 5, 2); ctx.fillRect(x + 4, 4, 3, 1); }
});

// game.state: ready, playing, cleared, leaving, entering, won, lost
// game.lesson is set for the tutorial (see tutorial.js): waves come only when asked for, your
// Pokemon cannot faint, and its two switches hold the enemies back or keep them standing.
export function createGame({ scene, library, effects, events }) {
  const game = { heroes: [], enemies: [], props: [], level: null, zone: 0, state: 'ready', selected: null, training: null, lesson: null, wave: 0, waveCount: 0 };
  let waveClock = 0; // seconds since the last wave arrived
  let lull = null; // seconds left of the pause before the next wave, once the field is nearly clear
  let pause = 0; // short delay before announcing a cleared zone
  let travel = 0; // time spent walking between zones
  let timers = [];
  let dummy = null;

  const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  const gap = (a, b) => distance(a, b) - a.radius - b.radius;
  const alive = (list) => list.filter((u) => !u.dead);
  const field = () => events.field();
  const terrain = () => field()?.terrain;
  // The roads of the field on screen: the side the team came in by, the way on, and every opening.
  const route = () => field().route;
  const doorIn = () => route().openings[route().entry];
  // Your attacks also reach rocks and bushes; enemies ignore them.
  const foesOf = (unit) => alive(unit.team === 'hero' ? [...game.enemies, ...game.props] : game.heroes);
  const friendsOf = (unit) => alive(unit.team === 'hero' ? game.heroes : game.enemies);
  // Who a damaging area move can hit: foes, and for friendly-fire moves the user's own side as well.
  const victimsOf = (unit, move) => (move.friendly ? [...foesOf(unit), ...friendsOf(unit).filter((f) => f !== unit)] : foesOf(unit));
  const nearest = (from, list) => list.reduce((best, u) => (!best || distance(from, u) < distance(from, best) ? u : best), null);
  // Whom a foe goes for: the nearest, but a tank looks nearer than it is.
  const lured = (from, list) => {
    const seems = (u) => distance(from, u) * (u.kit.lure ?? 1);
    return list.reduce((best, u) => (!best || seems(u) < seems(best) ? u : best), null);
  };
  const groundOf = (u) => u.groundY ?? 0;
  const chest = (u) => new THREE.Vector3(u.x, groundOf(u) + (u.lift ?? 0) + Math.max(0.5, u.height * 0.5), u.z);
  const head = (u) => new THREE.Vector3(u.x, groundOf(u) + (u.lift ?? 0) + u.height + 0.35, u.z);
  const held = (u) => u.status.bind > 0 || u.flags.root > 0; // cannot walk
  const rules = createMoveRules({
    game, effects, events,
    tools: { say, heal, hurt, knockOut, head, alive, foesOf, friendsOf, inflict, perform, terrain, swapForm },
  });
  rules.reset();
  const stopped = (u) => Object.keys(u.status).some((id) => STATUS[id].stop);
  const inLiquid = (u) => Boolean(u.liquid) && ['walk', 'swim', 'dwell'].includes(u.way.mode);
  const floats = (u) => u.way.mode === 'fly' || u.way.mode === 'hover';
  // Why a melee move cannot touch a foe in its pool or up in the air (null: it can).
  function outOfReach(user, target, move) {
    if (move.kind !== 'hit' || !target?.perch || target.team === user.team || floats(user)) return null;
    if (target.perch === 'pool') return user.way.wades?.includes(target.way.home) ? null : `In the ${target.way.home}!`;
    return target.low > 0 ? null : 'Too high!';
  }
  // A lurker's ranged moves carry further, so a corner pool is not a place nobody hears from.
  const reachFor = (u, id) => reachOf(id) + (u.perch === 'pool' && ['shot', 'blast', 'warned'].includes(MOVES[id].kind) ? 3.5 : 0);
  const pace = (u) => Object.keys(u.status).reduce((p, id) => Math.min(p, STATUS[id].speed ?? 1), 1)
    * (u.inGrass ? GRASS.speed : 1) * rules.statFactor(u, 'spd') * (1 + (u.ability.speed ?? 0)) * (inLiquid(u) ? 0.8 + (u.ability.swim ?? 0) : 1);
  // Quick or slowed (Agility, String Shot, paralysis): it walks, swings and recharges that much faster.
  const quickness = (u) => rules.statFactor(u, 'spd') * u.haste * Object.keys(u.status).reduce((p, id) => Math.min(p, STATUS[id].speed ?? 1), 1);
  // Melee moves are used from a little way off, so the move is not hidden behind its user.
  const reachOf = (id) => (MOVES[id].kind === 'hit' ? Math.max(MOVES[id].range, RULES.melee) : MOVES[id].range);

  // Any unit file can play on either side.
  function makeUnit(team, def, x, z, change = {}) {
    const stats = { ...def, ...change };
    const species = stats.dummy ? (dummy ??= dummySpecies()) : library[stats.dex];
    const scale = stats.scale ?? 1;
    const sprite = new PokemonSprite(species, scale);
    sprite.direction = team === 'hero' ? 2 : 6;
    const radius = Math.max(0.5, stats.radius ?? 0.55);
    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(radius * 3, radius * 2),
      new THREE.MeshBasicMaterial({ map: shadowTexture, transparent: true, depthWrite: false, depthTest: false }),
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.renderOrder = 3;
    scene.add(shadow, sprite.object);
    const ability = stats.robot || stats.dummy ? NO_ABILITY : ABILITIES[abilityOf(stats)];
    // What it is: tank, assassin and so on. (An enemy's `role` is its size, so this is kept apart.)
    const kind = stats.robot || stats.dummy ? null : stats.kind ?? roleOf(stats);
    const kit = PERKS[kind] ?? {};
    // A lurker stays in its pool (stats.dwell names the liquid).
    const mode = stats.dwell ? 'dwell' : stats.robot || stats.dummy ? stats.moves : mobilityOf(stats);
    const wades = stats.dwell ? [stats.dwell] : wadesOf(stats);
    const unit = {
      inGrass: false, rustleIn: 0, liquid: null, splashIn: 0, wave: null,
      team, def: stats, sprite, shadow, radius, x, z, ability, way: { mode, wades, home: stats.dwell }, lift: LIFT[mode] ?? 0,
      perch: null, low: 0, emerge: null, lurkFor: 0,
      name: stats.name, dex: stats.dex, types: stats.types, height: species.height * scale,
      role: kind, kit, haste: (stats.haste ?? 1) * (kit.haste ?? 1),
      bonus: stats.bonus ?? NO_BONUS,
      hp: stats.hp, maxHp: stats.hp, speed: stats.speed, power: stats.power,
      cooldowns: {}, cooldownMax: {}, busy: 0, animSpeed: 1, flash: 0, status: {}, statusTick: 0, guard: 0, boost: 0, fade: 1,
      destination: null, target: null, ally: null, queued: null, armed: null, motion: null, dead: false, retarget: 0, entering: false,
      stuck: 0, moving: false, said: {}, route: null, hop: null, react: null, dustIn: 0, sturdyUsed: false, bob: Math.random() * 6,
      lastMove: null, lastHurt: null, seeder: null, original: null, charging: 0, trailIn: 0, ...freshState(),
    };
    const spot = terrain()?.nearestStand(unit.way, x, z) ?? { x, z };
    unit.x = spot.x;
    unit.z = spot.z;
    unit.groundY = terrain()?.heightAt(unit.x, unit.z) ?? 0;
    return unit;
  }

  function removeUnit(u) {
    if (u.wave) { scene.remove(u.wave); u.wave.material.map.dispose(); u.wave.material.dispose(); u.wave = null; }
    scene.remove(u.sprite.object, u.shadow);
    u.sprite.dispose();
    u.shadow.geometry.dispose();
    u.shadow.material.dispose();
    events.removed(u);
  }

  const currentZone = () => game.level.zones[game.zone];

  // ---- waves: each place sends its enemies in turns -------------------------------------------
  function beginZone() {
    game.waveCount = (currentZone().waves ?? []).length;
    game.wave = 0;
    waveClock = 0;
    lull = null;
    if (game.waveCount && !game.lesson) nextWave();
  }

  function nextWave() {
    const list = currentZone().waves[game.wave];
    // Easier difficulties leave the last (smallest) of a big wave behind.
    const side = spawnWave(list.slice(0, game.difficulty.maxPerWave ?? list.length));
    game.wave++;
    waveClock = 0;
    lull = null;
    tellHomes();
    if (!game.lesson && (game.wave > 1 || list.some((raw) => ['boss', 'mini'].includes(enemyEntry(raw).role)))) {
      const lead = list.some((raw) => ['boss', 'mini'].includes(enemyEntry(raw).role));
      events.banner(`${lead ? 'A mini boss arrives' : `Wave ${game.wave} of ${game.waveCount}`} from the ${SIDE_NAMES[side]}!`);
    }
  }

  // The first time foes take to a pool or the sky in a level, say what that means.
  function tellHomes() {
    for (const e of alive(game.enemies)) {
      if (!e.perch) continue;
      const home = e.perch === 'pool' ? e.way.home : 'air';
      if (game.told.has(home)) continue;
      game.told.add(home);
      events.tip?.(home === 'air'
        ? 'Flying foes stay up high: melee only reaches them as they swoop. Ranged and Flying Pokémon can any time.'
        : `Foes lurk in the ${home}: melee cannot reach them there. Use ranged moves, or ${home === 'lava' ? 'Fire, Rock or Flying' : 'Water or Flying'} Pokémon.`);
    }
  }

  // Spots out in the pools of this field.
  const poolSpots = () => terrain()?.dwellSpots() ?? [];

  function spawnWave(list) {
    // By the roads, and never the one you came in by: the way on first, then any side trail.
    const { entry, exit, openings } = route();
    const ahead = exit ?? OPPOSITE[entry];
    const ways = Object.keys(openings).filter((side) => side !== entry).sort((a, b) => (b === ahead) - (a === ahead));
    const door = openings[ways[game.wave % ways.length]];
    const out = field().beyond?.(door) ?? 5; // as far down the road as it takes to be out of view
    const tier = game.level.tier - 1;
    const handicap = TEAM_HANDICAP[Math.min(game.heroes.length, TEAM_HANDICAP.length) - 1];
    // Intimidate: the strongest one in your team takes the edge off every enemy.
    const scare = Math.max(0, ...alive(game.heroes).map((h) => h.ability.intimidate ?? 0));
    // Who comes up out of a pool, who drops from the sky, and who walks in. The tutorial and
    // the training ground keep everyone on foot.
    const water = poolSpots();
    const liquid = water.length ? terrain().liquid : null;
    // wild Pokemon have grown into their later forms by this level and difficulty (a Crobat, not a Zubat)
    const entries = game.lesson || game.training ? list.map(enemyEntry) : list.map((raw, i) => foeOf(raw, game.level, game.difficulty, game.zone + game.wave + i));
    const homes = game.lesson || game.training ? entries.map((entry) => ({ entry, home: null }))
      : homesFor(entries, { defOf: enemyDef, liquid, areaId: game.level.areaId, limit: MAX_LURKERS[game.difficulty.id], turn: game.zone + game.wave });
    homes.forEach(({ entry, home }, i) => {
      let base = enemyDef(entry.unit);
      if (!library[base.dex]) { base = enemyDef(enemyEntry(list[i]).unit); entry = enemyEntry(list[i]); home = null; }
      if (home === 'pool') base = { ...base, ...poolKit(base, liquid) };
      const role = ROLES[entry.role];
      const change = {
        role: entry.role,
        kind: roleOf(base),
        boss: entry.role === 'boss',
        mini: entry.role === 'mini',
        scale: entry.scale ?? role.scale,
        radius: entry.radius ?? role.radius,
        hp: Math.round((entry.hp ?? base.hp * role.hp) * (1 + TIER.hp * tier) * game.difficulty.hp * handicap),
        power: (entry.power ?? base.power * role.power) * (1 + TIER.power * tier) * game.difficulty.power * handicap * (1 - scare),
        // the gentlest skills first, unless the entry names its own
        skills: entry.skills ?? [...base.skills].sort((a, b) => MOVES[a].power - MOVES[b].power).slice(0, role.skills),
        ...(home === 'pool' ? { dwell: liquid, basic: base.basic } : {}),
      };
      const lead = change.boss || change.mini;
      // In pairs down the road, out of sight; each walks to the mouth of the road, then fans out.
      const across = lead ? 0 : (i % 2 ? 0.5 : -0.5);
      const start = along(door, -(out + Math.floor(i / 2) * 1.4 + (i % 2) * 0.5), across);
      const mouth = along(door, 0.2, across);
      const spread = lead ? 0 : (i + 0.5) * (4.8 / list.length) - 2.4;
      const stand = along(door, 1.5 + (i % 2) * 0.7, spread);
      const enemy = makeUnit('enemy', base, mouth.x, mouth.z, change);
      if (home === 'pool') {
        // the spot with the most room round it
        const room = (s) => Math.min(4, ...alive(game.enemies).map((e) => distance(e, s))) + Math.random() * 0.8;
        const spot = water.map((s) => ({ s, score: room(s) })).sort((a, b) => b.score - a.score)[0].s;
        enemy.x = spot.x;
        enemy.z = spot.z;
        enemy.perch = 'pool';
      } else if (home === 'air') {
        enemy.x = THREE.MathUtils.clamp(stand.x, BOUNDS.minX + 1, BOUNDS.maxX - 1);
        enemy.z = THREE.MathUtils.clamp(stand.z, BOUNDS.minZ + 0.5, BOUNDS.maxZ - 0.5);
        enemy.perch = 'air';
        enemy.lift = SOAR;
      } else {
        enemy.x = start.x;
        enemy.z = start.z;
        enemy.entering = [mouth, terrain()?.nearestStand(enemy.way, stand.x, stand.z) ?? stand];
        enemy.sprite.face(mouth.x - start.x, mouth.z - start.z);
      }
      if (home) {
        enemy.emerge = { t: -(0.3 + i * 0.35) }; // one after another
        enemy.sprite.direction = 6;
      }
      enemy.groundY = terrain()?.heightAt(enemy.x, enemy.z) ?? 0;
      for (const move of [enemy.def.basic, ...enemy.def.skills]) {
        enemy.cooldowns[move] = 1.5 + Math.random() * 2.5 + (move === enemy.def.basic ? 0 : 2.5);
      }
      game.enemies.push(enemy);
    });
    return door.side;
  }

  function removeProps() {
    for (const prop of game.props) {
      scene.remove(prop.sprite.object);
      prop.sprite.material.map.dispose();
      prop.sprite.material.dispose();
      events.removed(prop);
    }
    game.props = [];
    terrain()?.setBlockers([]);
  }

  const blockers = () => terrain()?.setBlockers(game.props.filter((p) => !p.dead));

  // Rocks and bushes for the zone now on screen.
  function spawnProps() {
    removeProps();
    const here = field();
    for (const entry of here?.breakables ?? []) {
      const kind = BREAKABLES[entry.kind];
      // The object sprite from FireRed, at the same pixel size as everything else.
      const strip = objectStrip(kind.picture);
      const map = pixelTexture(strip.canvas);
      map.repeat.set(1 / strip.frames, 1);
      const material = new THREE.SpriteMaterial({ map, transparent: true, depthTest: false, depthWrite: false, alphaTest: 0.2 });
      const object = new THREE.Sprite(material);
      object.center.set(0.5, 0.12);
      object.scale.set(strip.size * PIXEL, strip.size * PIXEL, 1);
      scene.add(object);
      const hp = Math.round(kind.hp * (1 + 0.25 * (game.level.tier - 1)));
      game.props.push({
        team: 'prop', def: {}, name: kind.name, types: kind.types, debris: kind.debris, ability: NO_ABILITY,
        x: entry.x, z: entry.z, groundY: entry.y ?? 0, radius: kind.radius, height: 1, hp, maxHp: hp,
        status: {}, bonus: NO_BONUS, said: {}, guard: 0, flash: 0, dead: false, ...freshState(),
        sprite: { object, material }, frames: strip.frames, breaking: -1,
      });
    }
    blockers();
  }

  // Tall grass caught by fire: flames stand on it while it withers.
  function burnGrass(x, z, radius) {
    const caught = field()?.burn(x, z, radius) ?? [];
    if (caught.length) { effects.ignite(caught); events.sound?.('burn'); }
  }

  function breakProp(prop) {
    prop.dead = true;
    prop.breaking = 0; // its own breaking frames play, then it goes (see placeProp)
    effects.shatter(chest(prop), prop.debris, 3);
    events.sound?.(prop.debris === 'leaf' ? 'leaf' : 'rock');
    const [low, high] = LOOT.coins;
    const coins = Math.round((low + Math.random() * (high - low)) * (1 + 0.15 * (game.level.tier - 1)));
    events.loot(coins);
    if (!game.lesson) events.popup(head(prop), `+${coins} coins`, 'heal');
    if (!game.lesson && Math.random() < LOOT.potionChance) {
      events.supply('potion', 1);
      events.popup(head(prop).add(new THREE.Vector3(0, 0.5, 0)), 'Found a Potion!', 'heal');
    }
    events.removed(prop);
    blockers();
  }

  function clearField() {
    removeProps();
    [...game.heroes, ...game.enemies].forEach(removeUnit);
    game.heroes = [];
    game.enemies = [];
    effects.clear();
    timers = [];
    rules.reset();
  }

  // Transform: take on another Pokemon's looks, types and moves until the next place.
  // The moves are the ones that Pokemon knows at your level, not its simpler enemy set.
  function wear(u, species, def) {
    scene.remove(u.sprite.object);
    u.sprite.dispose();
    u.def = def;
    u.sprite = new PokemonSprite(species, def.scale ?? 1);
    u.sprite.direction = u.team === 'hero' ? 2 : 6;
    scene.add(u.sprite.object);
    u.types = def.types;
    u.dex = def.dex;
    u.height = species.height * (def.scale ?? 1);
    u.cooldowns = {};
    u.motion = null;
  }

  function swapForm(user, target) {
    const species = library[target.dex];
    if (!species || target.def.dummy) return;
    user.original ??= user.def;
    const { basic, from } = basicOf(target.def);
    const known = learnset(target.def).filter(({ move, level }) => level <= (user.def.level ?? 1) && move !== from && !MOVES[move].transform);
    wear(user, species, {
      ...user.def, dex: target.dex, types: target.types, basic, skills: autoSkills(known), upcoming: [],
    });
    events.popup(head(user), `Turned into ${target.name}!`, 'move skill');
    events.party();
  }

  function placeTeam(team) {
    // Front line first: Pokemon that fight up close take the forward spots.
    const ordered = [...team].sort((a, b) => MOVES[a.basic].range - MOVES[b.basic].range);
    const door = doorIn();
    const places = new Map(ordered.map((stats, i) => [stats.family ?? stats.id, i]));
    game.heroes = team.map((stats) => {
      const place = places.get(stats.family ?? stats.id);
      const home = teamSpot(door, place);
      const hero = makeUnit('hero', stats, ...home);
      hero.place = place;
      hero.home = [hero.x, hero.z];
      hero.sprite.direction = FACE[door.side];
      return hero;
    });
    game.selected = game.heroes[0];
  }

  // team: the battle stats of each chosen Pokemon, from the save (see profile.js).
  function start(level, team, difficultyId = 'easy', { lesson = null } = {}) {
    clearField();
    game.told = new Set();
    game.training = null;
    game.lesson = lesson;
    game.level = level;
    game.difficulty = DIFFICULTIES.find((d) => d.id === difficultyId) ?? DIFFICULTIES[0];
    game.zone = 0;
    events.zone(0);
    placeTeam(team);
    game.state = 'playing';
    events.party();
    spawnProps();
    beginZone();
    game.heroes.forEach((h, i) => react(h, 'hop', { wait: 0.35 + i * 0.12 }));
    if (!lesson) events.banner(level.den ? level.name : `${level.number} ${level.name}`);
  }

  // The training ground: any team, dummies that never fall, nothing is saved.
  // options: { look, dummyTypes: [[type], ...], fightBack }
  function startTraining(team, options) {
    clearField();
    game.lesson = null;
    game.level = { id: 'training', number: '', name: 'Training', look: options.look ?? 'route', step: 0, tier: 1, zones: [{ name: 'Training', waves: [], enemies: [] }] };
    game.wave = game.waveCount = 0;
    game.difficulty = DIFFICULTIES[0];
    game.zone = 0;
    game.training = { fightBack: Boolean(options.fightBack), log: [], since: game.clock };
    events.zone(0);
    placeTeam(team);
    game.state = 'playing';
    events.party();
    setDummies(options.dummyTypes ?? [['normal']]);
    events.banner('Training');
  }

  function setDummies(typesList) {
    [...game.enemies].forEach(removeUnit);
    game.enemies = typesList.map((types, i) => {
      const unit = makeUnit('enemy', ENEMIES.dummy, 3.2 + (i % 2) * 2.2, -2.6 + i * 2.6, { types, name: `Dummy (${types.join('/')})`, radius: 0.55 });
      unit.cooldowns[unit.def.basic] = 2 + i;
      return unit;
    });
  }

  function quit() {
    clearField();
    game.state = 'ready';
    game.selected = null;
    game.training = null;
    game.lesson = null;
  }

  // Your team steps in along the road it came by.
  function walkIn() {
    const door = doorIn();
    const upright = door.side === 'W' || door.side === 'E';
    const far = field().beyond?.(door) ?? 5;
    for (const h of game.heroes) {
      const across = THREE.MathUtils.clamp(upright ? h.home[1] - door.z : h.home[0] - door.x, -0.6, 0.6);
      const start = along(door, -far, across);
      h.x = start.x;
      h.z = start.z;
      h.groundY = terrain()?.heightAt(h.x, h.z) ?? 0;
      h.walk = [along(door, 0.4, across), { x: h.home[0], z: h.home[1] }];
    }
    travel = 0;
    game.state = 'entering';
  }

  // Level-ups earned in the last zone take effect here. Forms only change on the Team screen.
  function grow(hero, stats) {
    const gained = stats.hp - hero.maxHp;
    hero.def = stats;
    hero.maxHp = stats.hp;
    hero.power = stats.power;
    hero.speed = stats.speed;
    if (!hero.dead) hero.hp += Math.max(0, gained);
  }

  // Leave a cleared zone: rest, then walk off by the way on.
  function advance(team = []) {
    if (game.state !== 'cleared' || game.zone >= game.level.zones.length - 1) return; // no zone after the last

    rules.reset();
    for (const h of game.heroes) {
      if (h.original) { wear(h, library[h.original.dex], h.original); h.original = null; }
      Object.assign(h, freshState(), { seeder: null, lastHurt: null });
      h.types = h.def.types;
      const stats = team.find((s) => s.family === h.def.family);
      if (stats) grow(h, stats);
      if (h.dead) {
        h.dead = false;
        h.hp = Math.round(h.maxHp * RULES.reviveBetweenZones);
      } else {
        h.hp = Math.min(h.maxHp, Math.round(h.hp + h.maxHp * RULES.restBetweenZones));
      }
      h.status = {};
      h.cooldowns = {};
      h.destination = h.target = h.ally = h.queued = h.armed = h.route = null;
      h.busy = h.guard = h.boost = 0;
      h.motion = null;
      h.sturdyUsed = false;
      h.sprite.material.color.set('#ffffff');
    }
    [...game.enemies].forEach(removeUnit);
    game.enemies = [];
    removeProps();
    effects.clear();
    timers = [];
    const door = route().openings[route().exit];
    const far = field().beyond?.(door) ?? 5;
    game.heroes.forEach((h, i) => {
      const across = i % 2 ? 0.45 : -0.45;
      const mouth = along(door, 0.8, across);
      h.walk = [...(terrain()?.path(h.way, h, mouth) ?? [mouth]), along(door, -far, across)];
    });
    game.state = 'leaving';
    travel = 0;
    events.party();
  }

  // Walking between zones is the one time Pokemon move without an order.
  function travelStep(dt) {
    travel += dt;
    let arrived = 0;
    for (const h of game.heroes) {
      let stride = 7.5 * dt;
      while (h.walk?.length && stride > 0) {
        const goal = h.walk[0];
        const d = Math.hypot(goal.x - h.x, goal.z - h.z);
        if (d > 0.05) h.sprite.face(goal.x - h.x, goal.z - h.z);
        if (d <= stride) {
          h.x = goal.x;
          h.z = goal.z;
          stride -= d;
          h.walk.shift();
        } else {
          h.x += ((goal.x - h.x) / d) * stride;
          h.z += ((goal.z - h.z) / d) * stride;
          stride = 0;
        }
      }
      h.moving = Boolean(h.walk?.length);
      if (h.walk?.length) {
        h.sprite.play('Walk');
      } else {
        arrived++;
        if (game.state === 'entering') h.sprite.direction = FACE[route().entry];
        h.sprite.play('Idle');
      }
      h.sprite.update(dt);
    }
    const done = arrived === game.heroes.length || travel > 6;
    if (!done) return;
    travel = 0;
    if (game.state === 'leaving') {
      game.zone++;
      events.zone(game.zone);
      for (const h of game.heroes) {
        const [x, z] = teamSpot(doorIn(), h.place);
        const spot = terrain()?.nearestStand(h.way, x, z) ?? { x, z };
        h.home = [spot.x, spot.z];
      }
      spawnProps();
      walkIn();
      beginZone();
    } else {
      for (const h of game.heroes) { [h.x, h.z] = h.home; h.groundY = terrain()?.heightAt(h.x, h.z) ?? 0; }
      game.heroes.forEach((h, i) => { h.moving = false; if (!h.dead) react(h, 'land', { wait: i * 0.06 }); });
      game.state = 'playing';
      if (game.lesson) return;
      const boss = game.enemies.some((e) => e.def.boss);
      events.banner(boss ? 'Boss ahead!' : `Zone ${game.zone + 1} of ${game.level.zones.length}`);
    }
  }

  // ---- damage, status and healing ----------------------------------------

  // Say each thing about a target at most once a second, so it stays readable.
  function say(unit, text, kind) {
    const now = game.clock;
    if (now - (unit.said[text] ?? -9) < 1) return;
    unit.said[text] = now;
    events.popup(head(unit), text, kind);
  }

  function inflict(target, status) {
    if (!status || target.dead || target.team === 'prop' || Math.random() > (status.chance ?? 1)) return;
    const info = STATUS[status.id];
    if (target.def.dummy) { say(target, `${info.label}!`, 'status'); return; }
    if (rules.screens(target.team).safeguard > 0 && status.id !== 'flinch') { say(target, 'Safeguard!', 'status'); return; }
    if (target.ability.noStatus?.includes(status.id)) { say(target, target.ability.name, 'status'); return; }
    // Bosses shake off sleep and freeze much sooner.
    const seconds = status.seconds * (info.stop && (target.def.boss || target.def.mini) ? 0.4 : 1) * (status.id === 'perish' ? 1 : target.ability.shortStatus ?? 1);
    if (!(target.status[status.id] > 0)) events.popup(head(target), `${info.label}!`, 'status');
    target.status[status.id] = Math.max(target.status[status.id] ?? 0, seconds);
    if (info.stop) target.busy = 0;
  }

  // Physical moves go from Attack against Defense, special ones from Sp. Atk against Sp. Def: a
  // Pokemon hits hardest with its better side, and each side of its guard counts separately.
  const sideFactor = (attacker, target, move) => attackFactor(attacker.dex, move.special)
    * (target.team === 'prop' ? 1 : guardFactor(target.dex, move.special));

  // What the two roles do to a hit (classes.js, PERKS).
  function roleFactor(attacker, target, move) {
    const mine = attacker.kit ?? {};
    const theirs = target.kit ?? {};
    let k = (mine.dealt ?? 1) * ((move.special ? mine.special : mine.physical) ?? 1) * (theirs.taken ?? 1);
    if (mine.finish && target.team !== 'prop' && target.hp < target.maxHp / 2) k *= 1 + mine.finish;
    // a tank that is calling the enemy to itself braces harder still
    if (target.role === 'tank' && target.flags.taunt > 0) k *= RULES.tankTaunting;
    return k;
  }
  // The roles' effects (classFx.js). A repeat on the same Pokemon waits until the last one has been seen.
  function roleShow(on, kind, seconds, at, options) {
    on.shownAt ??= {};
    if (game.clock - (on.shownAt[kind] ?? -Infinity) < seconds) return;
    on.shownAt[kind] = game.clock;
    effects.roles.show(kind, at, options);
  }
  const feet = (u) => new THREE.Vector3(u.x, groundOf(u), u.z);
  // life drawn out of the one struck, back to the bruiser (the picture faces the camera, which looks down)
  function drainFrom(user, target) {
    const from = chest(user);
    const gap = chest(target).sub(from);
    const up = (gap.y * 0.65 - gap.z * 0.76) / PIXEL;
    roleShow(user, 'drain', 0.6, from, { flip: gap.x < 0, length: Math.round(Math.max(24, Math.min(90, Math.abs(gap.x) / PIXEL))), over: 30, rise: Math.round(-Math.max(-50, Math.min(50, up))) });
  }
  const healing = (user, move) => move.power * user.power * (user.def.mend ?? 1) * (user.kit.heal ?? 1) * (1 + (user.ability.heal ?? 0));

  // A Pokemon with no order of its own turns on the first enemy that attacks it.
  function fightBack(victim, attacker) {
    if (victim.team !== 'hero' || attacker.team !== 'enemy' || attacker.dead) return;
    // no use turning on something its attack cannot reach in a pool
    if (attacker.perch === 'pool' && outOfReach(victim, attacker, MOVES[victim.def.basic])) return;
    if (victim.target && !victim.target.dead) return;
    if (victim.destination || victim.queued || victim.armed || (victim.ally && !victim.ally.dead) || victim.autoHeal) return;
    victim.target = attacker;
  }

  function damage(attacker, target, move) {
    if (target.dead || game.state !== 'playing') return;
    if (target.emerge) return; // not out yet
    if (target.hidden) { say(target, 'Underground!', 'immune'); return; }
    const far = outOfReach(attacker, target, move);
    if (far) { say(target, far, 'immune'); return; }
    target.lurkFor = 0;
    if (target.team !== 'prop' && target.team !== attacker.team) {
      fightBack(target, attacker);
      if (target.flags.guarded > 0 && !move.pierce) { say(target, 'Protected!', 'immune'); return; }
    }
    if (rules.misses(attacker, target, move)) {
      say(target, 'Missed!', 'immune');
      if (move.crash) hurt(attacker, attacker.maxHp * move.crash);
      return;
    }
    const guard = target.ability;
    // A young Pokemon may have no other attack, so if the one it repeats cannot touch this foe
    // it still gets a weak hit in, like Struggle in the games.
    const struggle = attacker.team === 'hero' && move === MOVES[attacker.def.basic] && move.power > 0
      && (guard.immune?.includes(move.type) || effectiveness(move.type, target.types) === 0);
    // Immunities from abilities first: Levitate, Water Absorb and the like.
    if (!struggle && guard.immune?.includes(move.type)) {
      if (guard.absorb) heal(target, target.maxHp * guard.absorb);
      say(target, guard.name, 'immune');
      return;
    }
    const multiplier = struggle ? STRUGGLE : effectiveness(move.type, target.types);
    const result = struggle ? null : verdict(multiplier);
    if (struggle) say(target, 'Struggle!', 'status');
    // Moves that only do something to the target ignore type immunity, except electric ones.
    if (multiplier === 0 && (move.power > 0 || move.type === 'electric')) { say(target, result.text, 'immune'); return; }

    let dealt = 0;
    if (move.power > 0) {
      const skill = attacker.ability;
      const fixed = rules.fixedDamage(attacker, target, move);
      if (fixed === 0) { say(target, move.ohko ? 'Missed!' : 'No effect', 'immune'); return; }
      const sneaky = attacker.kit?.crit ?? 0;
      const critical = fixed === null && Math.random() < RULES.critChance + attacker.bonus.crit + (skill.crit ?? 0) + sneaky + rules.criticalBonus(attacker, move);
      // the type matchup counts for more on harder difficulties (battle.js, typeSwing)
      const typed = struggle ? multiplier : swing(multiplier, game.difficulty);
      let amount = move.power * attacker.power * typed * (0.9 + Math.random() * 0.2) * rules.scale(attacker, target, move);
      if (!struggle && attacker.types?.includes(move.type)) amount *= SAME_TYPE; // a move of its own type
      if (critical) amount *= Math.max(skill.critPower ?? RULES.critBonus, attacker.kit?.critPower ?? 0);
      amount *= sideFactor(attacker, target, move) * roleFactor(attacker, target, move);
      if (attacker.boost > 0) amount *= 1.4;
      if (skill.pinch && move.type === skill.pinch.type && attacker.hp < attacker.maxHp / 3) amount *= 1 + skill.pinch.power;
      if (skill.weakBoost && move.power <= skill.weakBoost.below) amount *= 1 + skill.weakBoost.power;
      if (skill.sameType && attacker.types?.includes(move.type)) amount *= 1 + skill.sameType;
      if (skill.guts && Object.keys(attacker.status).length) amount *= 1 + skill.guts;
      if (attacker.groundY > target.groundY + 0.3 && move.kind !== 'hit') amount *= RULES.highGround; // firing down from a ledge
      if (target.guard > 0) amount *= 0.45;
      amount *= 1 - target.bonus.defense - (guard.defense ?? 0);
      amount *= guard.resist?.[move.type] ?? 1;
      if (target.inGrass) amount *= GRASS.damage;
      amount = Math.max(1, Math.round(fixed ?? amount));
      if (guard.sturdy && !target.sturdyUsed && target.hp === target.maxHp && amount >= target.hp) {
        amount = target.hp - 1;
        target.sturdyUsed = true;
        say(target, 'Sturdy!', 'status');
      }
      if (move.spare || target.flags.endure > 0) amount = Math.max(0, Math.min(amount, target.hp - 1));
      amount = Math.round(rules.absorb(target, amount));
      dealt = Math.min(amount, target.hp);
      if (dealt > 0 && target.team !== 'prop') {
        // an assassin finishing off the hurt, and a tank bracing while it draws the enemy
        if (attacker.kit?.finish && target.hp < target.maxHp / 2) roleShow(target, 'finish', 0.8, chest(target), { flip: attacker.x > target.x });
        if (target.role === 'tank' && target.flags.taunt > 0) roleShow(target, 'brace', 1.1, feet(target), { flip: attacker.x < target.x });
      }
      target.hp = Math.max(0, target.hp - amount);
      target.flash = 0.14;
      if (target.team !== 'prop') {
        const gap = distance(attacker, target) || 1;
        react(target, 'hit', { away: [(target.x - attacker.x) / gap, (target.z - attacker.z) / gap] });
      }
      effects.impact(chest(target), multiplier, critical);
      events.sound?.('hit', { multiplier, critical });
      if (critical || (multiplier > 1 && move.power >= 30)) events.shake();
      for (const id of Object.keys(target.status)) if (STATUS[id].wakes) delete target.status[id];

      const side = target.team === 'hero' ? ' ally' : '';
      events.popup(head(target), `-${amount}`, `dmg${side}${result ? ` ${result.kind}` : ''}${critical ? ' crit' : ''}`);
      if (result) say(target, result.text, result.kind);
      if (critical) say(target, 'Critical hit!', 'critical');
      const drain = (move.drain ?? 0) + attacker.bonus.drain + (move.kind === 'hit' ? attacker.kit?.drain ?? 0 : 0);
      const hurt = attacker.hp < attacker.maxHp;
      if (drain && !attacker.dead) heal(attacker, amount * drain);
      // shown only when a bruiser gets something back by it
      if (move.kind === 'hit' && attacker.kit?.drain && !attacker.dead && target.team !== 'prop' && hurt) drainFrom(attacker, target);
      events.hit?.({ attacker, target, move, amount, multiplier, critical });
    }
    // Touching some Pokemon has a price.
    if (move.kind === 'hit' && guard.contact && !attacker.dead && Math.random() < guard.contact.chance) {
      inflict(attacker, { id: guard.contact.status, seconds: 3, chance: 1 });
      say(target, guard.name, 'status');
    }
    if (target.team === 'prop') {
      if (target.hp === 0) breakProp(target);
      return;
    }
    inflict(target, move.status);
    if (move.status?.id === 'seed') target.seeder = attacker;
    rules.landed(attacker, target, move, dealt);
    if (target.def.dummy) {
      if (target.hp === 0) { target.hp = target.maxHp; say(target, 'Reset', 'heal'); }
      return;
    }
    if (target.dead) return;
    // In the tutorial nobody of yours falls, and an enemy stays until its lesson is over.
    if (target.hp === 0 && game.lesson && (target.team === 'hero' || game.lesson.keep)) target.hp = 1;
    if (target.hp === 0) knockOut(target, attacker);
  }

  // Damage that no attack deals: recoil, costs, weather, confusion and the like.
  function hurt(u, amount, fatal = false) {
    const lost = Math.max(1, Math.round(amount));
    if (u.dead || u.team === 'prop') return;
    events.popup(head(u), `-${lost}`, 'status');
    if (u.def.dummy) return;
    u.hp = Math.max(0, u.hp - lost);
    if (u.hp === 0 && !fatal && u.flags.endure > 0) u.hp = 1;
    if (u.hp === 0 && game.lesson && (u.team === 'hero' || game.lesson.keep)) u.hp = 1;
    if (u.hp === 0) knockOut(u);
  }

  function knockOut(u, by = null) {
    if (u.dead) return;
    u.hp = 0;
    u.dead = true;
    u.busy = 0;
    u.motion = null;
    u.destination = u.target = u.ally = u.queued = u.armed = null;
    u.moving = false;
    u.guard = u.boost = 0;
    u.status = {};
    u.sprite.material.color.set('#ffffff');
    u.sprite.play(u.team === 'hero' ? 'Sleep' : 'Hurt', true);
    react(u, 'fall', { away: u.react?.away ?? [u.team === 'hero' ? -1 : 1, 0] });
    events.sound?.('faint');
    if (u.team === 'hero' && game.selected === u) game.selected = alive(game.heroes)[0] ?? u;
    rules.fell(u, by);
  }

  function heal(u, amount) {
    if (u.dead) return;
    const gained = Math.round(Math.min(amount, u.maxHp - u.hp));
    if (gained <= 0) return;
    u.hp += gained;
    events.popup(head(u), `+${gained}`, 'heal');
    events.sound?.('heal');
  }

  // Uses a potion (or a revive) from the bag on one of your Pokemon. Returns whether it worked.
  function useSupply(hero, kind) {
    const supply = SUPPLIES[kind];
    if (!supply || !hero || game.state !== 'playing') return false;
    if (supply.revive ? !hero.dead : hero.dead) { say(hero, supply.revive ? 'Not fainted' : 'Fainted', 'status'); return false; }
    if (!supply.revive && hero.hp >= hero.maxHp) { say(hero, 'HP is full', 'status'); return false; }
    if (!events.takeSupply(kind)) return false;
    if (supply.revive) {
      hero.dead = false;
      hero.hp = Math.max(1, Math.round(hero.maxHp * supply.revive));
      hero.status = {};
      hero.busy = 0;
      hero.motion = null;
      hero.sprite.play('Idle', true);
      hero.sprite.material.color.set('#ffffff');
      events.popup(head(hero), 'Revived!', 'heal');
    } else {
      heal(hero, hero.maxHp * supply.heal);
    }
    effects.run(MOVES.healPulse.fx, { from: head(hero), to: () => chest(hero), onImpact: () => {} });
    return true;
  }

  // ---- warned moves: a red shape on the floor, then the hit --------------------

  // Who stands inside a warned shape right now.
  function inside(shape, unit) {
    const dx = unit.x - shape.x;
    const dz = unit.z - shape.z;
    const d = Math.hypot(dx, dz);
    if (shape.shape === 'ring') return d <= shape.radius + unit.radius * 0.5 && d >= shape.inner - unit.radius * 0.5;
    if (shape.shape === 'line') {
      const along = dx * shape.dirX + dz * shape.dirZ;
      const across = Math.abs(dx * shape.dirZ - dz * shape.dirX);
      return along > -unit.radius && along < shape.length + unit.radius && across < shape.width / 2 + unit.radius * 0.6;
    }
    if (shape.shape === 'cone') {
      if (d > shape.length + unit.radius * 0.5) return false;
      const angle = Math.acos(Math.max(-1, Math.min(1, (dx * shape.dirX + dz * shape.dirZ) / (d || 1))));
      return d < unit.radius || angle <= (shape.angle * Math.PI) / 360;
    }
    return d <= shape.radius + unit.radius * 0.4;
  }

  // An enemy's skill (not its basic attack) is shown as a red shape first, whatever kind of move
  // it is, and hits whoever is still inside when it fills.
  const isTelegraphed = (user, id) => user.team === 'enemy' && !user.def.dummy && id !== user.def.basic
    && ['hit', 'shot', 'line', 'blast', 'nova'].includes(MOVES[id].kind);

  // The blow at the end of a charge.
  function strikePose(user) {
    const name = ['Attack', 'Shoot', 'Idle'].find((anim) => user.sprite.species.anims[anim]);
    if (user.dead || stopped(user)) return;
    user.sprite.play(name, true);
    user.animSpeed = user.sprite.species.anims[name].length / STRIKE;
  }

  function telegraph(user, move, target, play, hit) {
    const aim = target && !target.dead ? target : nearest(user, foesOf(user));
    if (!aim) return;
    const d = distance(user, aim) || 1;
    const dirX = (aim.x - user.x) / d;
    const dirZ = (aim.z - user.z) / d;
    let shape;
    if (move.kind === 'line') shape = { shape: 'line', x: user.x, z: user.z, dirX, dirZ, length: move.range + user.radius, width: Math.max(1.3, move.width * 2) };
    else if (move.kind === 'shot') shape = { shape: 'line', x: user.x, z: user.z, dirX, dirZ, length: Math.min(move.range + (user.perch === 'pool' ? 3.5 : 0), 9) + user.radius, width: 1.3 };
    else if (move.kind === 'nova') shape = { shape: 'circle', x: user.x, z: user.z, radius: move.radius };
    else if (move.kind === 'blast') shape = { shape: 'circle', x: aim.x, z: aim.z, radius: move.radius };
    else shape = { shape: 'circle', x: aim.x, z: aim.z, radius: 1.15 }; // a melee skill
    shape.y = terrain()?.heightAt(shape.x, shape.z) ?? 0;
    effects.warn(shape, move.kind === 'hit' ? PACE.warnMelee : PACE.warn, () => {
      if (user.dead || game.state !== 'playing') return;
      strikePose(user);
      events.sound?.('cast', { move, enemy: user.team !== 'hero' });
      const land = () => {
        const caught = victimsOf(user, move).filter((foe) => inside(shape, foe));
        caught.forEach(hit);
        events.landed?.(caught.some((foe) => foe.team === 'hero'));
      };
      if (move.type === 'fire') burnGrass(shape.x, shape.z, shape.radius ?? 1.2);
      const centre = new THREE.Vector3(shape.x, shape.y + 0.6, shape.z);
      if (shape.shape === 'line') {
        const end = new THREE.Vector3(user.x + dirX * shape.length, groundOf(user) + 0.6, user.z + dirZ * shape.length);
        play({ from: chest(user), end, onImpact: land });
      } else if (move.kind === 'nova') {
        play({ from: chest(user), to: chest(user), radius: move.radius, onImpact: land });
      } else {
        play({ from: chest(user), to: centre, radius: shape.radius, onImpact: land });
      }
    });
  }

  function warned(user, move, target, play, hit) {
    const kind = move.shape ?? 'circle';
    const aim = target ?? nearest(user, foesOf(user)) ?? { x: user.x + (user.team === 'hero' ? 1 : -1), z: user.z };
    const d = distance(user, aim) || 1;
    const dirX = (aim.x - user.x) / d;
    const dirZ = (aim.z - user.z) / d;
    let shapes;
    if (kind === 'circle' && (move.everyone || move.at !== 'self')) {
      const victims = move.everyone ? foesOf(user).filter((f) => f.team !== 'prop') : [aim];
      shapes = victims.map((v) => ({ shape: 'circle', x: v.x, z: v.z, radius: move.radius }));
    } else {
      shapes = [{ shape: kind, x: user.x, z: user.z, radius: move.radius ?? 1, inner: move.inner ?? 0, length: move.length ?? 0, width: move.width ?? 1, angle: move.angle ?? 60, dirX, dirZ }];
    }
    for (const shape of shapes) {
      shape.y = terrain()?.heightAt(shape.x, shape.z) ?? 0;
      effects.warn(shape, move.delay * PACE.warnedStretch, () => {
        if (user.dead || game.state !== 'playing') return;
        if (user.team === 'enemy') strikePose(user);
        events.sound?.('cast', { move, enemy: user.team !== 'hero' });
        const land = () => victimsOf(user, move).filter((foe) => inside(shape, foe)).forEach(hit);
        const centre = new THREE.Vector3(shape.x, shape.y + 0.6, shape.z);
        if (shape.shape === 'line' || shape.shape === 'cone') {
          // bursts along the beam or across the cone, landing once
          const points = shape.shape === 'line'
            ? [0.2, 0.45, 0.7, 0.95].map((k) => [shape.dirX * shape.length * k, shape.dirZ * shape.length * k])
            : [[0.45, 0], [0.75, -0.6], [0.75, 0.6], [1, 0]].map(([k, turn]) => {
              const a = Math.atan2(shape.dirZ, shape.dirX) + turn * (shape.angle * Math.PI) / 360;
              return [Math.cos(a) * shape.length * k, Math.sin(a) * shape.length * k];
            });
          points.forEach(([ox, oz], i) => play({ from: centre, to: centre.clone().add(new THREE.Vector3(ox, 0, oz)), onImpact: i ? () => {} : land }));
        } else {
          play({ from: centre, to: centre, radius: shape.radius, onImpact: land });
        }
      });
    }
  }

  // ---- moves -------------------------------------------------------------

  function perform(user, id, target) {
    const move = MOVES[id];
    const why = rules.blocked(user, move, target && !target.dead ? target : null);
    if (why) { say(user, why, 'status'); return; }
    events.sound?.(isTelegraphed(user, id) ? 'warn' : 'cast', { move, enemy: user.team !== 'hero' });
    const from = chest(user);
    const aim = target ? () => chest(target) : null;
    const hit = (u) => damage(user, u, move);
    const play = (context) => effects.run(move.fx, { shake: events.shake, speed: user.team === 'enemy' ? PACE.enemyShot : PACE.heroShot, ...context });
    if (isTelegraphed(user, id)) { telegraph(user, move, target, play, hit); return; }
    // Fire sets tall grass alight where it lands, taking the cover away.
    const scorch = (spots, radius) => {
      if (move.type !== 'fire') return;
      timers.push({ left: 0.35, run: () => spots.forEach((spot) => burnGrass(spot.x, spot.z, radius)) });
    };
    if (target && move.kind !== 'line' && move.kind !== 'warned') scorch([{ x: target.x, z: target.z }], move.radius ?? 1);
    const within = (spot, radius) => () => victimsOf(user, move).filter((foe) => distance(foe, spot) < radius + foe.radius).forEach(hit);

    if (move.borrow) { rules.borrow(user, move, target); rules.used(user, move); return; }
    if (move.wakes) [...game.heroes, ...game.enemies].forEach((u) => { delete u.status.sleep; });

    if (move.kind === 'hit' || move.kind === 'shot') {
      if (!target || target.dead) return;
      const strike = () => { if (!target.dead) play({ from: chest(user), to: aim, onImpact: () => hit(target) }); };
      if (move.later) {
        say(target, `${move.name} is coming`, 'status');
        timers.push({ left: move.later, run: strike });
      } else strike();
      if (move.times) {
        const [low, high] = move.times;
        const count = low + Math.floor(Math.random() * (high - low + 1));
        for (let i = 1; i < count; i++) timers.push({ left: (i * PACE.hitGap) / quickness(user), run: strike });
      }
    } else if (move.kind === 'self') {
      play({ follow: () => chest(user), duration: 0.8, onImpact: () => rules.onSelf(user, move) });
    } else if (move.kind === 'party') {
      friendsOf(user).forEach((friend, i) => play({ follow: () => chest(friend), duration: 0.8, onImpact: i ? () => {} : () => rules.onParty(user, move) }));
    } else if (move.kind === 'foes') {
      effects.run({ ring: move.fx.ring }, { from, radius: move.radius, onImpact: () => {} });
      foesOf(user).filter((foe) => foe.team !== 'prop' && distance(foe, user) < move.radius + foe.radius)
        .forEach((foe) => effects.run({ hit: move.fx.hit }, { to: () => chest(foe), onImpact: () => rules.onFoe(user, move, foe) }));
    } else if (move.kind === 'line') {
      const d = distance(user, target) || 1;
      const dx = (target.x - user.x) / d;
      const dz = (target.z - user.z) / d;
      const reach = move.range + user.radius;
      const end = new THREE.Vector3(user.x + dx * reach, 0.6 + groundOf(user), user.z + dz * reach);
      scorch([0.35, 0.65, 0.95].map((k) => ({ x: user.x + dx * reach * k, z: user.z + dz * reach * k })), move.width);
      play({
        from, end, onImpact: () => victimsOf(user, move).forEach((foe) => {
          const along = (foe.x - user.x) * dx + (foe.z - user.z) * dz;
          const across = Math.abs((foe.x - user.x) * dz - (foe.z - user.z) * dx);
          if (along > 0 && along < reach + foe.radius && across < move.width + foe.radius) hit(foe);
        }),
      });
    } else if (move.kind === 'blast') {
      const spot = { x: target.x, z: target.z };
      play({ from, to: chest(target), radius: move.radius, onImpact: within(spot, move.radius) });
    } else if (move.kind === 'nova') {
      play({ from, to: from, radius: move.radius, onImpact: within({ x: user.x, z: user.z }, move.radius) });
      scorch([{ x: user.x, z: user.z }], move.radius);
    } else if (move.kind === 'warned') {
      warned(user, move, target && !target.dead ? target : null, play, hit);
    } else if (move.kind === 'guard' || move.kind === 'boost') {
      play({ follow: () => chest(user), duration: move.duration, onImpact: () => { user[move.kind] = move.duration; } });
    } else if (move.kind === 'heal') {
      // The chosen friend if there is one, otherwise whoever is hurt the most.
      const chosen = target && target.team === user.team && !target.dead ? target : null;
      const patient = chosen ?? friendsOf(user).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
      const amount = healing(user, move);
      if (patient) play({ from, to: () => chest(patient), onImpact: () => heal(patient, amount) });
    } else if (move.kind === 'healAll') {
      const patients = friendsOf(user);
      const amount = healing(user, move);
      play({ targets: patients.map(chest), onImpact: () => patients.forEach((p) => heal(p, amount)) });
    }
    rules.used(user, move);
  }

  // How long an enemy's red shape takes to fill for this move (0: it does not warn).
  function warnTime(user, id) {
    const move = MOVES[id];
    if (user.team !== 'enemy' || user.def.dummy) return 0;
    if (isTelegraphed(user, id)) return move.kind === 'hit' ? PACE.warnMelee : PACE.warn;
    return move.kind === 'warned' ? move.delay * PACE.warnedStretch : 0;
  }

  function dashTo(user, target, behind) {
    if (held(user) || gap(user, target) <= RULES.melee) return;
    const d = distance(user, target) || 1;
    const reach = (target.radius + user.radius + RULES.foeGap) * (behind ? -1 : 1);
    const want = clampToRoom(target.x + ((user.x - target.x) / d) * reach, target.z + ((user.z - target.z) / d) * reach);
    const spot = terrain()?.nearestStand(user.way, want.x, want.z) ?? want;
    for (const at of [{ x: user.x, z: user.z, y: groundOf(user) }, { ...spot, y: terrain()?.heightAt(spot.x, spot.z) ?? 0 }]) {
      effects.run({ hit: [{ a: 'puff', s: 0.9 }] }, { to: () => new THREE.Vector3(at.x, at.y + 0.5, at.z), onImpact: () => {} });
    }
    user.x = spot.x;
    user.z = spot.z;
    user.groundY = terrain()?.heightAt(spot.x, spot.z) ?? 0;
    user.route = user.slot = null;
    user.lastX = undefined; // a leap, not a step: ledges and water do not stop it
  }

  function cast(user, id, target) {
    const move = MOVES[id];
    // (An enemy's dash that warns first stays a warned strike: it does not move.)
    if (move.dash && target && !target.dead && target.team !== user.team && !warnTime(user, id)) dashTo(user, target, id === 'shadowSneak');
    if (target) user.sprite.face(target.x - user.x, target.z - user.z);
    // A telegraphed skill is a wind-up where the body stays put while the red shape fills.
    const telegraphed = isTelegraphed(user, id);
    const warning = warnTime(user, id);
    const wanted = warning ? 'Charge' : move.kind === 'hit' ? 'Attack' : move.kind === 'shot' || move.kind === 'line' ? 'Shoot' : 'Charge';
    // Some Pokemon have no sprite sheet for every action.
    const animation = [wanted, 'Charge', 'Attack', 'Shoot', 'Idle'].find((name) => user.sprite.species.anims[name]);
    user.sprite.play(animation, true);
    const anim = user.sprite.species.anims[animation];
    const haste = THREE.MathUtils.clamp(quickness(user), 0.6, 1.6);
    const base = MOTIONS[telegraphed ? 'brace' : move.motion];
    const motion = { ...base, time: (base.time * PACE.actionTime * (move.quick && !telegraphed ? 0.6 : 1)) / haste };
    const windup = ((!telegraphed && move.windup) || 0) / haste; // a pause to gather strength first
    // Contact effects take a moment to land, so start them just before the body arrives.
    const lead = move.kind === 'hit' ? 0.12 : 0;
    const fires = telegraphed ? 0.1 : Math.max(0.01, motion.hit * motion.time - lead) + windup;
    // An enemy that warns is charging: it keeps still, and is not shoved, until the shape is full.
    user.charging = warning ? fires + warning : 0;
    user.busy = warning ? Math.max(motion.time + windup, user.charging + STRIKE) : motion.time + windup;
    user.animSpeed = anim.length / (user.charging || motion.time + windup);
    user.motion = { ...motion, t: -windup, target: target ?? null, home: user.sprite.direction };
    if (!move.borrow) user.lastMove = id;
    // attacking brings a flying foe down within reach for a while
    if (user.perch === 'air') user.low = user.busy + SWOOP_SECONDS[user.def.role ?? 'small'];
    const rest = user.team === 'enemy' && !user.def.dummy ? (id === user.def.basic ? RULES.enemyBasicRest : RULES.enemyRest[user.def.role ?? 'small']) : 1;
    user.cooldowns[id] = move.cooldown * PACE.cooldown * (1 - user.bonus.cooldown) * rest;
    user.cooldownMax[id] = user.cooldowns[id]; // for the recharge circle
    timers.push({ left: fires, run: () => { if (!user.dead && (!stopped(user) || move.whileAsleep)) perform(user, id, target); } });
    const loud = user.team === 'enemy' ? telegraphed || move.kind === 'warned' || user.def.boss : user.def.basic !== id && user.def.healer !== id;
    events.popup(head(user), move.name, loud ? 'move skill' : 'move');
  }

  // ---- commands from the player -----------------------------------------

  function select(hero) {
    if (!hero.dead) game.selected = hero;
  }

  const clampToRoom = (x, z) => ({
    x: THREE.MathUtils.clamp(x, BOUNDS.minX, BOUNDS.maxX),
    z: THREE.MathUtils.clamp(z, BOUNDS.minZ, BOUNDS.maxZ),
  });

  // Your Pokemon only ever move because of one of the orders below.
  function moveTo(hero, x, z) {
    if (hero.dead || game.state !== 'playing') return;
    const spot = clampToRoom(x, z);
    hero.destination = terrain()?.nearestStand(hero.way, spot.x, spot.z) ?? spot;
    hero.target = hero.ally = hero.queued = hero.armed = hero.route = null;
    hero.stuck = 0;
    hero.lastGap = undefined;
    acknowledge(hero);
  }

  function acknowledge(hero) {
    if (hero.busy <= 0 && !hero.react) react(hero, 'hop');
  }

  function attack(hero, enemy) {
    if (hero.dead || enemy.dead || game.state !== 'playing') return;
    hero.target = enemy;
    hero.destination = hero.ally = hero.route = null;
    hero.autoHeal = false;
    acknowledge(hero);
    const chosen = hero.armed;
    hero.armed = null;
    hero.queued = null;
    if (chosen) order(hero, chosen, enemy);
  }

  // Healers only: keep this friend healthy.
  function assist(hero, friend) {
    if (!hero.def.healer || hero.dead || friend.dead || game.state !== 'playing') return;
    hero.ally = friend;
    hero.autoHeal = false;
    hero.target = hero.destination = hero.queued = hero.armed = hero.route = null;
    acknowledge(hero);
  }

  // Healers only: look after whoever needs it most, without being told each time.
  function autoAssist(hero) {
    if (!hero.def.healer || hero.dead || game.state !== 'playing') return;
    hero.autoHeal = true;
    hero.ally = hero.target = hero.destination = hero.queued = hero.armed = hero.route = null;
    acknowledge(hero);
  }

  // The friend most in need, staying with the one it has unless another is clearly worse off.
  function neediest(u) {
    const share = (f) => f.hp / f.maxHp;
    const worst = friendsOf(u).filter((f) => share(f) < 1).sort((a, b) => share(a) - share(b))[0];
    if (!worst) return u.ally;
    return u.ally && !u.ally.dead && share(u.ally) < 1 && share(u.ally) <= share(worst) + 0.15 ? u.ally : worst;
  }

  // The skill to use next. It gets its moment on screen right now, as you choose it, not later
  // when the Pokemon has walked up and the move goes off. (The move it repeats by itself has none.)
  function order(hero, id, target) {
    const fresh = hero.queued?.id !== id || hero.queued?.target !== target;
    hero.queued = { id, target };
    if (fresh && id !== hero.def.basic && id !== hero.def.healer) events.focus?.(hero, target);
  }

  // Attack moves need an enemy you chose; without one the move waits for you to pick it.
  function useSkill(hero, index) {
    const id = hero.def.skills[index];
    if (game.state !== 'playing' || hero.dead || !id) return;
    if (hero.cooldowns[id] > 0) { say(hero, `${MOVES[id].name}: ${Math.ceil(hero.cooldowns[id])}s to go`, 'status'); return; }
    if (hero.status.disable > 0) { say(hero, 'Its skills are sealed!', 'status'); return; }
    if (SELF_KINDS.has(MOVES[id].kind)) {
      hero.armed = null;
      order(hero, id, MOVES[id].kind === 'heal' ? hero.ally : null);
    } else if (hero.target && !hero.target.dead) {
      hero.destination = hero.armed = null;
      order(hero, id, hero.target);
    } else {
      hero.armed = hero.armed === id ? null : id;
    }
  }

  function disarm() {
    game.heroes.forEach((h) => { h.armed = null; });
  }

  // Where a hero would stand to use a move on a target: stays put if already in reach.
  function standFor(hero, target, moveId) {
    const reach = reachOf(moveId) + hero.radius + target.radius;
    const d = distance(hero, target);
    // Moves on yourself or your whole side need no walking, unless aimed at a friend.
    if (d <= reach || (SELF_KINDS.has(MOVES[moveId].kind) && target.team !== hero.team)) return { x: hero.x, z: hero.z };
    const keep = (reach - 0.05) / d;
    return clampToRoom(target.x + (hero.x - target.x) * keep, target.z + (hero.z - target.z) * keep);
  }

  // The current order, for drawing: where the hero is heading and whom it is after.
  function plan(hero) {
    if (hero.dead) return null;
    if (hero.ally && !hero.ally.dead && !hero.queued?.target) {
      const friend = hero.ally;
      return { stand: friend === hero ? { x: hero.x, z: hero.z } : standFor(hero, friend, hero.def.healer), target: friend, friendly: true };
    }
    const target = hero.queued?.target ?? hero.target;
    if (target && !target.dead) return { stand: standFor(hero, target, hero.queued?.id ?? hero.def.basic), target };
    return hero.destination ? { stand: hero.destination, target: null } : null;
  }

  // ---- behaviour ----------------------------------------------------------

  // One step along the way to `to`, going round ledges, water and rocks. False once there,
  // or once as near as this Pokemon can get.
  function walk(u, to, dt) {
    if (distance(u, to) < 0.08 || held(u)) return false;
    const map = terrain();
    const old = u.route;
    if (!old || Math.hypot(old.gx - to.x, old.gz - to.z) > 0.6 || (old.age += dt) > 0.8 || !old.points.length) {
      u.route = { gx: to.x, gz: to.z, age: 0, points: map ? map.path(u.way, u, { x: to.x, z: to.z }) : [{ x: to.x, z: to.z }] };
    }
    const points = u.route.points;
    while (points.length > 1 && Math.hypot(points[0].x - u.x, points[0].z - u.z) < 0.15) points.shift();
    const next = points[0];
    if (!next) return false;
    const d = Math.hypot(next.x - u.x, next.z - u.z);
    if (d < 0.06) return false;
    const step = Math.min(d, u.speed * (u.kit.walk ?? 1) * pace(u) * dt * (u.team === 'hero' ? RULES.heroSpeed : 1));
    const dx = (next.x - u.x) / d;
    const dz = (next.z - u.z) / d;
    u.sprite.face(dx, dz);
    u.x += dx * step;
    u.z += dz * step;
    return true;
  }

  // Where to stand to attack a target. Attackers of the same target take places round it, so they
  // do not pile onto one spot and hide each other.
  function slotPoint(u, target, id) {
    let slot = u.slot;
    if (!slot || slot.target !== target || slot.id !== id) {
      const others = (u.team === 'hero' ? game.heroes : game.enemies).filter((a) => a !== u && !a.dead && a.slot?.target === target).length;
      const side = Math.atan2(u.z - target.z, u.x - target.x);
      slot = u.slot = { target, id, angle: side + [0, 0.85, -0.85, 1.7, -1.7][others % 5] };
    }
    const reach = reachOf(id) + u.radius + target.radius - 0.35; // a little inside its range
    return { x: target.x + Math.cos(slot.angle) * reach, z: target.z + Math.sin(slot.angle) * reach };
  }

  // One step towards that place, or straight at the target if the place cannot be reached.
  function goTo(u, target, id, dt) {
    const spot = slotPoint(u, target, id);
    if (distance(u, spot) < 0.12) return walk(u, target, dt); // at its place but still a hair short
    return walk(u, spot, dt) || walk(u, target, dt);
  }

  // Returns true while walking towards the target of a move.
  function approach(u, id, target, dt) {
    const far = outOfReach(u, target, MOVES[id]);
    if (gap(u, target) > reachOf(id)) {
      if (goTo(u, target, id, dt)) return true;
      say(u, held(u) ? 'Held!' : far ?? "Can't reach!", 'status');
      return false;
    }
    u.sprite.face(target.x - u.x, target.z - u.z);
    if (far) { say(u, far, 'status'); return false; }
    if (!(u.cooldowns[id] > 0)) cast(u, id, target);
    return false;
  }

  // A healer stays in reach of its friend and heals whenever they are hurt.
  function tend(u, dt) {
    const friend = u.ally;
    const move = u.def.healer;
    if (friend !== u && gap(u, friend) > MOVES[move].range) return walk(u, friend, dt);
    if (friend !== u) u.sprite.face(friend.x - u.x, friend.z - u.z);
    if (!(u.cooldowns[move] > 0) && friend.hp < friend.maxHp) cast(u, move, friend);
    return false;
  }

  function thinkHero(u, dt) {
    if (u.queued) {
      const { id, target } = u.queued;
      if (SELF_KINDS.has(MOVES[id].kind)) { u.queued = null; cast(u, id, target && !target.dead ? target : null); return false; }
      if (!target || target.dead) { u.queued = null; return false; }
      const far = outOfReach(u, target, MOVES[id]);
      if (gap(u, target) > reachOf(id)) {
        if (goTo(u, target, id, dt)) return true;
        say(u, held(u) ? 'Held!' : far ?? "Can't reach!", 'status');
        u.queued = null;
        return false;
      }
      if (far) {
        say(u, far, 'status');
        if (target.perch === 'pool') u.queued = null; // against a flier it waits for the swoop
        return false;
      }
      u.queued = null;
      u.target = target;
      cast(u, id, target);
      return false;
    }
    if (u.destination) {
      const before = distance(u, u.destination);
      // Give up if something is standing where we want to be.
      u.stuck = u.lastGap !== undefined && u.lastGap - before < u.speed * pace(u) * dt * 0.2 ? u.stuck + dt : 0;
      u.lastGap = before;
      if (u.stuck < 0.5 && walk(u, u.destination, dt)) return true;
      u.destination = null;
      u.lastGap = undefined;
      u.stuck = 0;
    }
    if (u.ally?.dead) u.ally = null;
    if (u.autoHeal) u.ally = neediest(u);
    if (u.ally) return tend(u, dt);
    if (u.target?.dead) u.target = null; // then wait for the next order
    return u.target ? approach(u, u.def.basic, u.target, dt) : false;
  }

  // Whether an enemy thinks this move is worth using right now.
  function worthIt(u, id) {
    const move = MOVES[id];
    if (u.cooldowns[id] > 0 || (move.enraged && u.hp > u.maxHp / 2)) return false;
    if (move.kind === 'heal' || move.kind === 'healAll') return friendsOf(u).some((f) => f.hp < f.maxHp * 0.6);
    if (move.kind === 'nova') return gap(u, u.target) <= move.radius;
    if (move.kind === 'warned') {
      if (move.everyone) return true;
      if (move.at === 'self') return alive(game.heroes).some((h) => distance(u, h) <= move.radius + h.radius);
      return gap(u, u.target) <= (move.length ?? reachFor(u, id));
    }
    return SELF_KINDS.has(move.kind) || gap(u, u.target) <= reachFor(u, id);
  }

  function thinkEnemy(u, dt) {
    if (u.def.dummy) {
      // A dummy stands still; if asked, it fires back now and then.
      if (!game.training?.fightBack) return false;
      u.target = nearest(u, alive(game.heroes));
      if (u.target && !(u.cooldowns[u.def.basic] > 0)) { cast(u, u.def.basic, u.target); u.cooldowns[u.def.basic] = 3; }
      return false;
    }
    if (game.lesson?.hold) return false;
    u.retarget -= dt;
    const calling = alive(game.heroes).filter((h) => h.flags.taunt > 0); // Follow Me
    if (u.retarget <= 0 || !u.target || u.target.dead || (calling.length && !calling.includes(u.target))) {
      u.target = lured(u, calling.length ? calling : alive(game.heroes));
      u.retarget = 2.5;
    }
    if (!u.target) return false;
    // Skills first, in the order the enemy lists them, then the basic attack.
    const ready = (u.status.disable > 0 ? [u.def.basic] : [...u.def.skills, u.def.basic]).find((id) => worthIt(u, id));
    if (ready) { cast(u, ready, u.target); return false; }
    return gap(u, u.target) > reachFor(u, u.def.basic) ? goTo(u, u.target, u.def.basic, dt) : false;
  }

  // Can anything this one has touch a lurker?
  const canGetAt = (hero, lurker) => floats(hero) || hero.way.wades?.includes(lurker.way.home)
    || [hero.def.basic, ...hero.def.skills].some((id) => MOVES[id].power > 0 && MOVES[id].kind !== 'hit' && !SELF_KINDS.has(MOVES[id].kind));

  function comeAshore(u) {
    u.perch = null;
    u.way = { mode: mobilityOf(u.def), wades: wadesOf(u.def) };
    const spot = terrain()?.nearestStand({ mode: 'walk', wades: [] }, u.x, u.z) ?? u;
    effects.ripple(u.x, u.z, u.liquid);
    u.x = spot.x;
    u.z = spot.z;
    u.lift = LIFT[u.way.mode] ?? 0;
    u.route = u.slot = null;
    u.lastX = undefined;
    react(u, 'hop');
    events.popup(head(u), 'Comes ashore!', 'move skill');
  }

  // Up or down: flying foes sink as they attack, and stay down while they cannot move.
  function soar(u, dt) {
    u.low = Math.max(0, u.low - dt);
    if (stopped(u) || held(u)) u.low = Math.max(u.low, 0.2);
    u.lift += ((u.low > 0 ? SWOOP : SOAR) - u.lift) * Math.min(1, dt * 4);
  }

  function updateUnit(u, dt) {
    const here = field();
    const grounded = u.way.mode === 'walk' || u.way.mode === 'swim';
    u.inGrass = grounded && Boolean(here?.isGrass(u.x, u.z));
    u.liquid = here?.terrain.liquidAt(u.x, u.z) ?? null;
    if (u.inGrass && u.moving && (u.rustleIn -= dt) <= 0) {
      effects.rustle(u.x, u.z, u.groundY ?? 0);
      u.rustleIn = 0.22;
    }
    if (inLiquid(u) && u.moving && (u.splashIn -= dt) <= 0) {
      effects.ripple(u.x, u.z, u.liquid);
      u.splashIn = 0.3;
    }
    const speed = pace(u) / (1 + (u.ability.speed ?? 0)); // recharge is not sped up by running
    const recharge = speed * (u.flags.stall > 0 ? 0.5 : 1);
    for (const id in u.cooldowns) u.cooldowns[id] = Math.max(0, u.cooldowns[id] - dt * recharge);
    u.flash -= dt;
    u.charging = Math.max(0, u.charging - dt);
    // A raised Speed shows as little gusts trailing behind.
    if (rules.stage(u, 'spd') > 0 && (u.trailIn -= dt) <= 0) {
      u.trailIn = u.moving ? 0.22 : 0.7;
      const x = u.x;
      const z = u.z;
      const y = groundOf(u) + u.lift + 0.25;
      effects.run({ hit: [{ a: 'gustBlue', s: 0.45 }] }, { to: () => new THREE.Vector3(x, y, z), onImpact: () => {} });
    }
    u.guard -= dt;
    u.boost -= dt;

    u.statusTick += dt;
    const second = u.statusTick >= 1;
    if (second) u.statusTick = 0;
    const regen = u.bonus.regen + (u.ability.regen ?? 0);
    if (second && regen && u.hp < u.maxHp) u.hp = Math.min(u.maxHp, u.hp + Math.max(1, Math.round(u.maxHp * regen)));
    rules.tick(u, dt, second);
    for (const id of Object.keys(u.status)) {
      if (u.dead) break;
      u.status[id] -= dt;
      if (second && STATUS[id].tick && !u.ability.noTick) {
        u.hp = Math.max(1, u.hp - STATUS[id].tick);
        events.popup(head(u), `-${STATUS[id].tick}`, 'status');
      }
      if (u.status[id] <= 0) { delete u.status[id]; rules.expired(u, id); }
    }
    if (u.dead) return;
    if (u.perch === 'air') soar(u, dt);
    if (u.perch === 'pool' && !u.emerge) {
      u.lurkFor += dt;
      if (u.lurkFor > ASHORE.hopeless && (u.lurkFor > ASHORE.reachable || !alive(game.heroes).some((h) => canGetAt(h, u)))) comeAshore(u);
    }

    if (u.motion && (u.motion.t += dt) >= u.motion.time) {
      u.sprite.direction = u.motion.home;
      u.motion = null;
    }

    if (u.emerge) {
      // leaping out of its pool, or gliding down: nothing happens until it is here
      const before = u.emerge.t;
      u.emerge.t += dt / EMERGE;
      if (before < 0 && u.emerge.t >= 0) {
        if (u.perch === 'pool') { effects.ripple(u.x, u.z, u.way.home); effects.dirt(u.x, u.z, u.groundY ?? 0); events.sound?.(u.way.home === 'lava' ? 'burn' : 'leaf'); }
      }
      if (u.emerge.t >= 1) {
        u.emerge = null;
        if (u.perch === 'pool') effects.ripple(u.x, u.z, u.way.home);
      }
      u.moving = false;
      u.sprite.play('Idle');
      u.sprite.update(dt);
    } else if (u.entering) {
      // Coming down its road from out of view: no fighting until it is on the field.
      const goal = u.entering[0];
      const d = Math.hypot(goal.x - u.x, goal.z - u.z);
      if (d > 0.05) u.sprite.face(goal.x - u.x, goal.z - u.z);
      u.sprite.play('Walk');
      u.sprite.update(dt * speed);
      if (!stopped(u)) {
        const stride = Math.min(d, u.speed * pace(u) * 1.8 * dt);
        if (d > 0) {
          u.x += ((goal.x - u.x) / d) * stride;
          u.z += ((goal.z - u.z) / d) * stride;
        }
        if (d - stride < 0.1 && !(u.entering.shift(), u.entering.length)) {
          u.entering = false;
          react(u, 'hop'); // here I am
        }
      }
      u.moving = true;
    } else if (stopped(u)) {
      // Snore and Sleep Talk work in your sleep.
      if (u.queued && MOVES[u.queued.id].whileAsleep && u.status.sleep && !u.status.freeze) {
        const { id, target } = u.queued;
        u.queued = null;
        cast(u, id, target);
      }
      u.motion = null;
      u.busy = 0;
      u.charging = 0;
      u.moving = false;
      if (u.status.sleep) { u.sprite.play('Sleep'); u.sprite.update(dt); }
    } else if (u.busy > 0) {
      u.busy -= dt;
      u.sprite.update(dt * u.animSpeed);
    } else {
      const moving = u.team === 'hero' ? thinkHero(u, dt) : thinkEnemy(u, dt);
      u.moving = moving;
      if (u.busy <= 0) { // think() may have just started a move
        u.sprite.play(moving ? 'Walk' : 'Idle');
        u.sprite.update(dt * speed);
      }
    }

    const tint = Object.keys(u.status).map((id) => STATUS[id].tint)[0];
    u.sprite.material.color.set(u.flash > 0 ? '#ff7060' : tint ?? (u.boost > 0 ? '#ffd0a0' : '#ffffff'));
    // while a skill has the screen, those not involved stand in the shade
    const { shade, lit } = events.spotlight?.() ?? {};
    if (shade && !lit.includes(u)) u.sprite.material.color.multiplyScalar(1 - 0.7 * shade);
  }

  // Stop Pokemon standing on top of each other, and keep foes a step apart so moves show.
  function separate() {
    const units = alive([...game.heroes, ...game.enemies]).filter((u) => !u.entering);
    for (let i = 0; i < units.length; i++) {
      for (let j = i + 1; j < units.length; j++) {
        const a = units[i];
        const b = units[j];
        const d = distance(a, b) || 0.01;
        const room = a.radius + b.radius + (a.team !== b.team ? RULES.foeGap : RULES.allyGap);
        const overlap = room - d;
        if (overlap <= 0) continue;
        const nx = (b.x - a.x) / d || 1;
        const nz = (b.z - a.z) / d;
        // A Pokemon holding position is never shoved; otherwise the bigger one moves less.
        const holdA = (a.team === 'hero' && !a.moving) || a.def.dummy || a.charging > 0;
        const holdB = (b.team === 'hero' && !b.moving) || b.def.dummy || b.charging > 0;
        if (holdA && holdB) continue;
        const share = holdA ? 0 : holdB ? 1 : b.radius / (a.radius + b.radius);
        const push = Math.min(overlap, 0.08); // a gentle push each frame, not a jump
        a.x -= nx * push * share;
        a.z -= nz * push * share;
        b.x += nx * push * (1 - share);
        b.z += nz * push * (1 - share);
      }
    }
    for (const prop of game.props) {
      if (prop.dead) continue;
      for (const u of units) {
        if (u.way.mode === 'fly') continue;
        const d = distance(u, prop) || 0.01;
        const overlap = u.radius + prop.radius - d;
        if (overlap <= 0) continue;
        u.x += ((u.x - prop.x) / d || 1) * overlap;
        u.z += ((u.z - prop.z) / d) * overlap;
      }
    }
    const map = terrain();
    for (const u of units) {
      u.x = THREE.MathUtils.clamp(u.x, BOUNDS.minX, BOUNDS.maxX);
      u.z = THREE.MathUtils.clamp(u.z, BOUNDS.minZ, BOUNDS.maxZ);
      // Nothing may push or walk a Pokemon up a cliff or into water it cannot enter.
      if (map && u.lastX !== undefined && !map.allowed(u.way, u.lastX, u.lastZ, u.x, u.z)) {
        // slide along the obstacle instead of stopping dead
        const { x, z } = u;
        if (map.allowed(u.way, u.lastX, u.lastZ, x, u.lastZ)) u.z = u.lastZ;
        else if (map.allowed(u.way, u.lastX, u.lastZ, u.lastX, z)) u.x = u.lastX;
        else { u.x = u.lastX; u.z = u.lastZ; }
        u.route = null;
      }
    }
  }

  // Where the body is drawn. The Pokemon's real position does not change during a motion.
  function bodyOffset(u) {
    const still = { x: 0, y: 0, z: 0, wide: 1, tall: 1, spin: 0, hide: false, dirt: false };
    const motion = u.motion;
    if (!motion || u.dead) return still;
    const pose = motion.pose(Math.max(0, Math.min(1, motion.t / motion.time)));
    const target = motion.target;
    let dx = target ? target.x - u.x : u.team === 'hero' ? 1 : -1;
    let dz = target ? target.z - u.z : 0;
    const length = Math.hypot(dx, dz) || 1;
    dx /= length;
    dz /= length;
    // Contact motions travel to the edge of the target; the rest move in plain units.
    const reach = motion.reach ? Math.max(0, length - (target ? target.radius + 0.25 : 0)) : 1;
    const forward = (pose.forward ?? 0) * reach;
    const side = pose.side ?? 0;
    return {
      x: dx * forward - dz * side, y: pose.up ?? 0, z: dz * forward + dx * side,
      wide: pose.wide ?? 1, tall: pose.tall ?? 1, spin: pose.spin ?? 0, hide: Boolean(pose.hide), dirt: Boolean(pose.dirt),
    };
  }

  function place(u, dt) {
    const body = bodyOffset(u);
    if (body.spin) {
      u.sprite.direction = (u.motion.home + body.spin) % 8;
      u.sprite.update(0);
    }
    const extra = flourish(u, dt, game.clock);
    // a beaten enemy slumps as it fades
    const slump = u.dead && u.team === 'enemy' ? Math.max(0, 1 - u.fade) : 0;
    // coming out of a pool it stretches up in a leap; from the sky it glides down
    const out = u.emerge ? THREE.MathUtils.clamp(u.emerge.t, 0, 1) : 1;
    const waiting = Boolean(u.emerge) && u.emerge.t < 0;
    const leap = u.emerge && u.perch === 'pool' ? Math.sin(out * Math.PI) * 0.8 : 0;
    const drop = u.emerge && u.perch === 'air' ? (1 - out) ** 2 * 4.5 : 0;
    u.sprite.stretch.wide = body.wide * extra.wide * (1 + slump * 0.35);
    u.sprite.stretch.tall = body.tall * extra.tall * (1 - slump * 0.65) * (u.emerge && u.perch === 'pool' ? 0.3 + 0.7 * out : 1);
    if (u.emerge) u.sprite.material.opacity = Math.min(1, out * 2.5);
    else if (!u.dead) u.sprite.material.opacity = 1;
    u.sprite.resize();
    // The ground under it; dropping off a ledge is a little hop.
    const map = terrain();
    const ground = map ? map.heightAt(u.x, u.z) : 0;
    if ((u.groundY ?? 0) - ground > 0.3 && u.lift === 0 && !u.hop) u.hop = { from: u.groundY, t: 0 };
    let y = ground;
    if (u.hop) {
      u.hop.t += dt / 0.32;
      const k = Math.min(1, u.hop.t);
      y = u.hop.from + (ground - u.hop.from) * k + Math.sin(k * Math.PI) * 0.45;
      if (k >= 1) u.hop = null;
    }
    u.groundY = ground;
    // Fliers bob above the ground; swimmers sit low in the water.
    const swimming = inLiquid(u) && !u.dead;
    // Higher fliers rise and fall further with each beat.
    const lift = u.dead ? 0 : u.lift + (u.lift ? Math.sin(game.clock * 3 + u.bob) * (u.lift > 1 ? 0.16 : 0.08) : 0) + (u.liquid && u.lift ? 0.25 : 0);
    // (below a quay the water itself lies lower than the ground)
    const depth = map?.depth ?? 0;
    const sink = swimming ? -0.3 - depth : 0;
    const x = u.x + body.x + extra.x;
    const z = u.z + body.z + extra.z;
    // Underground (Dig): not drawn, and nothing can hit it; earth marks where it is tunnelling.
    u.hidden = body.hide;
    u.sprite.object.visible = !body.hide && !waiting;
    if (body.dirt && (u.dirtIn = (u.dirtIn ?? 0) - dt) <= 0) {
      effects.dirt(x, z, ground);
      u.dirtIn = 0.09;
    }
    u.sprite.object.position.set(x, y + 0.05 + body.y + extra.up + lift + sink + leap + drop, z);
    // running feet throw up dust
    if (u.moving && !u.dead && !u.lift && !swimming && !body.hide && (u.dustIn -= dt) <= 0) {
      u.dustIn = 0.3;
      effects.dust(x, z, ground);
    }
    u.sprite.object.renderOrder = depthOrder(z) + (body.y > 0.3 ? 2000 : 0);
    u.shadow.position.set(x, ground + 0.03, z);
    u.shadow.scale.setScalar(Math.max(0.45, 1 - (body.y + lift) * 0.24)); // smaller and fainter while airborne
    if (!u.dead) u.shadow.material.opacity = Math.max(0.45, 1 - (body.y + lift) * 0.28);
    u.shadow.visible = !swimming && !body.hide && !waiting;


    if (swimming && !u.wave) {
      u.wave = new THREE.Sprite(new THREE.SpriteMaterial({ map: waterTexture(u.liquid), transparent: true, depthTest: false, depthWrite: false }));
      u.wave.center.set(0.5, 0.75);
      scene.add(u.wave);
    }
    if (u.wave) {
      u.wave.visible = swimming && !u.emerge;
      const width = Math.max(1.1, u.radius * 2.6);
      u.wave.scale.set(width * (1 + Math.sin(game.clock * 5 + u.bob) * 0.04), 0.42, 1);
      u.wave.position.set(x, ground + 0.02 - depth, z);
      u.wave.renderOrder = u.sprite.object.renderOrder + 1;
    }
  }

  function placeProp(prop, dt) {
    if (prop.dead) {
      if (prop.breaking < 0 || !prop.sprite.object.parent) return;
      // It shudders, comes apart frame by frame, then slumps and fades away.
      const SHUDDER = 0.25;
      const FRAME = 0.16;
      const SLUMP = 0.45;
      const before = prop.breaking;
      prop.breaking += dt;
      const t = prop.breaking;
      const { object, material } = prop.sprite;
      const apart = SHUDDER + FRAME * (prop.frames - 1);
      const size = 16 * PIXEL;
      material.color.set('#ffffff');
      object.position.x = prop.x + (t < SHUDDER ? Math.sin(t * 90) * 0.09 : 0);
      if (t >= SHUDDER && prop.frames > 1) material.map.offset.x = Math.min(prop.frames - 1, 1 + Math.floor((t - SHUDDER) / FRAME)) / prop.frames;
      if (before < apart && t >= apart) effects.shatter(chest(prop), prop.debris, 5);
      const k = Math.max(0, Math.min(1, (t - apart) / SLUMP));
      object.scale.set(size * (1 + 0.35 * k), size * (1 - 0.7 * k), 1);
      material.opacity = 1 - k * k;
      if (k >= 1) scene.remove(object);
      return;
    }
    prop.flash -= 1 / 60;
    const jitter = prop.flash > 0 ? Math.sin(prop.flash * 120) * 0.07 : 0;
    prop.sprite.object.position.set(prop.x + jitter, prop.groundY + 0.05, prop.z);
    prop.sprite.object.renderOrder = depthOrder(prop.z);
    prop.sprite.material.color.set(prop.flash > 0 ? '#ffb0a0' : '#ffffff');
  }

  // Dead enemies fade out and are removed.
  function fade(dt) {
    for (const u of game.enemies.filter((e) => e.dead)) {
      u.fade -= dt * 1.4;
      u.sprite.update(dt);
      u.sprite.material.opacity = u.shadow.material.opacity = Math.max(0, u.fade);
      if (u.fade <= 0) {
        effects.dust(u.x, u.z, groundOf(u), 2.2);
        removeUnit(u);
      }
    }
    game.enemies = game.enemies.filter((u) => !u.dead || u.fade > 0);
  }

  function fight(dt) {
    const due = [];
    timers = timers.filter((t) => ((t.left -= dt) > 0 ? true : (due.push(t), false)));
    due.forEach((t) => t.run());

    const living = [...game.heroes, ...game.enemies].filter((u) => !u.dead);
    for (const u of living) { u.lastX = u.x; u.lastZ = u.z; }
    living.forEach((u) => { if (!u.dead) updateUnit(u, dt); });
    rules.world(dt);
    separate();
    fade(dt);

    // The next wave comes when this one is nearly beaten, or when it has waited long enough.
    if (game.wave < game.waveCount && !game.lesson) {
      waveClock += dt;
      if (alive(game.enemies).length <= WAVES.whenLeft || waveClock > WAVES.maxWait) {
        lull ??= WAVES.lull;
        if ((lull -= dt) <= 0) nextWave();
      }
    }

    if (!alive(game.heroes).length) {
      game.state = 'lost';
      events.over(false);
    } else if (!alive(game.enemies).length && game.wave >= game.waveCount && !game.training) {
      game.state = 'cleared';
      pause = 1.1;
      timers = [];
      for (const h of alive(game.heroes)) {
        h.destination = h.target = h.ally = h.queued = h.armed = h.route = null;
        h.motion = null;
        h.moving = false;
        h.sprite.material.color.set('#ffffff');
        h.sprite.play('Idle');
        h.sprite.direction = 0; // turn to you
      }
      alive(game.heroes).forEach((h, i) => react(h, 'cheer', { wait: 0.1 + i * 0.12 }));
    }
  }

  function update(dt) {
    game.clock += dt;
    if (game.state === 'playing') {
      fight(dt);
    } else if (game.state === 'cleared') {
      alive(game.heroes).forEach((h) => h.sprite.update(dt));
      fade(dt);
      if (pause > 0 && (pause -= dt) <= 0) {
        const last = game.zone === game.level.zones.length - 1;
        events.cleared(game.zone, last);
        if (last) {
          game.state = 'won';
          events.over(true);
        }
      }
    } else if (game.state === 'leaving' || game.state === 'entering') {
      travelStep(dt);
    }
    [...game.heroes, ...game.enemies].forEach((u) => place(u, dt));
    game.props.forEach((p) => placeProp(p, dt));
    // a mark on whoever each of your healers is looking after
    effects.roles.setMarks(game.state === 'playing' ? game.heroes
      .filter((h) => !h.dead && h.def.healer && h.ally && !h.ally.dead)
      .map((h) => ({ key: h.ally, x: h.ally.x, y: groundOf(h.ally) + 0.04, z: h.ally.z })) : []);
    // The grass leans away from whoever is standing in it.
    field()?.stir(game.clock, alive([...game.heroes, ...game.enemies]).filter((u) => u.inGrass).slice(0, 12));
  }

  game.clock = 0;
  Object.assign(game, { start, startTraining, setDummies, quit, advance, update, select, moveTo, attack, assist, autoAssist, useSkill, useSupply, disarm, plan, standFor, chest, head, walkIn, sendWave: nextWave, outOfReach: (user, target, id) => outOfReach(user, target, MOVES[id]) });
  game.told = new Set();
  return game;
}
