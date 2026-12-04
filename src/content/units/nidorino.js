export default {
  dex: '0033',
  name: 'Nidorino',
  types: ['poison'],
  family: 'nidoran-m', // first form; level, items and team use this id
  color: '#d08cff',
  evolvesTo: { unit: 'nidoking', level: 36 },
  hp: 401,
  speed: 3.07,
  power: 0.85, // attack and healing multiplier
  basic: 'poisonTouch',
  skills: ['sludgeBomb', 'poisonJab', 'pinMissile'],
};
