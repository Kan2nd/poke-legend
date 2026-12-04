// Held items. Each Pokemon holds one. To add an item, copy a line.
//
//   rarity   common | rare | epic | legendary
//   family   only that Pokemon line can hold it (its own signature item)
//   stats    hp, power, speed = share added; defense = share of damage blocked;
//            crit = added crit chance; cooldown = share faster recharge;
//            regen = share of max HP healed per second; drain = share of damage healed
//   sprite   file name in PokeAPI's item sprites; "npm run assets" downloads it
// A duplicate from a box adds a star. Each star adds STAR_BONUS of the item's stats.

// refund: coins back for a fifth copy from a box. sell: coins for selling one star in the Bag.
export const RARITIES = {
  common: { name: 'Common', color: '#aab6cc', refund: 25, sell: 20 },
  rare: { name: 'Rare', color: '#4fa8ff', refund: 70, sell: 60 },
  epic: { name: 'Epic', color: '#c07bff', refund: 180, sell: 150 },
  legendary: { name: 'Legendary', color: '#ffc43d', refund: 500, sell: 400 },
};

// Things you carry and use in battle: drag one onto a Pokemon. Bought in the shop, found in
// rocks, sold in the Bag. heal / revive are shares of max HP.
export const SUPPLIES = {
  potion: { name: 'Potion', sprite: 'potion', heal: 0.35, price: 40, sell: 15, info: 'Heals 35% of max HP' },
  superPotion: { name: 'Super Potion', sprite: 'super-potion', heal: 0.7, price: 110, sell: 40, info: 'Heals 70% of max HP' },
  revive: { name: 'Revive', sprite: 'revive', revive: 0.4, price: 300, sell: 100, info: 'Wakes a fainted Pokémon with 40% HP' },
};
export const START_SUPPLIES = { potion: 5 };

export const MAX_STARS = 5;
export const STAR_BONUS = 0.2;

export const ITEMS = {
  oranBerry: { name: 'Oran Berry', rarity: 'common', sprite: 'oran-berry', stats: { hp: 0.1 } },
  quickClaw: { name: 'Quick Claw', rarity: 'common', sprite: 'quick-claw', stats: { speed: 0.1 } },
  silkScarf: { name: 'Silk Scarf', rarity: 'common', sprite: 'silk-scarf', stats: { power: 0.07 } },
  hardStone: { name: 'Hard Stone', rarity: 'common', sprite: 'hard-stone', stats: { defense: 0.07 } },

  muscleBand: { name: 'Muscle Band', rarity: 'rare', sprite: 'muscle-band', stats: { power: 0.14 } },
  focusBand: { name: 'Focus Band', rarity: 'rare', sprite: 'focus-band', stats: { defense: 0.13 } },
  scopeLens: { name: 'Scope Lens', rarity: 'rare', sprite: 'scope-lens', stats: { crit: 0.12 } },
  wiseGlasses: { name: 'Wise Glasses', rarity: 'rare', sprite: 'wise-glasses', stats: { cooldown: 0.14 } },

  leftovers: { name: 'Leftovers', rarity: 'epic', sprite: 'leftovers', stats: { regen: 0.012 } },
  shellBell: { name: 'Shell Bell', rarity: 'epic', sprite: 'shell-bell', stats: { drain: 0.15 } },
  choiceBand: { name: 'Choice Band', rarity: 'epic', sprite: 'choice-band', stats: { power: 0.24 } },
  assaultVest: { name: 'Assault Vest', rarity: 'epic', sprite: 'assault-vest', stats: { hp: 0.26 } },

  venusaurite: { name: 'Venusaurite', rarity: 'legendary', family: 'bulbasaur', sprite: 'venusaurite', stats: { power: 0.22, regen: 0.01 } },
  charizardite: { name: 'Charizardite', rarity: 'legendary', family: 'charmander', sprite: 'charizardite-x', stats: { power: 0.32, speed: 0.1 } },
  blastoisinite: { name: 'Blastoisinite', rarity: 'legendary', family: 'squirtle', sprite: 'blastoisinite', stats: { hp: 0.3, defense: 0.15 } },
  lightBall: { name: 'Light Ball', rarity: 'legendary', family: 'pikachu', sprite: 'light-ball', stats: { power: 0.45 } },
  luckyPunch: { name: 'Lucky Punch', rarity: 'legendary', family: 'happiny', sprite: 'lucky-punch', stats: { crit: 0.25, power: 0.25 } },
  gengarite: { name: 'Gengarite', rarity: 'legendary', family: 'gastly', sprite: 'gengarite', stats: { power: 0.3, cooldown: 0.15 } },
  lucarionite: { name: 'Lucarionite', rarity: 'legendary', family: 'riolu', sprite: 'lucarionite', stats: { power: 0.28, speed: 0.15 } },
  blackBelt: { name: 'Black Belt', rarity: 'legendary', family: 'machop', sprite: 'black-belt', stats: { power: 0.35, hp: 0.1 } },
  gardevoirite: { name: 'Gardevoirite', rarity: 'legendary', family: 'ralts', sprite: 'gardevoirite', stats: { power: 0.3, cooldown: 0.2 } },
  neverMeltIce: { name: 'Never-Melt Ice', rarity: 'legendary', family: 'lapras', sprite: 'never-melt-ice', stats: { power: 0.25, hp: 0.2 } },
  snorliumZ: { name: 'Snorlium Z', rarity: 'legendary', family: 'munchlax', sprite: 'snorlium-z--held', stats: { hp: 0.3, regen: 0.012 } },
};

// What an item gives at a number of stars.
export function itemStats(id, stars = 1) {
  const boost = 1 + STAR_BONUS * (stars - 1);
  return Object.fromEntries(Object.entries(ITEMS[id].stats).map(([key, value]) => [key, value * boost]));
}

const LABELS = {
  hp: (v) => `+${v}% HP`, power: (v) => `+${v}% attack`, speed: (v) => `+${v}% speed`, defense: (v) => `-${v}% damage taken`,
  crit: (v) => `+${v}% critical hits`, cooldown: (v) => `${v}% faster recharge`, regen: (v) => `heals ${v}% HP a second`,
  drain: (v) => `heals ${v}% of damage dealt`,
};

export function describeItem(id, stars = 1) {
  return Object.entries(itemStats(id, stars))
    .map(([key, value]) => LABELS[key](Math.round(value * 1000) / 10))
    .join(', ');
}
