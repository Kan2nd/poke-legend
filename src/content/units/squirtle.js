export default {
  dex: '0007',
  name: 'Squirtle',
  types: ['water'],
  family: 'squirtle', // first form; level, items and team use this id
  playable: true,
  rarity: 'epic', // of the egg it hatches from
  evolvesTo: { unit: 'wartortle', level: 16 },
  color: '#59a8ff',
  hp: 360,
  speed: 2.7,
  power: 0.72, // attack and healing multiplier
  basic: 'tackle',
  skills: ['bite', 'waterGun', 'withdraw'],
};
