export default {
  dex: '0043',
  name: 'Oddish',
  types: ['grass', 'poison'],
  family: 'oddish', // first form; level, items and team use this id
  playable: true,
  rarity: 'common', // of the egg it hatches from
  color: '#6fdc7a',
  evolvesTo: { unit: 'gloom', level: 21 },
  hp: 359,
  speed: 2.6,
  power: 0.86, // attack and healing multiplier
  basic: 'leafShot',
  skills: ['razorLeaf', 'sleepPowder', 'sludgeBomb'],
};
