// Rules, growth, difficulty and shop numbers. Areas and their zones are in ./levels.

// You pick one of these to begin; the rest of your team hatches from eggs.
export const STARTERS = ['bulbasaur', 'charmander', 'squirtle', 'pikachu'];

// Enemies are weaker while your team is small: one, two, three or four Pokemon.
export const TEAM_HANDICAP = [0.45, 0.65, 0.83, 1];

// Every cleared level gives an egg; what hatches matches the egg's rarity.
export const EGGS = {
  common: { name: 'Common', color: '#c9d1de', odds: 0.52, xp: 60 },
  uncommon: { name: 'Uncommon', color: '#6fdc7a', odds: 0.28, xp: 100 },
  rare: { name: 'Rare', color: '#4fa8ff', odds: 0.14, xp: 160 },
  epic: { name: 'Epic', color: '#c07bff', odds: 0.05, xp: 280 },
  legendary: { name: 'Legendary', color: '#ffc43d', odds: 0.009, xp: 500 },
  mythical: { name: 'Mythical', color: '#ff6b8e', odds: 0.001, xp: 800 },
};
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

export const RULES = {
  potions: 2, // per Pokemon, per level
  potionRestore: 0.45, // share of max HP
  restBetweenZones: 0.35, // share of max HP healed
  reviveBetweenZones: 0.25, // a fainted Pokemon comes back with this share
  critChance: 1 / 16,
  critBonus: 1.5,
  melee: 1.0, // melee moves are used from this far off, so the move is not hidden behind its user
  foeGap: 0.45, // foes never stand closer than this, edge to edge
  highGround: 1.15, // ranged damage when firing down from a ledge
};

// Enemy strength and rewards for each difficulty. Clearing one opens the next.
export const DIFFICULTIES = [
  { id: 'easy', name: 'Easy', hp: 1, power: 1, coins: 1, xp: 1 },
  { id: 'medium', name: 'Medium', hp: 1.55, power: 1.3, coins: 1.6, xp: 1.4 },
  { id: 'hard', name: 'Hard', hp: 2.3, power: 1.7, coins: 2.4, xp: 1.9 },
];

// How much each whole step of a level's "tier" adds to enemy strength.
export const TIER = { hp: 0.3, power: 0.13 };

// What a whole level pays on Easy at tier 1, and how much more each step of tier adds.
export const LEVEL_PAY = { coins: 60, coinsPerTier: 12, xp: 50, xpPerTier: 12 };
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
  maxLevel: 40,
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
