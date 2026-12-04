export default {
  dex: '0095',
  name: 'Onix',
  types: ['rock', 'ground'],
  family: 'onix', // first form; level, items and team use this id
  playable: true,
  rarity: 'rare', // of the egg it hatches from
  color: '#d8c46a',
  evolvesTo: { unit: 'steelix', level: 30 },
  hp: 389,
  speed: 3.13,
  power: 0.74, // attack and healing multiplier
  radius: 0.7, // body size
  basic: 'rockSmash',
  skills: ['rockSlide', 'rockThrow', 'dig'],
};
