export default {
  dex: '0001',
  name: 'Bulbasaur',
  types: ['grass', 'poison'],
  family: 'bulbasaur', // first form; level, items and team use this id
  playable: true,
  rarity: 'epic', // of the egg it hatches from
  evolvesTo: { unit: 'ivysaur', level: 16 },
  color: '#6fdc7a',
  speed: 2.6,
  basic: 'vineWhip',
  skills: ['razorLeaf', 'sleepPowder', 'sludgeBomb'],
};
