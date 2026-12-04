export default {
  dex: '0042',
  name: 'Golbat',
  types: ['poison', 'flying'],
  family: 'zubat', // first form; level, items and team use this id
  color: '#d08cff',
  evolvesTo: { unit: 'crobat', level: 36 },
  hp: 467,
  speed: 3.4,
  power: 0.88, // attack and healing multiplier
  radius: 0.58, // body size
  basic: 'poisonTouch',
  skills: ['sludgeBomb', 'poisonJab', 'gust'],
};
