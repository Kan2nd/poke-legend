export default {
  dex: '0092',
  name: 'Gastly',
  types: ['ghost', 'poison'],
  family: 'gastly', // first form; level, items and team use this id
  playable: true,
  rarity: 'rare', // of the egg it hatches from
  evolvesTo: { unit: 'haunter', level: 25 },
  color: '#b08cff',
  hp: 230,
  speed: 3.2,
  power: 0.72, // attack and healing multiplier
  basic: 'hexBolt',
  skills: ['shadowBall', 'hypnosis', 'sludgeBomb'],
};
