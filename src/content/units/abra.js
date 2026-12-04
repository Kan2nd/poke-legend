export default {
  dex: '0063',
  name: 'Abra',
  types: ['psychic'],
  family: 'abra', // first form; level, items and team use this id
  playable: true,
  rarity: 'common', // of the egg it hatches from
  color: '#ff8fc0',
  evolvesTo: { unit: 'kadabra', level: 16 },
  hp: 264,
  speed: 3.4,
  power: 0.99, // attack and healing multiplier
  basic: 'confusion',
  skills: ['psychic', 'psybeam', 'hypnosis'],
};
