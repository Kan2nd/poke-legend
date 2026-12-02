export default {
  dex: '0147',
  name: 'Dratini',
  types: ['dragon'],
  family: 'dratini', // first form; level, items and team use this id
  playable: true,
  rarity: 'epic', // of the egg it hatches from
  color: '#a58cff',
  evolvesTo: { unit: 'dragonair', level: 10 },
  hp: 330,
  speed: 2.87,
  power: 0.82, // attack and healing multiplier
  radius: 0.58, // body size
  basic: 'dragonTail',
  skills: ['dragonBreath', 'dragonClaw', 'twister'],
};
