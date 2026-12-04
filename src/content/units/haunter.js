export default {
  dex: '0093',
  name: 'Haunter',
  types: ['ghost', 'poison'],
  family: 'gastly', // first form; level, items and team use this id
  evolvesTo: { unit: 'gengar', level: 40 },
  color: '#b08cff',
  hp: 280,
  speed: 3.5,
  power: 0.86, // attack and healing multiplier
  basic: 'hexBolt',
  skills: ['shadowBall', 'hypnosis', 'sludgeBomb'],
};
