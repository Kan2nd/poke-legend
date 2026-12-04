export default {
  dex: '0163',
  name: 'Hoothoot',
  types: ['normal', 'flying'],
  family: 'hoothoot', // first form; level, items and team use this id
  playable: true,
  rarity: 'uncommon', // of the egg it hatches from
  color: '#ff93c9',
  evolvesTo: { unit: 'noctowl', level: 20 },
  hp: 335,
  speed: 2.86,
  power: 0.71, // attack and healing multiplier
  basic: 'tackle',
  skills: ['tackle', 'peck', 'confusion'],
};
