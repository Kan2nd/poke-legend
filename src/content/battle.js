// Rules, growth, difficulty and shop numbers. Areas and their zones are in ./levels.

// You pick one of these to begin; the rest of your team hatches from eggs.
export const STARTERS = ['bulbasaur', 'charmander', 'squirtle', 'pikachu'];

// Enemies are weaker while your team is small: one, two, three or four Pokemon.
export const TEAM_HANDICAP = [0.45, 0.65, 0.83, 1];

// When the repeating attack cannot affect a foe at all, it lands with this much of its strength.
export const STRUGGLE = 0.6;

// Every cleared level gives an egg; what hatches matches the egg's rarity.
export const EGGS = {
  common: { name: 'Common', color: '#c9d1de', odds: 0.52, xp: 60 },
  uncommon: { name: 'Uncommon', color: '#6fdc7a', odds: 0.28, xp: 100 },
  rare: { name: 'Rare', color: '#4fa8ff', odds: 0.14, xp: 160 },
  epic: { name: 'Epic', color: '#c07bff', odds: 0.05, xp: 280 },
  legendary: { name: 'Legendary', color: '#ffc43d', odds: 0.009, xp: 500 },
  mythical: { name: 'Mythical', color: '#ff6b8e', odds: 0.001, xp: 800 },
};
// What an egg's Pokemon can be: the chance of each rarity, by the egg's own rarity.
// A common egg is mostly common Pokemon, with a small chance of something better.
export const EGG_CONTENTS = {
  common: { common: 0.7, uncommon: 0.22, rare: 0.07, epic: 0.01 },
  uncommon: { common: 0.2, uncommon: 0.6, rare: 0.17, epic: 0.03 },
  rare: { uncommon: 0.15, rare: 0.65, epic: 0.17, legendary: 0.03 },
  epic: { rare: 0.2, epic: 0.65, legendary: 0.13, mythical: 0.02 },
  legendary: { epic: 0.25, legendary: 0.7, mythical: 0.05 },
  mythical: { legendary: 0.3, mythical: 0.7 },
};
// The first egg of a new game always holds a healer (a non-legendary one that can hatch).
export const FIRST_EGG = { rarity: 'uncommon', guarantee: 'healer' };

export const HATCH = {
  newChance: 0.7, // chance an egg gives a Pokemon you lack, while there is one of that rarity
  levelShare: 0.85, // a newcomer starts at this share of your team's average level
  maxStars: 5, // a duplicate adds a star
  starBonus: 0.05, // HP and attack added per star
  pity: 40, // this many eggs without a legendary or mythical makes the next one legendary
};

// Better eggs come from later levels and harder difficulties.
export function eggOdds(level, difficulty) {
  const boost = (level.tier - 1) / 8 + ({ medium: 0.5, hard: 1 }[difficulty.id] ?? 0);
  const lift = { common: 0, uncommon: 0.4, rare: 1, epic: 1.8, legendary: 2.5, mythical: 2.5 };
  // Level 4 of a big zone never gives a common egg; its last level gives rare or better.
  const floor = level.last ? 2 : level.step === 3 ? 1 : 0;
  const weights = Object.entries(EGGS).map(([id, egg], i) => [id, i < floor ? 0 : egg.odds * (1 + boost * lift[id])]);
  const total = weights.reduce((sum, [, w]) => sum + w, 0);
  return Object.fromEntries(weights.filter(([, w]) => w > 0).map(([id, w]) => [id, w / total]));
}

// Where the team stands at the start of a zone: front line first, then the back line.
export const FORMATION = [[-5, -0.5], [-5.5, 1.8], [-6.6, -2.4], [-7, 0.6]];

// Each place sends its enemies in waves. When this few are left (or after maxWait seconds) there is a
// lull of a few seconds, then the next wave walks in from the right edge: time to use the surroundings.
export const WAVES = { whenLeft: 0, maxWait: 45, lull: 4 };

// The pace of a fight. Raise these to slow it down further.
export const PACE = {
  actionTime: 1.8, // how long a Pokemon takes to carry out a move
  cooldown: 1.75, // how long moves take to recharge, for both sides
  heroShot: 0.6, // projectiles fly at this share of their speed: yours ...
  enemyShot: 0.45, // ... and the enemy's, so they can be seen coming
  effectFps: 11, // frames per second of the effect pictures
  hitGap: 0.35, // seconds between the strikes of a move that hits several times
  warnMelee: 1.8, // seconds an enemy's red shape shows before a melee skill lands
  warn: 2.3, // ... before any other skill lands
  warnedStretch: 1.35, // and this much longer for moves that already had a warning
};

export const RULES = {
  heroSpeed: 1.3, // your Pokemon walk this much faster than their unit file says, to move about easily
  enemyBasicRest: 1.8, // enemy basic attacks recharge this much slower: simple and easy to see
  enemyRest: { small: 2.4, big: 2.2, mini: 1.7, boss: 1.3 }, // and their skills, by role
  melee: 1.0, // melee moves are used from this far off, so the move is not hidden behind its user
  restBetweenZones: 0.6, // share of max HP healed
  reviveBetweenZones: 0.5, // a fainted Pokemon comes back with this share
  critChance: 1 / 16,
  critBonus: 1.5,
  tankTaunting: 0.75, // what a tank takes of a hit, on top of its guard, while Follow Me or Rage Powder draws the enemy
  foeGap: 0.65, // foes never stand closer than this, edge to edge
  allyGap: 0.3, // and friends keep this much between them, so sprites do not cover each other
  highGround: 1.15, // ranged damage when firing down from a ledge
};

// Enemy strength and rewards for each difficulty. Clearing one opens the next.
// maxPerWave: how many enemies a wave brings at most (the smallest ones stay behind).
// typeSwing: type matchups count for more: a multiplier m hits as m ** typeSwing (Hard: super
// effective x2.5, not very effective x0.4), for both sides, so picking the right type matters.
export const DIFFICULTIES = [
  { id: 'easy', name: 'Easy', hp: 0.75, power: 0.55, coins: 1, xp: 1, maxPerWave: 3, typeSwing: 1 },
  { id: 'medium', name: 'Medium', hp: 1.15, power: 0.9, coins: 1.6, xp: 1.4, maxPerWave: 4, typeSwing: 1.15 },
  { id: 'hard', name: 'Hard', hp: 1.8, power: 1.3, coins: 2.4, xp: 1.9, maxPerWave: 4, typeSwing: 1.32 },
];

// A move of the user's own type hits this much harder, as in the games (on every difficulty).
export const SAME_TYPE = 1.2;

// What a type multiplier is worth on a difficulty.
export const swing = (multiplier, difficulty) => (multiplier > 0 ? multiplier ** (difficulty?.typeSwing ?? 1) : 0);

// How much each whole step of a level's "tier" adds to enemy strength.
export const TIER = { hp: 0.24, power: 0.09 };

// What a whole level pays on Easy at tier 1, and how much more each step of tier adds.
export const LEVEL_PAY = { coins: 60, coinsPerTier: 12, xp: 110, xpPerTier: 30 };
export const ZONE_SHARE = [0.15, 0.2, 0.25, 0.4]; // of the level's pay, for zones 1 to 4
export const AREA_END_BONUS = 4; // the last level of a big zone pays this much more the first time


const levelPay = (level, kind) => LEVEL_PAY[kind] + LEVEL_PAY[`${kind}PerTier`] * (level.tier - 1);

export function zonePay(level, zoneIndex, difficulty) {
  const share = ZONE_SHARE[Math.min(zoneIndex, ZONE_SHARE.length - 1)];
  return {
    coins: Math.round(levelPay(level, 'coins') * share * difficulty.coins),
    xp: Math.round(levelPay(level, 'xp') * share * difficulty.xp),
  };
}

// Once per level and difficulty.
export const firstClearBonus = (level, difficulty) => Math.round(levelPay(level, 'coins') * difficulty.coins * (level.last ? AREA_END_BONUS : 1));

// The team level you would have after clearing every earlier level once on Easy,
// plus a margin for the harder difficulties.
export function suggestedLevel(levels, level, difficulty) {
  let xp = 0;
  for (const earlier of levels) {
    if (earlier.id === level.id) break;
    xp += levelPay(earlier, 'xp');
  }
  let reached = 1;
  while (reached < GROWTH.maxLevel && xp >= GROWTH.xpToNext(reached)) xp -= GROWTH.xpToNext(reached++);
  const margin = { medium: 4, hard: 9 }[difficulty.id] ?? 0;
  return Math.min(GROWTH.maxLevel, reached + margin);
}

export const GROWTH = {
  maxLevel: 80, // room for Johto's levels after Kanto's
  xpToNext: (level) => 30 + 10 * level,
  hpPerLevel: 0.06, // share of base HP added each level
  powerPerLevel: 0.045,
};

export const STARTING_COINS = 300;

// Held items left behind by a cleared level. chance: of getting one at all; odds: its rarity.
export const LEVEL_DROPS = {
  level: { chance: 0.3, odds: { common: 0.7, rare: 0.25, epic: 0.05 } },
  mini: { chance: 0.6, odds: { common: 0.4, rare: 0.45, epic: 0.15 } }, // level 4 of a big zone
  final: { chance: 1, odds: { rare: 0.6, epic: 0.3, legendary: 0.1 } }, // its last level
  difficulty: { medium: 0.15, hard: 0.3 }, // added to the chance
};

// Pokemon for sale. A few are on the shelf at a time; they change after every cleared level.
export const POKEMON_SHOP = {
  shelf: 6,
  refresh: 50, // coins to change the shelf yourself
  price: { common: 150, uncommon: 300, rare: 700, epic: 1800, legendary: 6000, mythical: 12000 },
  odds: { common: 0.45, uncommon: 0.3, rare: 0.18, epic: 0.06, legendary: 0.009, mythical: 0.001 },
};

// Item boxes, bought with coins earned in battle. No real money is involved.
export const BOXES = [
  { id: 'poke', name: 'Poké Box', price: 100, odds: { common: 0.68, rare: 0.26, epic: 0.05, legendary: 0.01 } },
  // pity: a legendary is certain once this many boxes in a row had none
  { id: 'master', name: 'Master Box', price: 400, odds: { rare: 0.6, epic: 0.3, legendary: 0.1 }, pity: 10 },
];
