export default {
  dex: '0088',
  name: 'Grimer',
  types: ['poison'],
  family: 'grimer', // first form; level, items and team use this id
  playable: true,
  rarity: 'uncommon', // of the egg it hatches from
  color: '#d08cff',
  evolvesTo: { unit: 'muk', level: 13 },
  hp: 450,
  speed: 2.53,
  power: 0.88, // attack and healing multiplier
  basic: 'poisonTouch',
  skills: ['sludgeBomb', 'poisonJab', 'pinMissile'],
};
