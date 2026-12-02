export default {
  dex: '0138',
  name: 'Omanyte',
  types: ['rock', 'water'],
  family: 'omanyte', // first form; level, items and team use this id
  playable: true,
  rarity: 'rare', // of the egg it hatches from
  color: '#d8c46a',
  evolvesTo: { unit: 'omastar', level: 14 },
  hp: 354,
  speed: 2.67,
  power: 0.93, // attack and healing multiplier
  basic: 'pebble',
  skills: ['rockTomb', 'powerGem', 'waterGun'],
};
