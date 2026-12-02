// Which moves a Pokemon can use besides its basic attack. You pick three on the Team screen.
//
// A Pokemon learns the three skills in its unit file from the start, then more moves of its
// types as it levels up. To adjust one Pokemon, add to its unit file:
//     learn: [['hydroPump', 8], ['iceBeam', 15]],     // [move, level]
// An entry there adds a move, or changes the level of one it already gets.
import { MOVES } from './moves.js';

// Moves each type teaches by levelling.
export const TYPE_MOVES = {
  normal: ['quickBite', 'bodySlam', 'eggBomb', 'slam'],
  fire: ['ember', 'fireSpin', 'flamethrower', 'fireStorm'],
  water: ['waterGun', 'surf', 'hydroPump'],
  electric: ['thunderShock', 'thunderWave', 'thunderbolt', 'thunderStorm'],
  grass: ['razorLeaf', 'sleepPowder', 'solarBeam'],
  ice: ['icePunch', 'iceBeam', 'blizzard'],
  fighting: ['dynamicPunch', 'bulkUp', 'auraSphere', 'closeCombat'],
  poison: ['sludgeBomb', 'poisonJab', 'pinMissile'],
  ground: ['mudBomb', 'dig', 'earthquake'],
  flying: ['gust', 'airSlash', 'hurricane'],
  psychic: ['psybeam', 'hypnosis', 'psychic'],
  bug: ['stringShot', 'leechLife', 'pinMissile', 'bugBuzz'],
  rock: ['rockTomb', 'powerGem', 'rockThrow', 'rockSlide'],
  ghost: ['hex', 'hypnosis', 'shadowBall'],
  dragon: ['dragonBreath', 'twister', 'dragonClaw'],
  dark: ['bite', 'hex', 'crunch'],
  steel: ['metalClaw', 'ironTail', 'powerGem'],
  fairy: ['lifeDew', 'moonblast', 'healPulse'],
};
const LEVELS = [4, 7, 10, 14, 18, 22, 26, 30];

// [{ move, level }] for one unit, lowest level first.
export function learnset(unit) {
  const known = new Map((unit.skills ?? []).map((move) => [move, 1]));
  const later = [...new Set((unit.types ?? []).flatMap((type) => TYPE_MOVES[type] ?? []).concat('bodySlam'))]
    .filter((move) => !known.has(move) && MOVES[move])
    .sort((a, b) => MOVES[a].power - MOVES[b].power);
  later.forEach((move, i) => known.set(move, LEVELS[Math.min(i, LEVELS.length - 1)]));
  for (const [move, level] of unit.learn ?? []) known.set(move, level);
  return [...known].map(([move, level]) => ({ move, level })).sort((a, b) => a.level - b.level);
}
