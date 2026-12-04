export default {
  dex: '0231',
  name: 'Phanpy',
  types: ['ground'],
  family: 'phanpy', // first form; level, items and team use this id
  playable: true,
  rarity: 'rare', // of the egg it hatches from
  color: '#e6c27a',
  evolvesTo: { unit: 'donphan', level: 25 },
  hp: 422,
  speed: 2.73,
  power: 0.80, // attack and healing multiplier
  basic: 'mudSlap',
  skills: ['flail', 'rollout', 'tackle'],
};
