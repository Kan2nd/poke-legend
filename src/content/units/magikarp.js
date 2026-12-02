export default {
  dex: '0129',
  name: 'Magikarp',
  types: ['water'],
  family: 'magikarp', // first form; level, items and team use this id
  playable: true,
  rarity: 'common', // of the egg it hatches from
  color: '#59a8ff',
  evolvesTo: { unit: 'gyarados', level: 7 },
  hp: 253,
  speed: 3.27,
  power: 0.61, // attack and healing multiplier
  basic: 'aquaTail',
  skills: ['waterGun', 'surf', 'hydroPump'],
};
