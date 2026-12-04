export default {
  dex: '0032',
  name: 'Nidoran♂',
  types: ['poison'],
  family: 'nidoran-m', // first form; level, items and team use this id
  playable: true,
  rarity: 'common', // of the egg it hatches from
  color: '#d08cff',
  evolvesTo: { unit: 'nidorino', level: 16 },
  hp: 334,
  speed: 2.87,
  power: 0.79, // attack and healing multiplier
  basic: 'poisonTouch',
  skills: ['sludgeBomb', 'poisonJab', 'pinMissile'],
};
