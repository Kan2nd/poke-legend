// Rules of the battle: movement over the terrain, moves, damage, abilities, statuses, enemy
// behaviour and zones. The numbers and the roster live in src/content.
import * as THREE from 'three';
import {
  MOVES, MOTIONS, SELF_KINDS, RULES, FORMATION, TIER, DIFFICULTIES, TEAM_HANDICAP, BREAKABLES, LOOT, GRASS,
  ENEMIES, ROLES, enemyEntry, ABILITIES, abilityOf, mobilityOf, effectiveness, verdict,
} from './content/index.js';
import { PokemonSprite, dummySpecies, PIXEL, pixelTexture } from './sprites.js';
import { objectStrip } from './objects.js';
import { BOUNDS, canvasTexture, depthOrder } from './arena.js';

// What each status does. tick = damage per second, speed = walking and recharge speed.
export const STATUS = {
  burn: { label: 'Burned', tick: 8, tint: '#ffb08a' },
  poison: { label: 'Poisoned', tick: 6, tint: '#dcb0ff' },
  paralysis: { label: 'Paralyzed', speed: 0.5, tint: '#fff09a' },
  slow: { label: 'Slowed', speed: 0.45, tint: '#bfd8ff' },
  freeze: { label: 'Frozen', stop: true, tint: '#8fe4ff' },
  sleep: { label: 'Asleep', stop: true, wakes: true, tint: '#b9b9e8' },
};

const NO_BONUS = { hp: 0, power: 0, speed: 0, defense: 0, crit: 0, cooldown: 0, regen: 0, drain: 0 };
const NO_ABILITY = { name: '' };
const EXIT_X = 14; // off the right edge of the screen
const LIFT = { walk: 0, swim: 0, hover: 0.3, fly: 0.55 }; // how high off the ground each kind travels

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
export function createGame({ scene, library, effects, events }) {
  const game = { heroes: [], enemies: [], props: [], level: null, zone: 0, state: 'ready', selected: null, training: null };
  let pause = 0; // short delay before announcing a cleared zone
  let travel = 0; // time spent walking between zones
  let timers = [];
  let dummy = null;

  const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  const gap = (a, b) => distance(a, b) - a.radius - b.radius;
  const alive = (list) => list.filter((u) => !u.dead);
  const field = () => events.field();
  const terrain = () => field()?.terrain;
  // Your attacks also reach rocks and bushes; enemies ignore them.
  const foesOf = (unit) => alive(unit.team === 'hero' ? [...game.enemies, ...game.props] : game.heroes);
  const friendsOf = (unit) => alive(unit.team === 'hero' ? game.heroes : game.enemies);
  const nearest = (from, list) => list.reduce((best, u) => (!best || distance(from, u) < distance(from, best) ? u : best), null);
  const groundOf = (u) => u.groundY ?? 0;
  const chest = (u) => new THREE.Vector3(u.x, groundOf(u) + (u.lift ?? 0) + Math.max(0.5, u.height * 0.5), u.z);
  const head = (u) => new THREE.Vector3(u.x, groundOf(u) + (u.lift ?? 0) + u.height + 0.35, u.z);
  const stopped = (u) => Object.keys(u.status).some((id) => STATUS[id].stop);
  const inLiquid = (u) => Boolean(u.liquid) && (u.way.mode === 'walk' || u.way.mode === 'swim');
  const pace = (u) => Object.keys(u.status).reduce((p, id) => Math.min(p, STATUS[id].speed ?? 1), 1)
    * (u.inGrass ? GRASS.speed : 1) * (1 + (u.ability.speed ?? 0)) * (inLiquid(u) ? 0.8 + (u.ability.swim ?? 0) : 1);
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
    const mode = stats.robot || stats.dummy ? stats.moves : mobilityOf(stats);
    const wades = stats.types?.includes('fire') ? 'lava' : mode === 'swim' ? 'water' : null;
    const unit = {
      inGrass: false, rustleIn: 0, liquid: null, splashIn: 0, wave: null,
      team, def: stats, sprite, shadow, radius, x, z, ability, way: { mode, wades }, lift: LIFT[mode] ?? 0,
      name: stats.name, dex: stats.dex, types: stats.types, height: species.height * scale,
      bonus: stats.bonus ?? NO_BONUS,
      hp: stats.hp, maxHp: stats.hp, speed: stats.speed, power: stats.power,
      cooldowns: {}, busy: 0, animSpeed: 1, flash: 0, status: {}, statusTick: 0, guard: 0, boost: 0, fade: 1,
      destination: null, target: null, ally: null, queued: null, armed: null, motion: null, dead: false, potions: RULES.potions, retarget: 0,
      stuck: 0, moving: false, said: {}, route: null, hop: null, sturdyUsed: false, bob: Math.random() * 6,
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

  function spawnEnemies() {
    const list = currentZone().enemies;
    const tier = game.level.tier - 1;
    const handicap = TEAM_HANDICAP[Math.min(game.heroes.length, TEAM_HANDICAP.length) - 1];
    // Intimidate: the strongest one in your team takes the edge off every enemy.
    const scare = Math.max(0, ...alive(game.heroes).map((h) => h.ability.intimidate ?? 0));
    list.forEach((raw, i) => {
      const entry = enemyEntry(raw);
      const base = ENEMIES[entry.unit];
      const role = ROLES[entry.role];
      const change = {
        role: entry.role,
        boss: entry.role === 'boss',
        mini: entry.role === 'mini',
        scale: entry.scale ?? role.scale,
        radius: entry.radius ?? role.radius,
        hp: Math.round((entry.hp ?? base.hp * role.hp) * (1 + TIER.hp * tier) * game.difficulty.hp * handicap),
        power: (entry.power ?? base.power * role.power) * (1 + TIER.power * tier) * game.difficulty.power * handicap * (1 - scare),
        skills: base.skills.slice(0, role.skills),
      };
      const lead = change.boss || change.mini;
      const x = lead ? 4.8 : 3.8 + (i % 2) * 2.8;
      const z = lead ? 0 : -3 + i * (6.4 / Math.max(1, list.length - 1));
      const enemy = makeUnit('enemy', base, x, z, change);
      for (const move of [enemy.def.basic, ...enemy.def.skills]) {
        enemy.cooldowns[move] = 1 + Math.random() * 2 + (MOVES[move].kind === 'warned' ? 2.5 : 0);
      }
      game.enemies.push(enemy);
    });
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
        status: {}, bonus: NO_BONUS, said: {}, guard: 0, flash: 0, dead: false,
        sprite: { object, material }, frames: strip.frames, breaking: -1,
      });
    }
    blockers();
  }

  function breakProp(prop) {
    prop.dead = true;
    prop.breaking = 0; // its own breaking frames play, then it goes (see placeProp)
    effects.shatter(chest(prop), prop.debris, 3);
    const [low, high] = LOOT.coins;
    const coins = Math.round((low + Math.random() * (high - low)) * (1 + 0.15 * (game.level.tier - 1)));
    events.loot(coins);
    events.popup(head(prop), `+${coins} coins`, 'heal');
    const lucky = alive(game.heroes);
    if (lucky.length && Math.random() < LOOT.potionChance) {
      const hero = lucky[Math.floor(Math.random() * lucky.length)];
      hero.potions++;
      events.popup(head(hero), 'Found a potion!', 'heal');
    }
    if (prop.frames < 2) scene.remove(prop.sprite.object);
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
  }

  function placeTeam(team) {
    // Front line first: Pokemon that fight up close take the forward spots.
    const ordered = [...team].sort((a, b) => MOVES[a.basic].range - MOVES[b.basic].range);
    const spots = new Map(ordered.map((stats, i) => [stats.family ?? stats.id, FORMATION[i % FORMATION.length]]));
    game.heroes = team.map((stats) => {
      const home = spots.get(stats.family ?? stats.id);
      const hero = makeUnit('hero', stats, ...home);
      hero.home = home;
      return hero;
    });
    game.selected = game.heroes[0];
  }

  // team: the battle stats of each chosen Pokemon, from the save (see profile.js).
  function start(level, team, difficultyId = 'easy') {
    clearField();
    game.training = null;
    game.level = level;
    game.difficulty = DIFFICULTIES.find((d) => d.id === difficultyId) ?? DIFFICULTIES[0];
    game.zone = 0;
    events.zone(0);
    placeTeam(team);
    game.state = 'playing';
    events.party();
    spawnProps();
    spawnEnemies();
    events.banner(`${level.number} ${level.name}`);
  }

  // The training ground: any team, dummies that never fall, nothing is saved.
  // options: { look, dummyTypes: [[type], ...], fightBack }
  function startTraining(team, options) {
    clearField();
    game.level = { id: 'training', number: '', name: 'Training', look: options.look ?? 'route', step: 0, tier: 1, zones: [{ name: 'Training', enemies: [] }] };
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

  // Leave a cleared zone: rest, then walk off to the right.
  function advance(team = []) {
    if (game.state !== 'cleared' || game.zone >= game.level.zones.length - 1) return; // no zone after the last
    for (const h of game.heroes) {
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
    game.state = 'leaving';
    travel = 0;
    events.party();
  }

  // Walking between zones is the one time Pokemon move without an order.
  function travelStep(dt) {
    travel += dt;
    let arrived = 0;
    for (const h of game.heroes) {
      const goal = game.state === 'leaving' ? { x: EXIT_X, z: h.z * 0.9 } : { x: h.home[0], z: h.home[1] };
      const d = Math.hypot(goal.x - h.x, goal.z - h.z);
      const step = Math.min(d, 7.5 * dt);
      if (d > 0.1) {
        h.sprite.face(goal.x - h.x, goal.z - h.z);
        h.x += ((goal.x - h.x) / d) * step;
        h.z += ((goal.z - h.z) / d) * step;
        h.sprite.play('Walk');
      } else {
        arrived++;
        h.sprite.direction = 2;
        h.sprite.play('Idle');
      }
      h.sprite.update(dt);
    }
    const done = arrived === game.heroes.length || travel > 4;
    if (!done) return;
    travel = 0;
    if (game.state === 'leaving') {
      game.zone++;
      events.zone(game.zone);
      for (const h of game.heroes) {
        const spot = terrain()?.nearestStand(h.way, h.home[0], h.home[1]) ?? { x: h.home[0], z: h.home[1] };
        h.home = [spot.x, spot.z];
        h.x = spot.x - 8;
        h.z = spot.z;
        h.groundY = 0;
      }
      spawnProps();
      spawnEnemies();
      game.state = 'entering';
    } else {
      for (const h of game.heroes) { [h.x, h.z] = h.home; h.groundY = terrain()?.heightAt(h.x, h.z) ?? 0; }
      game.state = 'playing';
      const boss = game.enemies.some((e) => e.def.boss);
      const mini = game.enemies.some((e) => e.def.mini);
      events.banner(boss ? 'Boss ahead!' : mini ? 'Mini boss!' : `Zone ${game.zone + 1} of ${game.level.zones.length}`);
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
    if (!status || target.dead || target.def.dummy || Math.random() > (status.chance ?? 1)) return;
    if (target.ability.noStatus?.includes(status.id)) { say(target, target.ability.name, 'status'); return; }
    const info = STATUS[status.id];
    // Bosses shake off sleep and freeze much sooner.
    const seconds = status.seconds * (info.stop && (target.def.boss || target.def.mini) ? 0.4 : 1) * (target.ability.shortStatus ?? 1);
    if (!(target.status[status.id] > 0)) events.popup(head(target), `${info.label}!`, 'status');
    target.status[status.id] = Math.max(target.status[status.id] ?? 0, seconds);
    if (info.stop) target.busy = 0;
  }

  // A Pokemon with no order of its own turns on the first enemy that attacks it.
  function fightBack(victim, attacker) {
    if (victim.team !== 'hero' || attacker.team !== 'enemy' || attacker.dead) return;
    if (victim.target && !victim.target.dead) return;
    if (victim.destination || victim.queued || victim.armed || (victim.ally && !victim.ally.dead)) return;
    victim.target = attacker;
  }

  function damage(attacker, target, move) {
    if (target.dead || game.state !== 'playing') return;
    if (target.team !== 'prop') fightBack(target, attacker);
    const guard = target.ability;
    // Immunities from abilities first: Levitate, Water Absorb and the like.
    if (guard.immune?.includes(move.type)) {
      if (guard.absorb) heal(target, target.maxHp * guard.absorb);
      say(target, guard.name, 'immune');
      return;
    }
    const multiplier = effectiveness(move.type, target.types);
    const result = verdict(multiplier);
    if (multiplier === 0) { say(target, result.text, 'immune'); return; }

    if (move.power > 0) {
      const skill = attacker.ability;
      const critical = Math.random() < RULES.critChance + attacker.bonus.crit + (skill.crit ?? 0);
      let amount = move.power * attacker.power * multiplier * (0.9 + Math.random() * 0.2);
      if (critical) amount *= skill.critPower ?? RULES.critBonus;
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
      amount = Math.max(1, Math.round(amount));
      if (guard.sturdy && !target.sturdyUsed && target.hp === target.maxHp && amount >= target.hp) {
        amount = target.hp - 1;
        target.sturdyUsed = true;
        say(target, 'Sturdy!', 'status');
      }
      target.hp = Math.max(0, target.hp - amount);
      target.flash = 0.14;
      effects.impact(chest(target), multiplier, critical);
      if (critical || (multiplier > 1 && move.power >= 30)) events.shake();
      for (const id of Object.keys(target.status)) if (STATUS[id].wakes) delete target.status[id];

      const side = target.team === 'hero' ? ' ally' : '';
      events.popup(head(target), `-${amount}`, `dmg${side}${result ? ` ${result.kind}` : ''}${critical ? ' crit' : ''}`);
      if (result) say(target, result.text, result.kind);
      if (critical) say(target, 'Critical hit!', 'critical');
      const drain = (move.drain ?? 0) + attacker.bonus.drain;
      if (drain && !attacker.dead) heal(attacker, amount * drain);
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
    if (target.def.dummy) {
      if (target.hp === 0) { target.hp = target.maxHp; say(target, 'Reset', 'heal'); }
      return;
    }
    inflict(target, move.status);
    if (target.hp === 0) knockOut(target);
  }

  function knockOut(u) {
    u.dead = true;
    u.busy = 0;
    u.motion = null;
    u.destination = u.target = u.ally = u.queued = u.armed = null;
    u.moving = false;
    u.guard = u.boost = 0;
    u.status = {};
    u.sprite.material.color.set('#ffffff');
    u.sprite.play(u.team === 'hero' ? 'Sleep' : 'Hurt', true);
    if (u.team === 'hero' && game.selected === u) game.selected = alive(game.heroes)[0] ?? u;
  }

  function heal(u, amount) {
    if (u.dead) return;
    const gained = Math.round(Math.min(amount, u.maxHp - u.hp));
    if (gained <= 0) return;
    u.hp += gained;
    events.popup(head(u), `+${gained}`, 'heal');
  }

  function usePotion(hero) {
    if (game.state !== 'playing' || hero.dead || hero.potions < 1 || hero.hp >= hero.maxHp) return;
    if (!game.training) hero.potions--;
    heal(hero, hero.maxHp * RULES.potionRestore);
    effects.run(MOVES.healPulse.fx, { from: head(hero), to: () => chest(hero), onImpact: () => {} });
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
      effects.warn(shape, move.delay, () => {
        if (user.dead || game.state !== 'playing') return;
        const land = () => foesOf(user).filter((foe) => inside(shape, foe)).forEach(hit);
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
    const from = chest(user);
    const aim = target ? () => chest(target) : null;
    const hit = (u) => damage(user, u, move);
    const play = (context) => effects.run(move.fx, { shake: events.shake, ...context });
    // Fire sets tall grass alight where it lands, taking the cover away.
    const scorch = (spots, radius) => {
      if (move.type !== 'fire') return;
      timers.push({ left: 0.35, run: () => spots.forEach((spot) => field()?.burn(spot.x, spot.z, radius)) });
    };
    if (target && move.kind !== 'line' && move.kind !== 'warned') scorch([{ x: target.x, z: target.z }], move.radius ?? 1);
    const within = (spot, radius) => () => foesOf(user).filter((foe) => distance(foe, spot) < radius + foe.radius).forEach(hit);

    if (move.kind === 'hit' || move.kind === 'shot') {
      if (!target || target.dead) return;
      play({ from, to: aim, onImpact: () => hit(target) });
    } else if (move.kind === 'line') {
      const d = distance(user, target) || 1;
      const dx = (target.x - user.x) / d;
      const dz = (target.z - user.z) / d;
      const reach = move.range + user.radius;
      const end = new THREE.Vector3(user.x + dx * reach, 0.6 + groundOf(user), user.z + dz * reach);
      scorch([0.35, 0.65, 0.95].map((k) => ({ x: user.x + dx * reach * k, z: user.z + dz * reach * k })), move.width);
      play({
        from, end, onImpact: () => foesOf(user).forEach((foe) => {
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
      const amount = move.power * user.power * (1 + (user.ability.heal ?? 0));
      if (patient) play({ from, to: () => chest(patient), onImpact: () => heal(patient, amount) });
    } else if (move.kind === 'healAll') {
      const patients = friendsOf(user);
      const amount = move.power * user.power * (1 + (user.ability.heal ?? 0));
      play({ targets: patients.map(chest), onImpact: () => patients.forEach((p) => heal(p, amount)) });
    }
  }

  function cast(user, id, target) {
    const move = MOVES[id];
    if (target) user.sprite.face(target.x - user.x, target.z - user.z);
    const wanted = move.kind === 'hit' ? 'Attack' : move.kind === 'shot' || move.kind === 'line' ? 'Shoot' : 'Charge';
    // Some Pokemon have no sprite sheet for every action.
    const animation = [wanted, 'Charge', 'Attack', 'Shoot', 'Idle'].find((name) => user.sprite.species.anims[name]);
    user.sprite.play(animation, true);
    const anim = user.sprite.species.anims[animation];
    const motion = MOTIONS[move.motion];
    user.animSpeed = anim.length / motion.time;
    user.busy = motion.time;
    user.motion = { ...motion, t: 0, target: target ?? null, home: user.sprite.direction };
    user.cooldowns[id] = move.cooldown * (1 - user.bonus.cooldown);
    // Contact effects take a moment to land, so start them just before the body arrives.
    const lead = move.kind === 'hit' ? 0.12 : 0;
    timers.push({ left: Math.max(0.01, motion.hit * motion.time - lead), run: () => { if (!user.dead && !stopped(user)) perform(user, id, target); } });
    const loud = user.team === 'enemy' ? move.kind === 'warned' || user.def.boss : user.def.basic !== id && user.def.healer !== id;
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
  }

  function attack(hero, enemy) {
    if (hero.dead || enemy.dead || game.state !== 'playing') return;
    hero.target = enemy;
    hero.destination = hero.ally = hero.route = null;
    hero.queued = hero.armed ? { id: hero.armed, target: enemy } : null;
    hero.armed = null;
  }

  // Healers only: keep this friend healthy.
  function assist(hero, friend) {
    if (!hero.def.healer || hero.dead || friend.dead || game.state !== 'playing') return;
    hero.ally = friend;
    hero.target = hero.destination = hero.queued = hero.armed = hero.route = null;
  }

  // Attack moves need an enemy you chose; without one the move waits for you to pick it.
  function useSkill(hero, index) {
    const id = hero.def.skills[index];
    if (game.state !== 'playing' || hero.dead || !id || hero.cooldowns[id] > 0) return;
    if (SELF_KINDS.has(MOVES[id].kind)) {
      hero.queued = { id, target: MOVES[id].kind === 'heal' ? hero.ally : null };
      hero.armed = null;
    } else if (hero.target && !hero.target.dead) {
      hero.queued = { id, target: hero.target };
      hero.destination = hero.armed = null;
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
    if (distance(u, to) < 0.08) return false;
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
    const step = Math.min(d, u.speed * pace(u) * dt);
    const dx = (next.x - u.x) / d;
    const dz = (next.z - u.z) / d;
    u.sprite.face(dx, dz);
    u.x += dx * step;
    u.z += dz * step;
    return true;
  }

  // Returns true while walking towards the target of a move.
  function approach(u, id, target, dt) {
    if (gap(u, target) > reachOf(id)) {
      if (walk(u, target, dt)) return true;
      say(u, "Can't reach!", 'status');
      return false;
    }
    u.sprite.face(target.x - u.x, target.z - u.z);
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
      if (gap(u, target) > reachOf(id)) {
        if (walk(u, target, dt)) return true;
        say(u, "Can't reach!", 'status');
        u.queued = null;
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
      return gap(u, u.target) <= (move.length ?? move.range);
    }
    return SELF_KINDS.has(move.kind) || gap(u, u.target) <= reachOf(id);
  }

  function thinkEnemy(u, dt) {
    if (u.def.dummy) {
      // A dummy stands still; if asked, it fires back now and then.
      if (!game.training?.fightBack) return false;
      u.target = nearest(u, alive(game.heroes));
      if (u.target && !(u.cooldowns[u.def.basic] > 0)) { cast(u, u.def.basic, u.target); u.cooldowns[u.def.basic] = 3; }
      return false;
    }
    u.retarget -= dt;
    if (u.retarget <= 0 || !u.target || u.target.dead) {
      u.target = nearest(u, alive(game.heroes));
      u.retarget = 2.5;
    }
    if (!u.target) return false;
    // Skills first, in the order the enemy lists them, then the basic attack.
    const ready = [...u.def.skills, u.def.basic].find((id) => worthIt(u, id));
    if (ready) { cast(u, ready, u.target); return false; }
    return gap(u, u.target) > reachOf(u.def.basic) ? walk(u, u.target, dt) : false;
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
    for (const id in u.cooldowns) u.cooldowns[id] = Math.max(0, u.cooldowns[id] - dt * speed);
    u.flash -= dt;
    u.guard -= dt;
    u.boost -= dt;

    u.statusTick += dt;
    const second = u.statusTick >= 1;
    if (second) u.statusTick = 0;
    const regen = u.bonus.regen + (u.ability.regen ?? 0);
    if (second && regen && u.hp < u.maxHp) u.hp = Math.min(u.maxHp, u.hp + Math.max(1, Math.round(u.maxHp * regen)));
    for (const id in u.status) {
      u.status[id] -= dt;
      if (second && STATUS[id].tick && !u.ability.noTick) {
        u.hp = Math.max(1, u.hp - STATUS[id].tick);
        events.popup(head(u), `-${STATUS[id].tick}`, 'status');
      }
      if (u.status[id] <= 0) delete u.status[id];
    }

    if (u.motion && (u.motion.t += dt) >= u.motion.time) {
      u.sprite.direction = u.motion.home;
      u.motion = null;
    }

    if (stopped(u)) {
      u.motion = null;
      u.busy = 0;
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
  }

  // Stop Pokemon standing on top of each other, and keep foes a step apart so moves show.
  function separate() {
    const units = alive([...game.heroes, ...game.enemies]);
    for (let i = 0; i < units.length; i++) {
      for (let j = i + 1; j < units.length; j++) {
        const a = units[i];
        const b = units[j];
        const d = distance(a, b) || 0.01;
        const room = a.radius + b.radius + (a.team !== b.team ? RULES.foeGap : 0);
        const overlap = room - d;
        if (overlap <= 0) continue;
        const nx = (b.x - a.x) / d || 1;
        const nz = (b.z - a.z) / d;
        // A Pokemon holding position is never shoved; otherwise the bigger one moves less.
        const holdA = (a.team === 'hero' && !a.moving) || a.def.dummy;
        const holdB = (b.team === 'hero' && !b.moving) || b.def.dummy;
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
        u.x = u.lastX;
        u.z = u.lastZ;
        u.route = null;
      }
    }
  }

  // Where the body is drawn. The Pokemon's real position does not change during a motion.
  function bodyOffset(u) {
    const still = { x: 0, y: 0, z: 0, wide: 1, tall: 1, spin: 0 };
    const motion = u.motion;
    if (!motion || u.dead) return still;
    const pose = motion.pose(Math.min(1, motion.t / motion.time));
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
      wide: pose.wide ?? 1, tall: pose.tall ?? 1, spin: pose.spin ?? 0,
    };
  }

  function place(u, dt) {
    const body = bodyOffset(u);
    if (body.spin) {
      u.sprite.direction = (u.motion.home + body.spin) % 8;
      u.sprite.update(0);
    }
    u.sprite.stretch.wide = body.wide;
    u.sprite.stretch.tall = body.tall;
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
    const lift = u.dead ? 0 : u.lift + (u.lift ? Math.sin(game.clock * 3 + u.bob) * 0.06 : 0) + (u.liquid && u.lift ? 0.25 : 0);
    const sink = swimming ? -0.3 : 0;
    const x = u.x + body.x;
    const z = u.z + body.z;
    u.sprite.object.position.set(x, y + 0.05 + body.y + lift + sink, z);
    u.sprite.object.renderOrder = depthOrder(z) + (body.y > 0.3 ? 2000 : 0);
    u.shadow.position.set(x, ground + 0.03, z);
    u.shadow.scale.setScalar(Math.max(0.45, 1 - (body.y + lift) * 0.18)); // smaller while airborne
    u.shadow.visible = !swimming;

    if (swimming && !u.wave) {
      u.wave = new THREE.Sprite(new THREE.SpriteMaterial({ map: waterTexture(u.liquid), transparent: true, depthTest: false, depthWrite: false }));
      u.wave.center.set(0.5, 0.75);
      scene.add(u.wave);
    }
    if (u.wave) {
      u.wave.visible = swimming;
      const width = Math.max(1.1, u.radius * 2.6);
      u.wave.scale.set(width * (1 + Math.sin(game.clock * 5 + u.bob) * 0.04), 0.42, 1);
      u.wave.position.set(x, ground + 0.02, z);
      u.wave.renderOrder = u.sprite.object.renderOrder + 1;
    }
  }

  function placeProp(prop, dt) {
    if (prop.dead) {
      if (prop.breaking < 0 || !prop.sprite.object.parent) return;
      prop.breaking += dt;
      const frame = Math.min(prop.frames - 1, 1 + Math.floor(prop.breaking / 0.09));
      prop.sprite.material.map.offset.x = frame / prop.frames;
      if (prop.breaking > 0.09 * prop.frames + 0.25) scene.remove(prop.sprite.object);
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
      if (u.fade <= 0) removeUnit(u);
    }
    game.enemies = game.enemies.filter((u) => !u.dead || u.fade > 0);
  }

  function fight(dt) {
    const due = [];
    timers = timers.filter((t) => ((t.left -= dt) > 0 ? true : (due.push(t), false)));
    due.forEach((t) => t.run());

    const living = [...game.heroes, ...game.enemies].filter((u) => !u.dead);
    for (const u of living) { u.lastX = u.x; u.lastZ = u.z; }
    living.forEach((u) => updateUnit(u, dt));
    separate();
    fade(dt);

    if (!alive(game.heroes).length) {
      game.state = 'lost';
      events.over(false);
    } else if (!alive(game.enemies).length && !game.training) {
      game.state = 'cleared';
      pause = 1.1;
      timers = [];
      for (const h of alive(game.heroes)) {
        h.destination = h.target = h.ally = h.queued = h.armed = h.route = null;
        h.motion = null;
        h.moving = false;
        h.sprite.material.color.set('#ffffff');
        h.sprite.play('Idle');
      }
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
    // The grass leans away from whoever is standing in it.
    field()?.stir(game.clock, alive([...game.heroes, ...game.enemies]).filter((u) => u.inGrass).slice(0, 12));
  }

  game.clock = 0;
  Object.assign(game, { start, startTraining, setDummies, quit, advance, update, select, moveTo, attack, assist, useSkill, usePotion, disarm, plan, standFor, chest, head });
  return game;
}
