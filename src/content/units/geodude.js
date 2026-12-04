export default {
  dex: '0074',
  name: 'Geodude',
  types: ['rock', 'ground'],
  family: 'geodude', // first form; level, items and team use this id
  playable: true,
  rarity: 'common', // of the egg it hatches from
  color: '#d8c46a',
  evolvesTo: { unit: 'graveler', level: 25 },
  hp: 351,
  speed: 2.47,
  power: 0.88, // attack and healing multiplier
  basic: 'rockSmash',
  skills: ['rockTomb', 'powerGem', 'dig'],
};
