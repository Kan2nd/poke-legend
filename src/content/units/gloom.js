export default {
  dex: '0044',
  name: 'Gloom',
  types: ['grass', 'poison'],
  family: 'oddish', // first form; level, items and team use this id
  color: '#6fdc7a',
  evolvesTo: [{ unit: 'vileplume', level: 36 }, { unit: 'bellossom', level: 36 }],
  hp: 422,
  speed: 2.73,
  power: 0.9, // attack and healing multiplier
  basic: 'leafShot',
  skills: ['razorLeaf', 'sleepPowder', 'sludgeBomb'],
};
