export default {
  dex: '0069',
  name: 'Bellsprout',
  types: ['grass', 'poison'],
  family: 'bellsprout', // first form; level, items and team use this id
  playable: true,
  rarity: 'common', // of the egg it hatches from
  color: '#6fdc7a',
  evolvesTo: { unit: 'weepinbell', level: 21 },
  hp: 336,
  speed: 2.73,
  power: 0.86, // attack and healing multiplier
  basic: 'vineWhip',
  skills: ['razorLeaf', 'sleepPowder', 'sludgeBomb'],
};
