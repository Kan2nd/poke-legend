export default {
  dex: '0133',
  name: 'Eevee',
  types: ['normal'],
  family: 'eevee', // first form; level, items and team use this id
  playable: true,
  rarity: 'epic', // of the egg it hatches from
  color: '#d9d9bc',
  evolvesTo: [{ unit: 'vaporeon', level: 8 }, { unit: 'jolteon', level: 8 }, { unit: 'flareon', level: 8 }],
  hp: 386,
  speed: 2.93,
  power: 0.78, // attack and healing multiplier
  basic: 'tackle',
  skills: ['bodySlam', 'quickBite', 'eggBomb'],
};
