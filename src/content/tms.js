// Technical Machines: bought once in the shop, then usable by every Pokemon able to learn them.
// A Pokemon can use a TM of its own type, any Normal move, or one marked `anyone`.
import { MOVES } from './moves.js';

export const TMS = [
  { move: 'bite', price: 250, anyone: true },
  { move: 'bodySlam', price: 300 },
  { move: 'bulkUp', price: 300, anyone: true },
  { move: 'withdraw', price: 300, anyone: true },
  { move: 'healPulse', price: 450, anyone: true },
  { move: 'dig', price: 450, anyone: true },
  { move: 'gust', price: 200 },
  { move: 'thunderWave', price: 250 },
  { move: 'hypnosis', price: 350 },
  { move: 'rockTomb', price: 350 },
  { move: 'fireSpin', price: 400 },
  { move: 'sludgeBomb', price: 450 },
  { move: 'ironTail', price: 450 },
  { move: 'shadowBall', price: 500 },
  { move: 'airSlash', price: 500 },
  { move: 'moonblast', price: 550 },
  { move: 'flamethrower', price: 600 },
  { move: 'surf', price: 600 },
  { move: 'thunderbolt', price: 600 },
  { move: 'iceBeam', price: 600 },
  { move: 'psychic', price: 600 },
  { move: 'dragonClaw', price: 600 },
  { move: 'solarBeam', price: 700 },
  { move: 'closeCombat', price: 700 },
  { move: 'hydroPump', price: 800 },
  { move: 'blizzard', price: 800 },
  { move: 'earthquake', price: 800 },
];

export function canUseTM(unit, tm) {
  const { type } = MOVES[tm.move];
  return Boolean(tm.anyone) || type === 'normal' || unit.types.includes(type);
}
