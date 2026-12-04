// What moves do beyond plain damage: stat stages, screens, weather, spikes and the moves that
// follow rules of their own. game.js asks here; the numbers of each move are in content.
import * as THREE from 'three';
import { MOVES, SELF_KINDS, TYPE_COLORS, effectiveness } from './content/index.js';
import { BOUNDS } from './bounds.js';

export const STAGE_SECONDS = 14; // how long a raised or lowered stat lasts
const STAGE = 0.25; // each stage is worth this much
const MAX_STAGE = 3;
const WEATHER_SECONDS = 20;
const SCREEN_SECONDS = 15;
const NAMES = { atk: 'Attack', def: 'Defense', spd: 'Speed', acc: 'Accuracy', eva: 'Evasion', crit: 'Critical rate' };
export const WEATHER_NAMES = { rain: 'Rain', sun: 'Sunshine', sand: 'Sandstorm', mud: 'Mud Sport', wet: 'Water Sport' };
// Timers on a unit that count down by themselves.
const TIMERS = ['guarded', 'endure', 'bond', 'grudge', 'taunt', 'root', 'stall', 'reveal'];

export const freshState = () => ({ stages: {}, flags: {} });

export function createMoveRules({ game, effects, events, tools }) {
  const { say, heal, hurt, knockOut, alive, foesOf, friendsOf, inflict, perform, terrain, swapForm } = tools;

  const stage = (u, stat) => u.stages?.[stat]?.n ?? 0;
  const factor = (n) => (n >= 0 ? 1 + STAGE * n : 1 / (1 - STAGE * n));
  const statFactor = (u, stat) => factor(stage(u, stat));
  const screens = (team) => ((game.screens ??= {})[team] ??= {});
  const has = (u, name) => (u.flags?.[name] ?? 0) > 0;

  function reset() {
    game.weather = null;
    game.screens = {};
    game.hazards = [];
  }

  function changeStat(u, stat, by, from = null) {
    if (u.dead || u.team === 'prop' || !by) return;
    if (by < 0 && from && from.team !== u.team && screens(u.team).mist > 0) { say(u, 'Mist!', 'status'); return; }
    const now = stage(u, stat);
    const next = Math.max(-MAX_STAGE, Math.min(MAX_STAGE, now + by));
    u.stages[stat] = { n: next, left: STAGE_SECONDS };
    const text = next === now ? `${NAMES[stat]} can't go further` : `${NAMES[stat]} ${by > 0 ? 'rose' : 'fell'}!`;
    say(u, text, by > 0 ? 'heal' : 'status');
  }
  const changeStats = (u, table, from) => { for (const [stat, by] of Object.entries(table ?? {})) changeStat(u, stat, by, from); };

  // ---- before a move ----------------------------------------------------------
  // Returns why a move cannot work right now, or null.
  function blocked(user, move, target) {
    if (move.whileAsleep && !user.status.sleep) return 'Only while asleep';
    if (move.asleepOnly && target && !target.status.sleep) return 'It is not asleep';
    if (move.fixed === 'counter' && !(user.lastHurt && game.clock - user.lastHurt.at < 6)) return 'Nothing to pay back';
    if (move.stored && !user.flags.stock) return 'Nothing stored';
    if (move.swallow && !user.flags.stock) return 'Nothing stored';
    if (move.transform && (!target || target.def.dummy || target.def.robot || target.team === 'prop')) return 'But it failed';
    return null;
  }

  // ---- damage ------------------------------------------------------------------
  // Whether an attack misses: lowered accuracy and raised evasion.
  function misses(attacker, target, move) {
    if (attacker.team === target.team || target.team === 'prop') return false;
    if (move.sure || has(attacker, 'aim') || (move.name === 'Thunder' && game.weather?.kind === 'rain')) return false;
    const dodge = has(target, 'reveal') ? 0 : Math.max(0, stage(target, 'eva'));
    const chance = Math.max(0, -stage(attacker, 'acc')) * 0.2 + dodge * 0.15;
    return Math.random() < chance;
  }

  // Damage that ignores the usual formula, or null.
  function fixedDamage(attacker, target, move) {
    const tough = target.def.boss || target.def.mini;
    if (move.ohko) {
      if (tough) { say(target, 'Too strong for one hit!', 'status'); return target.maxHp * 0.12; }
      return Math.random() < move.ohko ? target.hp : 0;
    }
    if (!move.fixed) return null;
    const level = attacker.def.level ?? 5 + 6 * ((game.level?.tier ?? 1) - 1);
    if (move.fixed === 'level') return 14 + level * 1.8;
    if (move.fixed === 'boom') return 34;
    if (move.fixed === 'half') return target.hp / (tough ? 8 : 2);
    if (move.fixed === 'endeavor') return Math.min(Math.max(0, target.hp - attacker.hp), tough ? target.maxHp * 0.15 : Infinity);
    return (attacker.lastHurt?.amount ?? 0) * 2; // counter, mirror coat
  }

  // Everything that scales an ordinary hit.
  function scale(attacker, target, move) {
    let k = statFactor(attacker, 'atk') / statFactor(target, 'def');
    if (target.team !== attacker.team) {
      const side = screens(target.team);
      if (move.kind === 'hit' ? side.reflect > 0 : side.light > 0) k *= 0.7;
    }
    const sky = game.weather?.kind;
    if (sky === 'rain') k *= move.type === 'water' ? 1.4 : move.type === 'fire' ? 0.7 : 1;
    if (sky === 'sun') k *= move.type === 'fire' ? 1.4 : move.type === 'water' ? 0.7 : 1;
    if (sky === 'mud' && move.type === 'electric') k *= 0.5;
    if (sky === 'wet' && move.type === 'fire') k *= 0.5;
    if (attacker.flags.powerUp === move.type) { k *= 2; attacker.flags.powerUp = null; }
    if (move.desperate) k *= 1 + 2 * (1 - attacker.hp / attacker.maxHp);
    if (move.revenge && attacker.lastHurt && game.clock - attacker.lastHurt.at < 4) k *= 2;
    if (move.chase && target.moving) k *= 2;
    if (move.random) k *= move.random[0] + Math.random() * (move.random[1] - move.random[0]);
    if (move.stored) k *= attacker.flags.stock ?? 1;
    if (move.ramp) k *= 2 ** Math.min(2, attacker.flags.ramp ?? 0);
    return k;
  }

  const criticalBonus = (attacker, move) => (move.crit ?? 0) + Math.max(0, stage(attacker, 'crit')) * 0.15 + (has(attacker, 'aim') ? 0.15 : 0);

  // A decoy takes the hit first. Returns what gets through.
  function absorb(target, amount) {
    if (!(target.flags.decoy > 0)) return amount;
    const taken = Math.min(target.flags.decoy, amount);
    target.flags.decoy -= taken;
    say(target, target.flags.decoy > 0 ? 'Decoy!' : 'Decoy broke!', 'immune');
    return amount - taken;
  }

  // After an attack landed (damage may be 0 for moves that only do something to the target).
  function landed(attacker, target, move, amount) {
    if (amount > 0) target.lastHurt = { amount, by: attacker, at: game.clock };
    const lucky = Math.random() < (move.chance ?? 1);
    if (move.foe && !target.dead && lucky) changeStats(target, move.foe, attacker);
    if (move.self && !SELF_KINDS.has(move.kind) && lucky) changeStats(attacker, move.self, attacker);
    if (move.randomStatus && Math.random() < 0.2) {
      inflict(target, { id: move.randomStatus[Math.floor(Math.random() * move.randomStatus.length)], seconds: 3 });
    }
    if (move.recoil && amount > 0) hurt(attacker, Math.max(1, Math.round(amount * move.recoil)));
    if (move.coins && attacker.team === 'hero' && !target.flags.paid && target.team !== 'prop' && !game.lesson) {
      target.flags.paid = true; // once per enemy
      events.loot(move.coins);
      say(target, `+${move.coins} coins`, 'heal');
    }
    if (move.split && !target.dead && !attacker.dead) {
      // Bosses keep their HP: sharing it would end the fight at once.
      if (target.def.boss || target.def.mini) say(target, 'Too strong to share with!', 'status');
      else {
        const half = Math.round((attacker.hp + target.hp) / 2);
        for (const u of [attacker, target]) {
          if (u.hp < half) heal(u, half - u.hp);
          else if (u.hp > half) hurt(u, u.hp - half, true);
        }
      }
    }
    if (move.breaks) { const side = screens(target.team); side.light = side.reflect = 0; }
    if (move.reveal) { target.flags.reveal = 15; delete target.stages.eva; say(target, 'Spotted!', 'status'); }
    if (move.stall) { target.flags.stall = move.stall; say(target, 'Recharge slowed!', 'status'); }
    if (move.swapStats) { [attacker.stages, target.stages] = [target.stages, attacker.stages]; say(target, 'Swapped!', 'status'); }
    if (move.copyAbility) { attacker.ability = target.ability; say(attacker, target.ability.name || 'No ability', 'status'); }
    if (move.hazard) {
      game.hazards.push({ x: target.x, z: target.z, y: target.groundY ?? 0, radius: 1.5, left: move.hazard, team: target.team, next: 0 });
    }
    if (move.curse) {
      if (attacker.types?.includes('ghost')) {
        hurt(attacker, Math.round(attacker.hp / 2));
        inflict(target, { id: 'nightmare', seconds: 9 });
      } else changeStats(attacker, { atk: 1, def: 1, spd: -1 }, attacker);
    }
    if (move.transform) swapForm(attacker, target);
  }

  // What happens to the user once a move has been used, hit or miss.
  function used(user, move) {
    if (move.ramp) user.flags.ramp = (user.flags.ramp ?? 0) + 1;
    else user.flags.ramp = 0;
    if (user.flags.aim && !move.aim) user.flags.aim--;
    if (move.shed) { delete user.status.seed; delete user.status.bind; }
    if (move.stored) user.flags.stock = 0;
    if (move.selfStatus) inflict(user, move.selfStatus);
    if (move.faints && !user.dead) hurt(user, user.hp, true);
  }

  // ---- moves on yourself, your side, or every foe near you -----------------------
  const RESISTS = (type) => Object.keys(TYPE_COLORS).find((t) => effectiveness(type, [t]) < 1);

  function onSelf(user, move) {
    if (move.costs) {
      const cost = Math.round(user.maxHp * move.costs);
      if (user.hp <= cost) { say(user, 'Not enough HP', 'status'); return; }
      hurt(user, cost);
    }
    if (move.self) changeStats(user, move.self, user);
    if (move.mend) heal(user, user.maxHp * move.mend * (move.sunny && game.weather?.kind === 'sun' ? 1.6 : 1));
    if (move.cure) { user.status = {}; say(user, 'Cured!', 'heal'); }
    if (move.guarded) user.flags.guarded = move.guarded;
    if (move.endure) user.flags.endure = move.endure;
    if (move.bond) user.flags.bond = move.bond;
    if (move.grudge) user.flags.grudge = move.grudge;
    if (move.aim) user.flags.aim = move.aim;
    if (move.taunt) user.flags.taunt = move.taunt;
    if (move.root) user.flags.root = move.root;
    if (move.decoy) { user.flags.decoy = Math.round(user.maxHp * move.decoy); say(user, 'Decoy!', 'status'); }
    if (move.powerUp) user.flags.powerUp = move.powerUp;
    if (move.stock) user.flags.stock = Math.min(3, (user.flags.stock ?? 0) + move.stock);
    if (move.swallow) { heal(user, user.maxHp * 0.2 * user.flags.stock); user.flags.stock = 0; }
    if (move.nothing) say(user, 'But nothing happened!', 'status');
    if (move.selfStatus) inflict(user, move.selfStatus);
    if (move.warp) warp(user);
    if (move.pass) {
      const friend = friendsOf(user).filter((f) => f !== user).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
      if (friend) { friend.stages = { ...friend.stages, ...user.stages }; user.stages = {}; say(friend, 'Boosts received!', 'heal'); } else say(user, 'No friend to pass to', 'status');
    }
    if (move.copyStats) {
      const best = foesOf(user).filter((f) => f.team !== 'prop')
        .sort((a, b) => Object.values(b.stages).reduce((s, v) => s + v.n, 0) - Object.values(a.stages).reduce((s, v) => s + v.n, 0))[0];
      if (best) user.stages = structuredClone(best.stages);
      say(user, 'Copied!', 'status');
    }
    if (move.retype) {
      const type = move.retype === 'move' ? MOVES[user.def.skills[0] ?? user.def.basic].type
        : move.retype === 'resist' ? RESISTS(MOVES[user.lastHurt?.by?.def.basic]?.type ?? 'normal')
          : { cave: 'rock', ice: 'ice', cape: 'water', harbor: 'water', volcano: 'ground', forest: 'grass', route: 'grass' }[game.level?.look] ?? 'normal';
      user.types = [type ?? 'normal'];
      say(user, `Became ${user.types[0]} type`, 'status');
    }
  }

  // Teleport to the open spot farthest from every foe.
  function warp(user) {
    const foes = foesOf(user).filter((f) => f.team !== 'prop');
    let best = null;
    for (let x = BOUNDS.minX + 0.6; x <= BOUNDS.maxX - 0.6; x += 1.5) {
      for (let z = BOUNDS.minZ + 0.6; z <= BOUNDS.maxZ - 0.6; z += 1.5) {
        const spot = terrain()?.nearestStand(user.way, x, z) ?? { x, z };
        const room = Math.min(99, ...foes.map((f) => Math.hypot(f.x - spot.x, f.z - spot.z))) - Math.hypot(user.x - spot.x, user.z - spot.z) * 0.1;
        if (!best || room > best.room) best = { ...spot, room };
      }
    }
    if (!best) return;
    user.x = best.x;
    user.z = best.z;
    user.groundY = terrain()?.heightAt(best.x, best.z) ?? 0;
    user.destination = user.route = user.slot = null;
  }

  function onParty(user, move) {
    const team = friendsOf(user);
    if (move.screen) screens(user.team)[move.screen] = SCREEN_SECONDS;
    if (move.weather) { game.weather = { kind: move.weather, left: WEATHER_SECONDS }; events.banner(WEATHER_NAMES[move.weather]); }
    if (move.haze) [...game.heroes, ...game.enemies].forEach((u) => { u.stages = {}; });
    if (move.cure) team.forEach((u) => { u.status = {}; say(u, 'Cured!', 'heal'); });
    if (move.team) team.forEach((u) => changeStats(u, move.team, user));
    if (move.mendAll) team.forEach((u) => heal(u, u.maxHp * move.mendAll));
    if (move.screen) team.forEach((u) => say(u, `${move.name}!`, 'status'));
  }

  // One foe caught by a move that reaches all of them near the user.
  function onFoe(user, move, foe) {
    if (foe.team === 'prop' || foe.dead) return;
    if (foe.flags.guarded > 0) { say(foe, 'Protected!', 'immune'); return; }
    if (move.foe) changeStats(foe, move.foe, user);
    if (move.status) inflict(foe, move.status);
    if (move.push) {
      const spot = terrain()?.nearestStand(foe.way, Math.min(BOUNDS.maxX - 0.4, foe.x + move.push), foe.z);
      if (spot) { foe.x = spot.x; foe.z = spot.z; foe.route = foe.slot = null; foe.groundY = terrain().heightAt(spot.x, spot.z); }
    }
  }

  // ---- borrowed moves -------------------------------------------------------------
  const BORROWABLE = () => Object.keys(MOVES).filter((id) => {
    const m = MOVES[id];
    return m.power > 20 && !m.borrow && !m.faints && !m.whileAsleep && !m.asleepOnly && !m.stored && !m.fixed && !id.endsWith('Basic');
  });
  const pick = (list) => list[Math.floor(Math.random() * list.length)];

  function borrow(user, move, target) {
    const foe = target && !target.dead && target.team !== user.team ? target
      : foesOf(user).filter((f) => f.team !== 'prop').sort((a, b) => Math.hypot(a.x - user.x, a.z - user.z) - Math.hypot(b.x - user.x, b.z - user.z))[0];
    let id = null;
    if (move.borrow === 'random') id = pick(BORROWABLE());
    else if (move.borrow === 'own') id = pick(user.def.skills.filter((s) => !MOVES[s].borrow && !MOVES[s].whileAsleep));
    else id = foe?.lastMove ?? foe?.def.basic;
    if (!id || MOVES[id].borrow || (!foe && !SELF_KINDS.has(MOVES[id].kind))) { say(user, 'But it failed', 'status'); return; }
    events.popup(tools.head(user), MOVES[id].name, 'move skill');
    if (move.boost) user.boost = Math.max(user.boost, 1);
    perform(user, id, SELF_KINDS.has(MOVES[id].kind) ? null : foe);
  }

  // ---- every frame -------------------------------------------------------------------
  // Timers on one unit; `second` is true once a second.
  function tick(u, dt, second) {
    for (const [stat, entry] of Object.entries(u.stages)) if ((entry.left -= dt) <= 0) delete u.stages[stat];
    for (const name of TIMERS) if (u.flags[name] > 0) u.flags[name] -= dt;
    if (!second) return;
    if (u.flags.root > 0) heal(u, u.maxHp * 0.04);
    if (u.status.seed > 0 && u.seeder && !u.seeder.dead) heal(u.seeder, 5);
    if (u.status.confusion > 0 && Math.random() < 0.3) {
      hurt(u, Math.max(1, Math.round(u.maxHp * 0.03)));
      u.busy = Math.max(u.busy, 0.8);
      say(u, 'Hurt in confusion!', 'status');
    }
  }

  // A status that has just run out.
  function expired(u, id) {
    if (id === 'drowsy') inflict(u, { id: 'sleep', seconds: 4 });
    if (id === 'perish') {
      if (u.def.boss || u.def.mini) hurt(u, Math.round(u.maxHp * 0.3));
      else knockOut(u);
    }
  }

  // Someone was knocked out by `by`.
  function fell(u, by) {
    if (!by || by.dead || by.team === u.team) return;
    if (u.flags.bond > 0) {
      say(by, 'Destiny Bond!', 'status');
      if (by.def.boss || by.def.mini) hurt(by, Math.round(by.maxHp * 0.3)); else knockOut(by);
    }
    if (u.flags.grudge > 0 && !by.dead) inflict(by, { id: 'disable', seconds: 8 });
  }

  function world(dt) {
    if (game.weather && (game.weather.left -= dt) <= 0) game.weather = null;
    for (const side of Object.values(game.screens ?? {})) for (const key in side) side[key] -= dt;
    game.sandClock = (game.sandClock ?? 0) + dt;
    if (game.weather?.kind === 'sand' && game.sandClock >= 1) {
      game.sandClock = 0;
      for (const u of alive([...game.heroes, ...game.enemies])) {
        if (u.def.dummy || u.types.some((t) => ['rock', 'ground', 'steel'].includes(t))) continue;
        hurt(u, 3);
      }
    }
    for (const spikes of game.hazards ?? []) {
      spikes.left -= dt;
      if ((spikes.next -= dt) > 0) continue;
      spikes.next = 1;
      effects.run({ hit: [{ a: 'stoneEdge', s: 0.5, n: 4, spread: 1.8, tint: '#b8b8c0' }] }, { to: new THREE.Vector3(spikes.x, spikes.y + 0.2, spikes.z), onImpact: () => {} });
      for (const u of alive([...game.heroes, ...game.enemies])) {
        if (u.team !== spikes.team || u.way.mode === 'fly' || u.way.mode === 'hover') continue;
        if (Math.hypot(u.x - spikes.x, u.z - spikes.z) < spikes.radius + u.radius * 0.4) hurt(u, 10);
      }
    }
    if (game.hazards) game.hazards = game.hazards.filter((h) => h.left > 0);
  }

  return {
    reset, stage, statFactor, has, screens, changeStats, blocked, misses, fixedDamage, scale, criticalBonus, absorb,
    landed, used, onSelf, onParty, onFoe, borrow, tick, expired, fell, world,
  };
}
