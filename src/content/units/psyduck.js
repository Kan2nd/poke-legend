export default {
  dex: '0054',
  name: 'Psyduck',
  types: ['water'],
  family: 'psyduck', // first form; level, items and team use this id
  playable: true,
  rarity: 'uncommon', // of the egg it hatches from
  color: '#59a8ff',
  evolvesTo: { unit: 'golduck', level: 11 },
  hp: 359,
  speed: 2.93,
  power: 0.82, // attack and healing multiplier
  basic: 'bubble',
  skills: ['waterGun', 'surf', 'hydroPump'],
};
