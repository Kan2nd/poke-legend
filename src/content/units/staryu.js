export default {
  dex: '0120',
  name: 'Staryu',
  types: ['water'],
  family: 'staryu', // first form; level, items and team use this id
  playable: true,
  rarity: 'common', // of the egg it hatches from
  color: '#59a8ff',
  evolvesTo: { unit: 'starmie', level: 25 },
  hp: 307,
  speed: 3.33,
  power: 0.84, // attack and healing multiplier
  basic: 'bubble',
  skills: ['waterGun', 'surf', 'hydroPump'],
};
