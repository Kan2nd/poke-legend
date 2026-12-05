export default {
  dex: '0109',
  name: 'Koffing',
  types: ['poison'],
  family: 'koffing', // first form; level, items and team use this id
  playable: true,
  rarity: 'uncommon', // of the egg it hatches from
  color: '#d08cff',
  evolvesTo: { unit: 'weezing', level: 35 },
  speed: 2.67,
  basic: 'poisonTouch',
  skills: ['sludgeBomb', 'poisonJab', 'pinMissile'],
};
