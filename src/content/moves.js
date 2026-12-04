// Every move in the game. To add one, copy a line, change it, and give its id to a unit.
//
//   type      one of the types in types.js
//   kind      hit (contact) | shot (projectile) | line (everything in a straight line)
//             blast (area around the target) | nova (area around the user)
//             warned (red circle first) | guard | boost | heal | healAll
//   power     damage, or HP restored for heals
//   range     how close the user must be (above 1.5 counts as ranged)
//   cooldown  seconds to recharge
//   status    optional { id: burn|poison|paralysis|freeze|sleep|slow, seconds, chance }
//   drain     optional share of the damage that heals the user
//   friendly  true: an area move that also hits your own side inside its radius (the user is safe).
//             Walk friends out of the area first, or use it when only foes are near.
//   motion    how the user's body moves, from motions.js
//   icon      an effect from fx.js; the buttons show the type's symbol (symbols.js), not this
//   fx        how it looks, built from the effects in fx.js (plus the still pictures
//             "bolt" and "stinger"). Any mix of:
//               travel  thrown from the user: { a, n, s, speed, arc, spin, gap, aim, tint, trail }
//               hit     bursts on the target: [{ a, s, n, spread, at, tint, y, time }]
//               area    scattered over the area: same settings as hit
//               ring    spreading outwards from the middle: [{ a, s, n, at }]
//               fall    dropping from the sky: { a, n, s }
//               aura    around the user while it lasts: { a, s, tint }
//               rain    onto every friend: { a, n, s }
//               shake   true to shake the screen

import { LOOKS } from './looks.js';
import { GAME_MOVES } from './gameMoves.js';
import { SPECIAL_MOVES } from './baseStats.js';

const status = (id, seconds, chance = 1) => ({ id, seconds, chance });
// one burst of an effect
const b = (a, s = 0.8, more = {}) => ({ a, s, ...more });

export const MOVES = {
  // ---- basic attacks ----------------------------------------------------
  tackle: { name: 'Tackle', type: 'normal', kind: 'hit', motion: 'charge', power: 14, range: 0.5, cooldown: 1.3, icon: 'impact', iconAt: 0.9, info: 'Body hit',
    fx: { hit: [b('impact', 0.7), b('puff', 0.9, { y: -0.5 })] } },
  scratch: { name: 'Scratch', type: 'normal', kind: 'hit', motion: 'swipe', power: 18, range: 0.5, cooldown: 1.0, icon: 'scratch', info: 'Claw swipe',
    fx: { hit: [b('scratch', 1.2), b('scratch', 1.2, { x: 0.5, at: 0.07 }), b('impact', 0.5, { at: 0.1 })] } },
  swift: { name: 'Swift', type: 'normal', kind: 'shot', motion: 'recoil', power: 12, range: 4.5, cooldown: 1.1, icon: 'star', info: 'Star volley',
    fx: { travel: { a: 'star', n: 3, s: 1.3, speed: 13, arc: 0.5, spin: 9 }, hit: [b('starBurst', 0.55)] } },
  echoedVoice: { name: 'Echoed Voice', type: 'normal', kind: 'shot', motion: 'hop', power: 10, range: 4.5, cooldown: 1.4, icon: 'ring', iconAt: 0.5, info: 'Sound rings',
    fx: { travel: { a: 'ring', n: 3, s: 0.7, speed: 10, gap: 0.11, tint: '#ffc8e6' }, hit: [b('ring', 1.1, { tint: '#ffc8e6' })] } },
  vineWhip: { name: 'Vine Whip', type: 'grass', kind: 'hit', motion: 'lash', power: 17, range: 2.0, cooldown: 1.2, icon: 'leaf', iconAt: 0, info: 'Long lash',
    fx: { hit: [b('leaf', 1.5), b('slash', 0.8, { tint: '#8dff6a' }), b('impact', 0.5, { at: 0.12 })] } },
  hexBolt: { name: 'Astonish', type: 'ghost', kind: 'shot', motion: 'recoil', power: 15, range: 4.5, cooldown: 1.2, icon: 'shadowBall', info: 'Dark puff',
    fx: { travel: { a: 'shadowBall', n: 1, s: 0.8, speed: 11 }, hit: [b('shadowHit', 0.9)] } },
  forcePalm: { name: 'Force Palm', type: 'fighting', kind: 'hit', motion: 'punch', power: 19, range: 0.5, cooldown: 1.1, icon: 'palm', iconAt: 0.9, info: 'Palm strike', status: status('paralysis', 3, 0.15),
    fx: { hit: [b('palm', 0.7), b('impact', 0.7, { at: 0.08 })] } },
  karateChop: { name: 'Karate Chop', type: 'fighting', kind: 'hit', motion: 'chop', power: 21, range: 0.5, cooldown: 1.2, icon: 'chop', info: 'Sharp chop',
    fx: { hit: [b('chop', 0.85), b('impact', 0.7, { at: 0.18 })] } },
  confusion: { name: 'Confusion', type: 'psychic', kind: 'shot', motion: 'hop', power: 14, range: 4.5, cooldown: 1.3, icon: 'psyHit', iconAt: 0.12, info: 'Mind pulse',
    fx: { travel: { a: 'ring', n: 3, s: 0.8, speed: 11, tint: '#ff8fd0' }, hit: [b('psyHit', 0.65, { time: 0.45 })] } },
  iceShard: { name: 'Ice Shard', type: 'ice', kind: 'shot', motion: 'recoil', power: 15, range: 4.5, cooldown: 1.2, icon: 'iceChunk', iconAt: 0, info: 'Ice spike',
    fx: { travel: { a: 'iceChunk', n: 2, s: 1.4, speed: 14 }, hit: [b('iceBurst', 0.7, { time: 0.45 })] } },
  wingAttack: { name: 'Wing Attack', type: 'flying', kind: 'hit', motion: 'dive', power: 11, range: 0.5, cooldown: 1.5, icon: 'feather', info: 'Wing slap',
    fx: { hit: [b('wing', 0.8, { time: 0.45 }), b('airSlash', 1, { at: 0.05 }), b('feather', 0.9, { n: 3, spread: 1.4, at: 0.1, time: 0.6, fall: 0.7 })] } },
  lick: { name: 'Lick', type: 'ghost', kind: 'hit', motion: 'lunge', power: 12, range: 0.6, cooldown: 1.7, icon: 'lick', iconAt: 0.6, info: 'Chilling lick', status: status('paralysis', 3, 0.2),
    fx: { hit: [b('lick', 1.1, { time: 0.4, tint: '#ff6a9a' }), b('shadowHit', 0.7, { at: 0.2 })] } },

  // ---- Squirtle line ------------------------------------------------------
  bite: { name: 'Bite', type: 'dark', kind: 'hit', motion: 'chomp', power: 55, range: 0.6, cooldown: 5, icon: 'bite', info: 'Heavy chomp',
    fx: { hit: [b('bite', 0.75, { time: 0.4 }), b('bigImpact', 0.6, { at: 0.25 })], shake: true } },
  waterGun: { name: 'Water Gun', type: 'water', kind: 'shot', motion: 'recoil', power: 30, range: 6, cooldown: 6, icon: 'waterBall', iconAt: 0.25, info: 'Water jet',
    fx: { travel: { a: 'waterDrop', n: 14, s: 1.15, speed: 13, gap: 0.028, trail: 'waterBall' }, hit: [b('splash', 1.1, { time: 0.4 }), b('aquaSplash', 1.6, { at: 0.12, time: 0.5 }), b('waveRing', 0.9, { at: 0.1 })] } },
  withdraw: { name: 'Withdraw', type: 'water', kind: 'guard', motion: 'spin', power: 0, range: 0, cooldown: 14, duration: 6, icon: 'shield', info: 'Takes less damage',
    fx: { aura: { a: 'aquaRing', s: 0.7 }, hit: [b('shield', 0.9, { time: 0.6 })] } },

  // ---- Charmander line -----------------------------------------------------
  ember: { name: 'Ember', type: 'fire', kind: 'shot', motion: 'recoil', power: 36, range: 6, cooldown: 4, icon: 'ember', iconAt: 0.4, info: 'Fire volley', status: status('burn', 4, 0.2),
    fx: { travel: { a: 'ember', n: 3, s: 1.5, speed: 10, arc: 0.8 }, hit: [b('fireBurst', 0.7, { time: 0.45 }), b('ember', 1.4, { n: 3, spread: 1.2, at: 0.1 })] } },
  flamethrower: { name: 'Flamethrower', type: 'fire', kind: 'line', motion: 'brace', power: 60, range: 5.5, width: 1.0, cooldown: 10, icon: 'flame', iconAt: 0.12, info: 'Burns a line', status: status('burn', 4, 0.3),
    fx: { travel: { a: 'flame', n: 24, s: 0.9, speed: 11, gap: 0.025, wob: 1.1 }, hit: [b('fireBurst', 0.9, { time: 0.45 })], shake: true } },
  dragonClaw: { name: 'Dragon Claw', type: 'dragon', kind: 'hit', motion: 'swipe', power: 70, range: 0.7, cooldown: 7, icon: 'fireSlash', iconAt: 0.7, info: 'Huge slash',
    fx: { hit: [b('dragonRings', 1.1, { tint: '#a07bff', time: 0.5 }), b('fireSlash', 1.2, { tint: '#b99bff' }), b('scratch', 2, { at: 0.12, tint: '#b99bff' }), b('bigImpact', 0.7, { at: 0.2 })], shake: true } },

  // ---- Pikachu line ----------------------------------------------------------
  thunderShock: { name: 'Thunder Shock', type: 'electric', kind: 'shot', motion: 'hop', power: 32, range: 6, cooldown: 4, icon: 'shockWave', info: 'Spark ball', status: status('paralysis', 3, 0.2),
    fx: { travel: { a: 'shockWave', n: 1, s: 1.1, speed: 14 }, hit: [b('discharge', 0.6, { time: 0.4 }), b('spark', 0.8, { at: 0.12 })] } },
  thunderbolt: { name: 'Thunderbolt', type: 'electric', kind: 'blast', motion: 'float', power: 62, range: 6.5, radius: 1.5, cooldown: 10, icon: 'discharge', iconAt: 0.12, info: 'Strikes an area', status: status('paralysis', 4, 0.3),
    fx: { hit: [b('bolt', 1, { n: 3, spread: 1, time: 0.28 }), b('discharge', 0.9, { at: 0.1, time: 0.5 })], area: [b('spark', 0.75, { n: 5, at: 0.15 })], shake: true } },
  ironTail: { name: 'Iron Tail', type: 'steel', kind: 'hit', motion: 'tail', power: 48, range: 0.7, cooldown: 6, icon: 'flash', iconAt: 0.5, info: 'Steel strike',
    fx: { hit: [b('slash', 1.1, { tint: '#dfeaff' }), b('flash', 1.6, { at: 0.12 }), b('bigImpact', 0.55, { at: 0.2 })], shake: true } },
  thunderWave: { name: 'Thunder Wave', type: 'electric', kind: 'shot', motion: 'recoil', power: 4, range: 5, cooldown: 12, icon: 'spark', iconAt: 0.6, info: 'Paralyses', status: status('paralysis', 6),
    fx: { travel: { a: 'spark', n: 4, s: 0.55, speed: 9, gap: 0.09 }, hit: [b('shockWave', 1.4, { time: 0.6 })] } },

  // ---- Happiny line --------------------------------------------------------------
  healPulse: { name: 'Heal Pulse', type: 'fairy', kind: 'heal', motion: 'hop', power: 170, range: 99, cooldown: 7, icon: 'sparkle', iconAt: 0.5, info: 'Heals the weakest',
    fx: { travel: { a: 'ring', n: 3, s: 0.8, speed: 9, gap: 0.12, tint: '#9dffb0' }, hit: [b('healGlow', 0.8, { time: 0.45 }), b('sparkle', 1.6, { n: 6, spread: 1.6, at: 0.1, fall: -0.8 })] } },
  lifeDew: { name: 'Life Dew', type: 'water', kind: 'healAll', motion: 'hop', power: 90, range: 0, cooldown: 14, icon: 'bubble', iconAt: 0.3, info: 'Heals everyone',
    fx: { rain: { a: 'waterDrop', n: 6, s: 0.9 }, hit: [b('splash', 0.8, { y: -0.6 }), b('sparkle', 1.4, { n: 3, spread: 1.2 })] } },
  eggBomb: { name: 'Egg Bomb', type: 'normal', kind: 'blast', motion: 'toss', power: 48, range: 6, radius: 1.6, cooldown: 7, icon: 'egg', iconAt: 0, info: 'Blasts an area',
    fx: { travel: { a: 'egg', n: 1, s: 1.5, speed: 8, arc: 2.2 }, hit: [b('eggBlast', 2.4, { time: 0.4 }), b('smoke', 1.2, { at: 0.2 })], area: [b('starBurst', 0.45, { n: 4, at: 0.1 })], shake: true } },

  // ---- Bulbasaur line ----------------------------------------------------------------
  razorLeaf: { name: 'Razor Leaf', type: 'grass', kind: 'shot', motion: 'spin', power: 40, range: 6, cooldown: 4, icon: 'leaf', info: 'Spinning leaves',
    fx: { travel: { a: 'leaf', n: 6, s: 1.1, speed: 12, arc: 0.7, gap: 0.05 }, hit: [b('slash', 0.8, { tint: '#8dff6a' }), b('leaf', 1, { n: 4, spread: 1.5, time: 0.4 })] } },
  solarBeam: { name: 'Solar Beam', type: 'grass', kind: 'line', motion: 'brace', power: 85, range: 6.5, width: 0.9, cooldown: 13, icon: 'solar', info: 'Burns a line',
    fx: { travel: { a: 'solar', n: 30, s: 2.4, speed: 18, gap: 0.016 }, hit: [b('healGlow', 0.9, { tint: '#fff6a0', time: 0.4 }), b('magicLeaf', 1.2, { n: 3, spread: 1.4 })], shake: true } },
  sleepPowder: { name: 'Sleep Powder', type: 'grass', kind: 'blast', motion: 'spin', power: 0, range: 5, radius: 1.6, cooldown: 14, icon: 'puff', iconAt: 0.4, info: 'Puts to sleep', status: status('sleep', 5),
    fx: { area: [b('puff', 0.9, { n: 5, tint: '#a8ffb8', time: 0.8 }), b('petal', 0.8, { n: 3, time: 1.1 })] } },

  // ---- Gastly line --------------------------------------------------------------------
  shadowBall: { name: 'Shadow Ball', type: 'ghost', kind: 'shot', motion: 'recoil', power: 55, range: 6, cooldown: 5, icon: 'shadowBall', info: 'Dark orb',
    fx: { travel: { a: 'shadowBall', n: 1, s: 1.5, speed: 10, trail: 'shadowHit' }, hit: [b('psyHit', 0.8, { tint: '#8a6aff', time: 0.45 }), b('shadowHit', 1.2, { at: 0.1 })], shake: true } },
  hypnosis: { name: 'Hypnosis', type: 'psychic', kind: 'shot', motion: 'float', power: 0, range: 5, cooldown: 12, icon: 'ring', iconAt: 0.7, info: 'Puts to sleep', status: status('sleep', 6),
    fx: { travel: { a: 'ring', n: 5, s: 0.9, speed: 7, gap: 0.12, tint: '#c79bff' }, hit: [b('psyHit', 0.6, { time: 0.6 })] } },
  sludgeBomb: { name: 'Sludge Bomb', type: 'poison', kind: 'blast', motion: 'toss', power: 50, range: 5.5, radius: 1.5, cooldown: 8, icon: 'sludge', info: 'Poisons an area', status: status('poison', 5, 0.5),
    fx: { travel: { a: 'sludge', n: 1, s: 1.6, speed: 9, arc: 1.8, tint: '#d68aff' }, hit: [b('poisonBurst', 0.9, { time: 0.55 })], area: [b('sludge', 1, { n: 5, tint: '#d68aff', time: 0.5 })] } },

  // ---- Riolu line ------------------------------------------------------------------
  auraSphere: { name: 'Aura Sphere', type: 'fighting', kind: 'shot', motion: 'recoil', power: 48, range: 6, cooldown: 5, icon: 'aura', info: 'Aura orb',
    fx: { travel: { a: 'aura', n: 1, s: 0.8, speed: 12 }, hit: [b('waveRing', 1.2), b('bigImpact', 0.7)], shake: true } },
  closeCombat: { name: 'Close Combat', type: 'fighting', kind: 'hit', motion: 'flurry', power: 90, range: 0.6, cooldown: 11, icon: 'flurry', info: 'Flurry of blows',
    fx: { hit: [b('flurry', 0.9, { time: 0.6 }), b('impact', 0.7, { n: 5, spread: 1.4, at: 0.1 }), b('bigImpact', 0.9, { at: 0.5 })], shake: true } },
  metalClaw: { name: 'Metal Claw', type: 'steel', kind: 'hit', motion: 'swipe', power: 45, range: 0.6, cooldown: 5, icon: 'metalClaw', info: 'Steel claws',
    fx: { hit: [b('metalClaw', 1.2, { time: 0.45 }), b('flash', 1.2, { at: 0.2 })] } },

  // ---- Machop line -------------------------------------------------------------------
  dynamicPunch: { name: 'Dynamic Punch', type: 'fighting', kind: 'hit', motion: 'punch', power: 85, range: 0.6, cooldown: 9, icon: 'dizzy', info: 'Slows the target', status: status('slow', 4),
    fx: { hit: [b('bigImpact', 1.1, { time: 0.5 }), b('dizzy', 0.8, { at: 0.1, time: 0.6 })], shake: true } },
  bulkUp: { name: 'Bulk Up', type: 'fighting', kind: 'boost', motion: 'hop', power: 0, range: 0, cooldown: 16, duration: 8, icon: 'dragonRings', info: 'Hits harder',
    fx: { aura: { a: 'dragonRings', s: 0.9, tint: '#ff9a4a' }, hit: [b('fireBurst', 0.7)] } },
  rockTomb: { name: 'Rock Tomb', type: 'rock', kind: 'blast', motion: 'stomp', power: 42, range: 5, radius: 1.3, cooldown: 7, icon: 'rock', iconAt: 0, info: 'Slows an area', status: status('slow', 3),
    fx: { fall: { a: 'rock', n: 7, s: 1.8 }, hit: [b('rockSmash', 0.9)], area: [b('smoke', 0.9, { n: 3 })], shake: true } },

  // ---- Ralts line -----------------------------------------------------------------
  psychic: { name: 'Psychic', type: 'psychic', kind: 'blast', motion: 'float', power: 58, range: 6, radius: 1.4, cooldown: 8, icon: 'psyHit', iconAt: 0.3, info: 'Crushes an area',
    fx: { hit: [b('psyHit', 1.1, { time: 0.8 })], area: [b('ring', 1, { n: 4, tint: '#ff8fd0', at: 0.1 })], shake: true } },
  moonblast: { name: 'Moonblast', type: 'fairy', kind: 'shot', motion: 'float', power: 60, range: 6, cooldown: 7, icon: 'moon', info: 'Moon orb',
    fx: { travel: { a: 'moon', n: 1, s: 1.2, speed: 10, trail: 'moonGlow' }, hit: [b('moonGlow', 1.2, { time: 0.55 }), b('healGlow', 0.7, { tint: '#ffd0f0' })] } },

  // ---- Lapras and Snorlax -----------------------------------------------------------
  iceBeam: { name: 'Ice Beam', type: 'ice', kind: 'line', motion: 'brace', power: 55, range: 6, width: 0.8, cooldown: 9, icon: 'iceChunk', iconAt: 0, info: 'Freezes a line', status: status('freeze', 2.5, 0.35),
    fx: { travel: { a: 'iceChunk', n: 22, s: 1.4, speed: 15, gap: 0.022, trail: 'iceBurst' }, hit: [b('iceBurst', 1, { time: 0.55 }), b('bubble', 1.8, { tint: '#d8f6ff' })] } },
  surf: { friendly: true, name: 'Surf', type: 'water', kind: 'nova', motion: 'wave', power: 52, range: 0, radius: 3.0, cooldown: 11, icon: 'aquaSplash', iconAt: 0.25, info: 'Waves all around',
    fx: { ring: [b('aquaSplash', 1.6, { n: 10, time: 0.6 }), b('splash', 1.3, { n: 12, at: 0.14 }), b('waterBall', 1, { n: 8, at: 0.08 })], hit: [b('waveRing', 2.2, { time: 0.5 })], shake: true } },

  bodySlam: { name: 'Body Slam', type: 'normal', kind: 'hit', motion: 'slam', power: 80, range: 1.6, cooldown: 8, icon: 'bigImpact', iconAt: 0.2, info: 'Leaps and crashes down', status: status('paralysis', 3, 0.3),
    fx: { hit: [b('starBurst', 1.4, { time: 0.5 }), b('smoke', 1.7, { y: -0.7 }), b('waveRing', 1.8, { tint: '#fff2d0', y: -0.7 })], area: [b('puff', 0.8, { n: 6, time: 0.5 }), b('rockBits', 1.4, { n: 5, fall: -1.2, time: 0.5 })], shake: true } },

  // ---- flying -------------------------------------------------------------------------
  gust: { name: 'Gust', type: 'flying', kind: 'shot', motion: 'flap', power: 18, range: 4.5, cooldown: 6, icon: 'gustRing', iconAt: 0.6, info: 'Wind blades',
    fx: { travel: { a: 'windBlade', n: 4, s: 1.4, speed: 11, arc: 0.5 }, hit: [b('gust', 0.9, { time: 0.7 }), b('gustRing', 1.1, { at: 0.1 }), b('feather', 0.8, { n: 3, spread: 1.4, fall: 0.8, time: 0.7 })] } },
  peck: { name: 'Peck', type: 'flying', kind: 'hit', motion: 'peck', power: 12, range: 0.5, cooldown: 1.4, icon: 'impact', iconAt: 0.9, info: 'Sharp beak',
    fx: { hit: [b('airSlash', 0.9), b('impact', 0.6, { at: 0.1 }), b('feather', 0.7, { n: 2, spread: 1, fall: 0.7, time: 0.5 })] } },
  hurricane: { name: 'Hurricane', type: 'flying', kind: 'warned', motion: 'flap', power: 26, range: 99, radius: 1.4, delay: 1.5, cooldown: 11, everyone: true, enraged: true, icon: 'gust', info: 'Whirlwinds on everyone',
    fx: { hit: [b('gust', 1.6, { time: 1.0 }), b('gustRing', 1.7, { n: 2, spread: 0.5, at: 0.15 })], area: [b('feather', 0.9, { n: 5, fall: 1, time: 0.9 }), b('windBlade', 1.2, { n: 4, at: 0.1 })], shake: true } },

  pinMissile: { name: 'Pin Missile', type: 'bug', kind: 'shot', motion: 'recoil', power: 20, range: 5, cooldown: 6, icon: 'poisonBurst', iconAt: 0.2, info: 'Needle volley',
    fx: { travel: { a: 'stinger', n: 5, s: 0.8, speed: 13, gap: 0.07, aim: true }, hit: [b('impact', 0.6, { n: 3, spread: 1 })] } },
  fireStorm: { name: 'Fire Blast', type: 'fire', kind: 'warned', motion: 'brace', power: 30, range: 99, radius: 1.4, delay: 1.5, cooldown: 12, everyone: true, enraged: true, icon: 'fireBurst', iconAt: 0.15, info: 'Fire on everyone',
    status: status('burn', 3, 0.4), fx: { hit: [b('flame', 2.2, { time: 0.7 }), b('fireBurst', 1.3, { at: 0.1 })], area: [b('ember', 1.8, { n: 5 })], shake: true } },
  thunderStorm: { name: 'Thunder', type: 'electric', kind: 'warned', motion: 'float', power: 30, range: 99, radius: 1.4, delay: 1.4, cooldown: 11, everyone: true, enraged: true, icon: 'discharge', iconAt: 0.05, info: 'Lightning on everyone',
    status: status('paralysis', 3, 0.3), fx: { hit: [b('bolt', 1.2, { n: 3, spread: 1, time: 0.3 }), b('discharge', 1, { at: 0.1 })], area: [b('spark', 0.8, { n: 4 })], shake: true } },

  // ---- basic attacks by type ------------------------------------------------
  fireFang: { name: 'Fire Fang', type: 'fire', kind: 'hit', motion: 'chomp', power: 15, range: 0.5, cooldown: 1.2, icon: 'fireBurst', info: 'Close attack', fx: { hit: [b('fireBurst', 0.6, { time: 0.35 }), b('impact', 0.5, { at: 0.08 })] } },
  aquaTail: { name: 'Aqua Tail', type: 'water', kind: 'hit', motion: 'tail', power: 15, range: 0.5, cooldown: 1.2, icon: 'splash', info: 'Close attack', fx: { hit: [b('splash', 0.6, { time: 0.35 }), b('impact', 0.5, { at: 0.08 })] } },
  sparkTouch: { name: 'Spark', type: 'electric', kind: 'hit', motion: 'charge', power: 15, range: 0.5, cooldown: 1.2, icon: 'spark', info: 'Close attack', fx: { hit: [b('spark', 0.6, { time: 0.35 }), b('impact', 0.5, { at: 0.08 })] } },
  iceFang: { name: 'Ice Fang', type: 'ice', kind: 'hit', motion: 'chomp', power: 15, range: 0.5, cooldown: 1.2, icon: 'iceBurst', info: 'Close attack', fx: { hit: [b('iceBurst', 0.6, { time: 0.35 }), b('impact', 0.5, { at: 0.08 })] } },
  mudSlap: { name: 'Mud-Slap', type: 'ground', kind: 'hit', motion: 'swipe', power: 15, range: 0.5, cooldown: 1.2, icon: 'rockSmash', info: 'Close attack', fx: { hit: [b('rockSmash', 0.6, { time: 0.35 }), b('impact', 0.5, { at: 0.08 })] } },
  rockSmash: { name: 'Rock Smash', type: 'rock', kind: 'hit', motion: 'punch', power: 15, range: 0.5, cooldown: 1.2, icon: 'rockSmash', info: 'Close attack', fx: { hit: [b('rockSmash', 0.6, { time: 0.35 }), b('impact', 0.5, { at: 0.08 })] } },
  zenHeadbutt: { name: 'Zen Headbutt', type: 'psychic', kind: 'hit', motion: 'charge', power: 15, range: 0.5, cooldown: 1.2, icon: 'psyHit', info: 'Close attack', fx: { hit: [b('psyHit', 0.6, { time: 0.35 }), b('impact', 0.5, { at: 0.08 })] } },
  dragonTail: { name: 'Dragon Tail', type: 'dragon', kind: 'hit', motion: 'tail', power: 15, range: 0.5, cooldown: 1.2, icon: 'dragonRings', info: 'Close attack', fx: { hit: [b('dragonRings', 0.6, { time: 0.35, tint: '#a890ff' }), b('impact', 0.5, { at: 0.08 })] } },
  feint: { name: 'Bite', type: 'dark', kind: 'hit', motion: 'chomp', power: 15, range: 0.5, cooldown: 1.2, icon: 'bite', info: 'Close attack', fx: { hit: [b('bite', 0.6, { time: 0.35 }), b('impact', 0.5, { at: 0.08 })] } },
  steelWing: { name: 'Steel Wing', type: 'steel', kind: 'hit', motion: 'dive', power: 15, range: 0.5, cooldown: 1.2, icon: 'slash', info: 'Close attack', fx: { hit: [b('slash', 0.6, { time: 0.35, tint: '#dfeaff' }), b('impact', 0.5, { at: 0.08 })] } },
  playRough: { name: 'Play Rough', type: 'fairy', kind: 'hit', motion: 'flurry', power: 15, range: 0.5, cooldown: 1.2, icon: 'starBurst', info: 'Close attack', fx: { hit: [b('starBurst', 0.6, { time: 0.35, tint: '#ffb8e0' }), b('impact', 0.5, { at: 0.08 })] } },
  poisonTouch: { name: 'Poison Jab', type: 'poison', kind: 'hit', motion: 'punch', power: 15, range: 0.5, cooldown: 1.2, icon: 'poisonBurst', info: 'Close attack', fx: { hit: [b('poisonBurst', 0.6, { time: 0.35 }), b('impact', 0.5, { at: 0.08 })] } },
  bugBite: { name: 'Bug Bite', type: 'bug', kind: 'hit', motion: 'chomp', power: 15, range: 0.5, cooldown: 1.2, icon: 'chop', info: 'Close attack', fx: { hit: [b('chop', 0.6, { time: 0.35, tint: '#c8ff6a' }), b('impact', 0.5, { at: 0.08 })] } },
  fireShot: { name: 'Ember Shot', type: 'fire', kind: 'shot', motion: 'recoil', power: 13, range: 4.5, cooldown: 1.3, icon: 'ember', info: 'Ranged attack', fx: { travel: { a: 'ember', n: 2, s: 1.2, speed: 12 }, hit: [b('impact', 0.65)] } },
  bubble: { name: 'Bubble', type: 'water', kind: 'shot', motion: 'recoil', power: 13, range: 4.5, cooldown: 1.3, icon: 'bubble', info: 'Ranged attack', fx: { travel: { a: 'bubble', n: 2, s: 1.1, speed: 12 }, hit: [b('impact', 0.65)] } },
  sparkShot: { name: 'Thunder Spark', type: 'electric', kind: 'shot', motion: 'recoil', power: 13, range: 4.5, cooldown: 1.3, icon: 'spark', info: 'Ranged attack', fx: { travel: { a: 'spark', n: 2, s: 0.5, speed: 12 }, hit: [b('impact', 0.65)] } },
  leafShot: { name: 'Leafage', type: 'grass', kind: 'shot', motion: 'recoil', power: 13, range: 4.5, cooldown: 1.3, icon: 'leaf', info: 'Ranged attack', fx: { travel: { a: 'leaf', n: 2, s: 0.9, speed: 12 }, hit: [b('impact', 0.65)] } },
  mudShot: { name: 'Mud Shot', type: 'ground', kind: 'shot', motion: 'recoil', power: 13, range: 4.5, cooldown: 1.3, icon: 'sludge', info: 'Ranged attack', fx: { travel: { a: 'sludge', n: 2, s: 0.9, speed: 12, tint: '#d8a868' }, hit: [b('impact', 0.65)] } },
  pebble: { name: 'Rock Blast', type: 'rock', kind: 'shot', motion: 'recoil', power: 13, range: 4.5, cooldown: 1.3, icon: 'rock', info: 'Ranged attack', fx: { travel: { a: 'rock', n: 2, s: 1.3, speed: 12 }, hit: [b('impact', 0.65)] } },
  fairyWind: { name: 'Fairy Wind', type: 'fairy', kind: 'shot', motion: 'recoil', power: 13, range: 4.5, cooldown: 1.3, icon: 'windBlade', info: 'Ranged attack', fx: { travel: { a: 'windBlade', n: 2, s: 1, speed: 12, tint: '#ffc0e4' }, hit: [b('impact', 0.65)] } },
  dragonShot: { name: 'Dragon Rage', type: 'dragon', kind: 'shot', motion: 'recoil', power: 13, range: 4.5, cooldown: 1.3, icon: 'shadowBall', info: 'Ranged attack', fx: { travel: { a: 'shadowBall', n: 2, s: 0.8, speed: 12, tint: '#7fb0ff' }, hit: [b('impact', 0.65)] } },
  darkPulse: { name: 'Dark Pulse', type: 'dark', kind: 'shot', motion: 'recoil', power: 13, range: 4.5, cooldown: 1.3, icon: 'ring', info: 'Ranged attack', fx: { travel: { a: 'ring', n: 2, s: 0.8, speed: 12, tint: '#7a5a90' }, hit: [b('impact', 0.65)] } },
  airCutter: { name: 'Air Cutter', type: 'flying', kind: 'shot', motion: 'recoil', power: 13, range: 4.5, cooldown: 1.3, icon: 'windBlade', info: 'Ranged attack', fx: { travel: { a: 'windBlade', n: 2, s: 1, speed: 12 }, hit: [b('impact', 0.65)] } },
  bugShot: { name: 'Struggle Bug', type: 'bug', kind: 'shot', motion: 'recoil', power: 13, range: 4.5, cooldown: 1.3, icon: 'webBall', info: 'Ranged attack', fx: { travel: { a: 'webBall', n: 2, s: 0.9, speed: 12, tint: '#c8ff6a' }, hit: [b('impact', 0.65)] } },
  auraShot: { name: 'Vacuum Wave', type: 'fighting', kind: 'shot', motion: 'recoil', power: 13, range: 4.5, cooldown: 1.3, icon: 'aura', info: 'Ranged attack', fx: { travel: { a: 'aura', n: 2, s: 0.5, speed: 12 }, hit: [b('impact', 0.65)] } },
  magnetShot: { name: 'Mirror Shot', type: 'steel', kind: 'shot', motion: 'recoil', power: 13, range: 4.5, cooldown: 1.3, icon: 'flash', info: 'Ranged attack', fx: { travel: { a: 'flash', n: 2, s: 1.2, speed: 12, tint: '#cfe0ff' }, hit: [b('impact', 0.65)] } },

  // ---- more skills ----------------------------------------------------------
  mudBomb: { name: 'Mud Bomb', type: 'ground', kind: 'blast', motion: 'toss', power: 48, range: 5.5, radius: 1.5, cooldown: 7, icon: 'sludge', info: 'Blasts an area', fx: { travel: { a: 'sludge', n: 1, s: 1.6, speed: 9, arc: 1.8, tint: '#d8a868' }, hit: [b('rockSmash', 1.1)], area: [b('smoke', 0.9, { n: 4, tint: '#e0c090' })], shake: true } },
  earthquake: { friendly: true, name: 'Earthquake', type: 'ground', kind: 'nova', motion: 'stomp', power: 55, range: 0, radius: 3.2, cooldown: 12, icon: 'rockBits', iconAt: 0, info: 'Shakes everything near', fx: { ring: [b('rockSmash', 1.2, { n: 10, time: 0.55 }), b('smoke', 1.1, { n: 8, at: 0.1 })], hit: [b('waveRing', 2.2, { tint: '#e0b070' })], shake: true } },
  dig: { name: 'Dig', type: 'ground', kind: 'hit', motion: 'burrow', power: 70, range: 1.4, cooldown: 8, icon: 'rockSmash', info: 'Tunnels, pops up', fx: { hit: [b('rockSmash', 1.4), b('smoke', 1.6, { y: -0.6 })], area: [b('rockBits', 1.4, { n: 5, fall: -1.2, time: 0.5 })], shake: true } },
  psybeam: { name: 'Psybeam', type: 'psychic', kind: 'line', motion: 'brace', power: 50, range: 6, width: 0.8, cooldown: 8, icon: 'ring', info: 'Beam through a line', fx: { travel: { a: 'ring', n: 18, s: 0.8, speed: 15, gap: 0.025, tint: '#ff8fd0' }, hit: [b('psyHit', 0.8, { time: 0.45 })] } },
  bugBuzz: { name: 'Bug Buzz', type: 'bug', kind: 'nova', motion: 'spin', power: 45, range: 0, radius: 2.8, cooldown: 11, icon: 'ring', info: 'Buzz all around', fx: { ring: [b('ring', 1, { n: 10, tint: '#c8ff6a' }), b('ring', 0.8, { n: 8, at: 0.12, tint: '#c8ff6a' })], hit: [b('waveRing', 2.2, { tint: '#c8ff6a' })], shake: true } },
  dragonBreath: { name: 'Dragon Breath', type: 'dragon', kind: 'line', motion: 'brace', power: 52, range: 5.5, width: 1.0, cooldown: 9, icon: 'flame', iconAt: 0.12, info: 'Burning dragon air', status: status('paralysis', 3, 0.3), fx: { travel: { a: 'flame', n: 22, s: 0.9, speed: 12, gap: 0.025, wob: 0.9, tint: '#8aa8ff' }, hit: [b('dragonRings', 1.1, { tint: '#8aa8ff' })], shake: true } },
  poisonJab: { name: 'Poison Fang', type: 'poison', kind: 'hit', motion: 'chomp', power: 55, range: 0.6, cooldown: 6, icon: 'poisonBurst', iconAt: 0.35, info: 'Poisonous bite', status: status('poison', 4, 0.6), fx: { hit: [b('bite', 0.6, { tint: '#d68aff', time: 0.35 }), b('poisonBurst', 0.9, { at: 0.2 })] } },
  powerGem: { name: 'Power Gem', type: 'rock', kind: 'shot', motion: 'recoil', power: 46, range: 6, cooldown: 6, icon: 'flash', iconAt: 0.5, info: 'Gem volley', fx: { travel: { a: 'flash', n: 4, s: 1.3, speed: 13, arc: 0.5, tint: '#ffb0e0' }, hit: [b('rockSmash', 0.9), b('flash', 1.5)] } },
  fireSpin: { name: 'Fire Spin', type: 'fire', kind: 'blast', motion: 'spin', power: 45, range: 5.5, radius: 1.5, cooldown: 8, icon: 'fireBurst', iconAt: 0.15, info: 'Ring of fire', status: status('burn', 4, 0.5), fx: { travel: { a: 'ember', n: 5, s: 1.4, speed: 10, arc: 0.9 }, hit: [b('flame', 1.8, { time: 0.6 })], area: [b('ember', 1.7, { n: 6 })], shake: true } },
  icePunch: { name: 'Ice Punch', type: 'ice', kind: 'hit', motion: 'punch', power: 60, range: 0.6, cooldown: 6, icon: 'iceBurst', iconAt: 0.2, info: 'Freezing blow', status: status('freeze', 2, 0.3), fx: { hit: [b('iceBurst', 0.9, { time: 0.45 }), b('bubble', 1.6, { tint: '#d8f6ff' })], shake: true } },
  blizzard: { name: 'Blizzard', type: 'ice', kind: 'nova', motion: 'flap', power: 46, range: 0, radius: 3.4, cooldown: 13, icon: 'iceChunk', iconAt: 0, info: 'Freezing storm', status: status('freeze', 2.5, 0.35), fx: { ring: [b('iceBurst', 0.9, { n: 10, time: 0.6 }), b('gustRing', 1.2, { n: 8, at: 0.1 }), b('iceChunk', 1.6, { n: 10, at: 0.05 })], hit: [b('waveRing', 2.4, { tint: '#d8f6ff' })], shake: true } },
  airSlash: { name: 'Air Slash', type: 'flying', kind: 'shot', motion: 'flap', power: 50, range: 6, cooldown: 7, icon: 'windBlade', info: 'Cutting wind', fx: { travel: { a: 'windBlade', n: 3, s: 1.9, speed: 13 }, hit: [b('airSlash', 1.3), b('gustRing', 1.2, { at: 0.1 }), b('starBurst', 0.6, { at: 0.1 })], shake: true } },
  softHeal: { name: 'Soft Heal', type: 'fairy', kind: 'heal', motion: 'hop', power: 30, range: 4.5, cooldown: 1.7, icon: 'healGlow', iconAt: 0.5, info: 'Heals a chosen friend', fx: { travel: { a: 'sparkle', n: 2, s: 1.4, speed: 10, arc: 0.8 }, hit: [b('sparkle', 1.5, { n: 3, spread: 1.1, fall: -0.8 })] } },

  // ---- wild Pokemon and bosses ------------------------------------------------
  stringShot: { name: 'String Shot', type: 'bug', kind: 'shot', motion: 'recoil', power: 3, range: 4.5, cooldown: 8, icon: 'web', iconAt: 0.5, info: 'Slows', status: status('slow', 3),
    fx: { travel: { a: 'webBall', n: 1, s: 1.1, speed: 8 }, hit: [b('web', 1.2, { time: 1.2 })] } },
  poisonSting: { name: 'Poison Sting', type: 'poison', kind: 'shot', motion: 'recoil', power: 9, range: 4.5, cooldown: 2.6, icon: 'poisonBurst', iconAt: 0.35, info: 'Poisons', status: status('poison', 3, 0.5),
    fx: { travel: { a: 'stinger', n: 1, s: 0.8, speed: 11, aim: true }, hit: [b('poisonBurst', 0.65, { time: 0.4 })] } },
  quickBite: { name: 'Hyper Fang', type: 'normal', kind: 'hit', motion: 'chomp', power: 28, range: 0.5, cooldown: 6, icon: 'bite', info: 'Sharp fangs',
    fx: { hit: [b('bite', 0.55, { time: 0.35 }), b('impact', 0.7, { at: 0.22 })] } },
  leechLife: { name: 'Leech Life', type: 'bug', kind: 'hit', motion: 'chomp', power: 22, range: 0.6, cooldown: 6, drain: 0.5, icon: 'healGlow', info: 'Drains HP',
    fx: { hit: [b('bite', 0.55, { time: 0.35 }), b('sparkle', 1.4, { n: 4, spread: 1.2, at: 0.2, fall: -0.8 })] } },
  pebbleThrow: { name: 'Rock Throw', type: 'rock', kind: 'shot', motion: 'toss', power: 20, range: 4.5, cooldown: 5, icon: 'rock', iconAt: 0, info: 'Thrown rock',
    fx: { travel: { a: 'rock', n: 1, s: 1.8, speed: 9, arc: 1.4 }, hit: [b('rockSmash', 0.8)] } },
  hex: { name: 'Hex', type: 'ghost', kind: 'shot', motion: 'float', power: 20, range: 4.5, cooldown: 5, icon: 'shadowHit', info: 'Curse',
    fx: { travel: { a: 'shadowBall', n: 3, s: 0.6, speed: 8, arc: 0.8 }, hit: [b('shadowHit', 1, { time: 0.45 })] } },
  slam: { name: 'Slam', type: 'normal', kind: 'hit', motion: 'tail', power: 42, range: 1.0, cooldown: 2.4, icon: 'bigImpact', iconAt: 0.15, info: 'Heavy hit',
    fx: { hit: [b('starBurst', 1.1), b('smoke', 1.4, { y: -0.6 })], shake: true } },
  rockThrow: { name: 'Rock Throw', type: 'rock', kind: 'warned', motion: 'stomp', power: 42, range: 8, radius: 1.5, delay: 1.2, cooldown: 6, icon: 'rockBits', iconAt: 0, info: 'Falling rock',
    fx: { fall: { a: 'rockBits', n: 7, s: 2 }, hit: [b('rockSmash', 1.1)], area: [b('smoke', 1, { n: 3 })], shake: true } },
  rockSlide: { name: 'Rock Slide', type: 'rock', kind: 'warned', motion: 'stomp', power: 36, range: 99, radius: 1.4, delay: 1.5, cooldown: 13, everyone: true, enraged: true, icon: 'rockSmash', info: 'Rocks on everyone',
    fx: { fall: { a: 'rockBits', n: 8, s: 2 }, hit: [b('rockSmash', 1.1)], area: [b('smoke', 1, { n: 3 })], shake: true } },
  crunch: { name: 'Crunch', type: 'dark', kind: 'hit', motion: 'chomp', power: 40, range: 0.9, cooldown: 2.6, icon: 'crunch', info: 'Huge jaws',
    fx: { hit: [b('crunch', 1.1, { time: 0.55 }), b('bigImpact', 0.9, { at: 0.4 })], shake: true } },
  hydroPump: { name: 'Hydro Pump', type: 'water', kind: 'line', motion: 'brace', power: 46, range: 6.5, width: 1.1, cooldown: 8, icon: 'hydro', info: 'Water cannon',
    fx: { travel: { a: 'waterBall', n: 28, s: 1.2, speed: 15, gap: 0.016, wob: 0.7, trail: 'waterDrop' }, hit: [b('hydro', 1.8, { time: 0.6, y: 0.8 }), b('aquaSplash', 2.4, { at: 0.2, time: 0.6 }), b('splash', 1.6, { at: 0.3 })], shake: true } },
  twister: { name: 'Twister', type: 'dragon', kind: 'warned', motion: 'flap', power: 34, range: 99, radius: 1.5, delay: 1.5, cooldown: 12, everyone: true, enraged: true, icon: 'gust', info: 'Twisters on everyone',
    fx: { hit: [b('gust', 1.7, { tint: '#9ab4ff', time: 1.0 }), b('dragonRings', 1.2, { tint: '#9ab4ff', at: 0.2 })], area: [b('windBlade', 1.2, { n: 5, tint: '#b8c8ff' })], shake: true } },

  // ---- machine enemies --------------------------------------------------------
  // Plain attacks fly slowly and look big, so you can see them coming. Skills are
  // "warned": a red shape fills on the floor first, and only who is still inside is hit.
  //   shape  circle (default) | ring (a band around the user) | line | cone
  //   at     target (default) | self; everyone: true puts a circle under every foe
  //   radius, inner (ring), length and width (line), length and angle (cone), delay
  zapBall: { name: 'Zap Ball', type: 'electric', kind: 'shot', motion: 'recoil', power: 14, range: 4.5, cooldown: 1.8, icon: 'shockWave', info: 'Slow spark ball',
    fx: { travel: { a: 'shockWave', n: 1, s: 1.0, speed: 7 }, hit: [b('discharge', 0.9, { time: 0.35 })] } },
  gearShot: { name: 'Gear Shot', type: 'steel', kind: 'shot', motion: 'recoil', power: 14, range: 4.5, cooldown: 1.8, icon: 'metalClaw', info: 'Spinning gear',
    fx: { travel: { a: 'gear', n: 1, s: 1.1, speed: 7, spin: 16 }, hit: [b('metalClaw', 0.9, { time: 0.35 }), b('impact', 0.6, { at: 0.08 })] } },
  rollout: { name: 'Rollout', type: 'rock', kind: 'hit', motion: 'roll', power: 16, range: 0.5, cooldown: 1.7, icon: 'bigImpact', iconAt: 0.15, info: 'Rolls into you',
    fx: { hit: [b('bigImpact', 0.7, { time: 0.35 }), b('spark', 0.8, { at: 0.08 })] } },
  ironRam: { name: 'Iron Ram', type: 'steel', kind: 'hit', motion: 'charge', power: 18, range: 0.5, cooldown: 1.8, icon: 'metalClaw', info: 'Steel charge',
    fx: { hit: [b('metalClaw', 1.0, { time: 0.35 }), b('bigImpact', 0.6, { at: 0.1 })] } },
  psyOrb: { name: 'Psy Orb', type: 'psychic', kind: 'shot', motion: 'float', power: 14, range: 4.5, cooldown: 1.8, icon: 'psyHit', iconAt: 0.12, info: 'Slow mind orb',
    fx: { travel: { a: 'ring', n: 1, s: 1.3, speed: 7, tint: '#ff8fd0' }, hit: [b('psyHit', 0.8, { time: 0.4 })] } },
  mudBall: { name: 'Mud Ball', type: 'ground', kind: 'shot', motion: 'toss', power: 14, range: 4.5, cooldown: 1.8, icon: 'sludge', info: 'Lobbed mud',
    fx: { travel: { a: 'sludge', n: 1, s: 1.4, speed: 7, arc: 1.1, tint: '#d8a868' }, hit: [b('rockSmash', 0.8, { time: 0.35 })] } },
  laserShot: { name: 'Laser', type: 'normal', kind: 'shot', motion: 'recoil', power: 14, range: 5, cooldown: 1.8, icon: 'flash', iconAt: 0.5, info: 'Bright laser bolt',
    fx: { travel: { a: 'laser', n: 1, s: 1.0, speed: 9, aim: true }, hit: [b('flash', 1.1, { time: 0.3 })] } },
  wingCut: { name: 'Steel Wing', type: 'steel', kind: 'hit', motion: 'dive', power: 17, range: 0.5, cooldown: 1.9, icon: 'airSlash', info: 'Diving wing',
    fx: { hit: [b('airSlash', 1.1, { time: 0.4 }), b('impact', 0.6, { at: 0.1 })] } },
  iceShot: { name: 'Ice Ball', type: 'ice', kind: 'shot', motion: 'recoil', power: 14, range: 4.5, cooldown: 1.8, icon: 'iceChunk', iconAt: 0, info: 'Slow ice chunk',
    fx: { travel: { a: 'iceChunk', n: 1, s: 1.7, speed: 7, spin: 6 }, hit: [b('iceBurst', 0.8, { time: 0.4 })] } },
  rockShot: { name: 'Boulder', type: 'rock', kind: 'shot', motion: 'toss', power: 15, range: 4.5, cooldown: 1.9, icon: 'rock', iconAt: 0, info: 'Lobbed boulder',
    fx: { travel: { a: 'rock', n: 1, s: 2, speed: 7, arc: 1.2 }, hit: [b('rockSmash', 0.9, { time: 0.4 })] } },
  emberShot: { name: 'Fire Ball', type: 'fire', kind: 'shot', motion: 'recoil', power: 14, range: 4.5, cooldown: 1.8, icon: 'ember', info: 'Slow fire ball',
    fx: { travel: { a: 'ember', n: 1, s: 1.8, speed: 7 }, hit: [b('fireBurst', 0.8, { time: 0.35 })] } },

  gearGrind: { name: 'Gear Grind', type: 'steel', kind: 'warned', shape: 'ring', at: 'self', motion: 'spin', power: 36, range: 3.2, radius: 3.2, inner: 1.3, delay: 1.4, cooldown: 9, icon: 'metalClaw', info: 'Band of gears round it',
    fx: { ring: [b('gear', 1.2, { n: 10, time: 0.5 }), b('impact', 0.8, { n: 8, at: 0.1 })], shake: true } },
  magnetBomb: { name: 'Magnet Bomb', type: 'steel', kind: 'warned', motion: 'float', power: 30, range: 99, radius: 1.2, delay: 1.6, cooldown: 11, everyone: true, icon: 'bigImpact', iconAt: 0.15, info: 'Bombs under everyone',
    fx: { fall: { a: 'gear', n: 3, s: 1.2 }, hit: [b('bigImpact', 0.9), b('spark', 1.1, { n: 3, spread: 1 })], shake: true } },
  flashCannon: { name: 'Flash Cannon', type: 'steel', kind: 'warned', shape: 'cone', motion: 'brace', power: 40, range: 4.8, length: 4.8, angle: 70, delay: 1.2, cooldown: 8, icon: 'flash', iconAt: 0.5, info: 'Cone of light',
    fx: { hit: [b('flash', 1.4, { time: 0.35 }), b('starBurst', 0.7, { at: 0.08 })] } },
  chargeBeam: { name: 'Charge Beam', type: 'electric', kind: 'warned', shape: 'line', motion: 'brace', power: 40, range: 7, length: 7.5, width: 0.9, delay: 1.1, cooldown: 8, icon: 'discharge', iconAt: 0.05, info: 'Straight beam', status: status('paralysis', 3, 0.25),
    fx: { hit: [b('discharge', 1.0, { time: 0.35 }), b('spark', 0.9, { at: 0.05 })] } },
  shockPulse: { name: 'Shock Pulse', type: 'electric', kind: 'warned', at: 'self', motion: 'float', power: 34, range: 2.4, radius: 2.4, delay: 1.2, cooldown: 8, icon: 'shockWave', info: 'Shock all round it', status: status('paralysis', 3, 0.3),
    fx: { ring: [b('spark', 1, { n: 10, time: 0.45 })], hit: [b('waveRing', 2, { tint: '#ffe45a' })], shake: true } },
  explosion: { friendly: true, name: 'Explosion', type: 'normal', kind: 'warned', at: 'self', motion: 'stomp', power: 62, range: 2.6, radius: 2.6, delay: 1.8, cooldown: 14, icon: 'bigImpact', iconAt: 0.15, info: 'Blows up all round it',
    fx: { ring: [b('fireBurst', 1.4, { n: 10, time: 0.5 }), b('smoke', 1.4, { n: 8, at: 0.1 })], hit: [b('bigImpact', 1.6)], shake: true } },
  psyCone: { name: 'Psywave', type: 'psychic', kind: 'warned', shape: 'cone', motion: 'float', power: 38, range: 4.5, length: 4.5, angle: 80, delay: 1.2, cooldown: 8, icon: 'psyHit', iconAt: 0.12, info: 'Cone of mind waves',
    fx: { hit: [b('psyHit', 1.0, { time: 0.4 }), b('ring', 0.8, { at: 0.05, tint: '#ff8fd0' })] } },
  quake: { friendly: true, name: 'Quake', type: 'ground', kind: 'warned', at: 'self', motion: 'stomp', power: 40, range: 3, radius: 3, delay: 1.5, cooldown: 10, icon: 'rockSmash', info: 'Shakes the ground round it',
    fx: { ring: [b('rockSmash', 1.2, { n: 10, time: 0.5 }), b('smoke', 1.1, { n: 8, at: 0.1 })], hit: [b('waveRing', 2.4, { tint: '#e0b070' })], shake: true } },
  rockFall: { name: 'Rock Fall', type: 'rock', kind: 'warned', motion: 'stomp', power: 40, range: 7, radius: 1.4, delay: 1.3, cooldown: 7, icon: 'rockBits', iconAt: 0, info: 'Rocks drop on a spot',
    fx: { fall: { a: 'rockBits', n: 7, s: 2 }, hit: [b('rockSmash', 1.1)], area: [b('smoke', 1, { n: 3 })], shake: true } },
  triLaser: { name: 'Tri Laser', type: 'normal', kind: 'warned', shape: 'line', motion: 'brace', power: 36, range: 8, length: 8, width: 0.7, delay: 1.0, cooldown: 7, icon: 'flash', iconAt: 0.5, info: 'Thin fast beam', status: status('burn', 3, 0.2),
    fx: { hit: [b('flash', 0.9, { time: 0.3 }), b('laser', 0.9, { at: 0.04 })] } },
  glitchStorm: { name: 'Glitch', type: 'normal', kind: 'warned', motion: 'float', power: 28, range: 99, radius: 1.1, delay: 1.5, cooldown: 12, everyone: true, icon: 'star', info: 'Glitches under everyone',
    fx: { hit: [b('star', 1.3, { n: 4, spread: 1 }), b('flash', 1, { at: 0.1 })] } },
  shadowZone: { name: 'Shadow Zone', type: 'ghost', kind: 'warned', motion: 'float', power: 38, range: 7, radius: 1.6, delay: 1.4, cooldown: 9, icon: 'shadowBall', info: 'Darkness on a spot',
    fx: { hit: [b('shadowHit', 1.4, { time: 0.5 })], area: [b('shadowBall', 0.9, { n: 4 })], shake: true } },
  airStrike: { name: 'Air Strike', type: 'flying', kind: 'warned', motion: 'flap', power: 38, range: 7, radius: 1.3, delay: 1.1, cooldown: 8, icon: 'windBlade', info: 'Dives onto a spot',
    fx: { hit: [b('airSlash', 1.4, { time: 0.4 }), b('gustRing', 1.4, { at: 0.1 })], area: [b('feather', 0.8, { n: 4, fall: 0.8, time: 0.7 })] } },
  dragonPulse: { name: 'Dragon Pulse', type: 'dragon', kind: 'warned', shape: 'line', motion: 'brace', power: 46, range: 7, length: 7.5, width: 1.1, delay: 1.2, cooldown: 9, icon: 'dragonRings', info: 'Wide dragon beam',
    fx: { hit: [b('dragonRings', 1.2, { time: 0.4, tint: '#9ab4ff' })] } },
  iceField: { name: 'Ice Field', type: 'ice', kind: 'warned', motion: 'float', power: 30, range: 99, radius: 1.2, delay: 1.6, cooldown: 12, everyone: true, icon: 'iceBurst', info: 'Ice under everyone', status: status('freeze', 2, 0.25),
    fx: { hit: [b('iceBurst', 1.2, { time: 0.45 }), b('iceChunk', 1.4, { n: 3, spread: 1 })] } },
  iceCone: { name: 'Ice Breath', type: 'ice', kind: 'warned', shape: 'cone', motion: 'brace', power: 40, range: 4.5, length: 4.5, angle: 75, delay: 1.2, cooldown: 8, icon: 'iceChunk', iconAt: 0, info: 'Freezing cone', status: status('slow', 3),
    fx: { hit: [b('iceBurst', 1.0, { time: 0.4 }), b('gustRing', 0.9, { at: 0.05, tint: '#d8f6ff' })] } },
  technoBlast: { name: 'Techno Blast', type: 'normal', kind: 'warned', shape: 'line', motion: 'brace', power: 55, range: 8, length: 8.5, width: 1.3, delay: 1.3, cooldown: 10, icon: 'flash', iconAt: 0.5, info: 'Huge beam',
    fx: { hit: [b('flash', 1.4, { time: 0.35 }), b('bigImpact', 0.8, { at: 0.08 })], shake: true } },
  fireCone: { name: 'Heat Wave', type: 'fire', kind: 'warned', shape: 'cone', motion: 'flap', power: 42, range: 4.5, length: 4.5, angle: 75, delay: 1.2, cooldown: 8, icon: 'fireBurst', iconAt: 0.15, info: 'Cone of fire', status: status('burn', 3, 0.4),
    fx: { hit: [b('flame', 1.2, { time: 0.45 }), b('fireBurst', 0.8, { at: 0.08 })] } },
  rockStorm: { name: 'Rock Storm', type: 'rock', kind: 'warned', motion: 'stomp', power: 36, range: 99, radius: 1.4, delay: 1.5, cooldown: 12, everyone: true, enraged: true, icon: 'rockSmash', info: 'Rocks on everyone',
    fx: { fall: { a: 'rockBits', n: 8, s: 2 }, hit: [b('rockSmash', 1.1)], area: [b('smoke', 1, { n: 3 })], shake: true } },
  magnetStorm: { name: 'Magnet Storm', type: 'steel', kind: 'warned', motion: 'float', power: 36, range: 99, radius: 1.4, delay: 1.5, cooldown: 12, everyone: true, enraged: true, icon: 'metalClaw', info: 'Steel on everyone',
    fx: { fall: { a: 'gear', n: 5, s: 1.3 }, hit: [b('metalClaw', 1.3), b('bigImpact', 0.8, { at: 0.08 })], shake: true } },
  bugStorm: { name: 'Bug Swarm', type: 'bug', kind: 'warned', motion: 'flap', power: 34, range: 99, radius: 1.4, delay: 1.5, cooldown: 12, everyone: true, enraged: true, icon: 'webBall', info: 'Swarm on everyone',
    fx: { hit: [b('ring', 1.2, { n: 3, spread: 1, tint: '#c8ff6a' }), b('chop', 1, { at: 0.1, tint: '#c8ff6a' })], shake: true } },
  hailStorm: { name: 'Hail', type: 'ice', kind: 'warned', motion: 'float', power: 34, range: 99, radius: 1.4, delay: 1.5, cooldown: 12, everyone: true, enraged: true, icon: 'iceChunk', iconAt: 0, info: 'Hail on everyone', status: status('freeze', 2, 0.25),
    fx: { fall: { a: 'iceChunk', n: 8, s: 1.6 }, hit: [b('iceBurst', 1.2)], shake: true } },
  coinStorm: { name: 'Make It Rain', type: 'steel', kind: 'warned', motion: 'float', power: 36, range: 99, radius: 1.4, delay: 1.5, cooldown: 12, everyone: true, enraged: true, icon: 'flash', iconAt: 0.5, info: 'Coins on everyone',
    fx: { fall: { a: 'flash', n: 8, s: 1.2 }, hit: [b('starBurst', 1.1), b('flash', 1.3, { at: 0.08 })], shake: true } },
};

// What each move looks like lives in looks.js and replaces any fx written above.
for (const [id, fx] of Object.entries(LOOKS)) if (MOVES[id]) MOVES[id].fx = fx;

// Moves that need no enemy to be chosen.
// The other moves of the games' learnsets, kept in their own file.
for (const id in GAME_MOVES) {
  if (MOVES[id]) throw new Error(`Move "${id}" is defined twice`);
  MOVES[id] = GAME_MOVES[id];
}

// Special moves go from Sp. Atk against Sp. Def, the others from Attack against Defense.
for (const id of SPECIAL_MOVES) if (MOVES[id]) MOVES[id].special = true;

// Moves used without choosing a target.
export const SELF_KINDS = new Set(['guard', 'boost', 'heal', 'healAll', 'nova', 'self', 'party', 'foes']);

export const isRanged = (moveId) => MOVES[moveId].range > 1.5;
// 'physical' or 'special' for a move that does damage, else 'status'.
export const categoryOf = (move) => (move.power > 1 && !['heal', 'healAll'].includes(move.kind) ? (move.special ? 'special' : 'physical') : 'status');
// " · Physical" or " · Special" for a move that does damage, else nothing.
export const moveSide = (move) => ({ physical: ' · Physical', special: ' · Special', status: '' })[categoryOf(move)];

// Still pictures, not strips of frames.
export const STILLS = ['bolt', 'stinger', 'gear', 'laser'];

// Every effect name a move uses, for checking against fx.js.
export function movesFx(move) {
  const fx = move.fx ?? {};
  return [
    move.icon, fx.travel?.a, fx.travel?.trail, fx.fall?.a, fx.aura?.a, fx.rain?.a,
    ...['hit', 'area', 'ring'].flatMap((part) => (fx[part] ?? []).map((burst) => burst.a)),
  ].filter(Boolean);
}
