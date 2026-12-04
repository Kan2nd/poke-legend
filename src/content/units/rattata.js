export default {
  dex: '0019',
  name: 'Rattata',
  types: ['normal'],
  family: 'rattata', // first form; level, items and team use this id
  playable: true,
  rarity: 'common', // of the egg it hatches from
  color: '#d9d9bc',
  evolvesTo: { unit: 'raticate', level: 20 },
  hp: 279,
  speed: 3.16,
  power: 0.78, // attack and healing multiplier
  basic: 'tackle',
  skills: ['bodySlam', 'quickBite', 'eggBomb'],
};
