export default {
  dex: '0052',
  name: 'Meowth',
  types: ['normal'],
  family: 'meowth', // first form; level, items and team use this id
  playable: true,
  rarity: 'common', // of the egg it hatches from
  color: '#d9d9bc',
  evolvesTo: { unit: 'persian', level: 10 },
  hp: 313,
  speed: 3.4,
  power: 0.74, // attack and healing multiplier
  basic: 'tackle',
  skills: ['bodySlam', 'quickBite', 'eggBomb'],
};
