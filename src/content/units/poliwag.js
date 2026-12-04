export default {
  dex: '0060',
  name: 'Poliwag',
  types: ['water'],
  family: 'poliwag', // first form; level, items and team use this id
  playable: true,
  rarity: 'common', // of the egg it hatches from
  color: '#59a8ff',
  evolvesTo: { unit: 'poliwhirl', level: 25 },
  hp: 316,
  speed: 3.4,
  power: 0.76, // attack and healing multiplier
  basic: 'aquaTail',
  skills: ['waterGun', 'surf', 'hydroPump'],
};
