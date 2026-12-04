export default {
  dex: '0133',
  name: 'Eevee',
  types: ['normal'],
  family: 'eevee', // first form; level, items and team use this id
  playable: true,
  rarity: 'epic', // of the egg it hatches from
  color: '#d9d9bc',
  evolvesTo: [{ unit: 'vaporeon', level: 22 }, { unit: 'jolteon', level: 22 }, { unit: 'flareon', level: 22 }, { unit: 'espeon', level: 22 }, { unit: 'umbreon', level: 22 }],
  hp: 386,
  speed: 2.93,
  power: 0.78, // attack and healing multiplier
  basic: 'tackle',
  skills: ['bodySlam', 'quickBite', 'eggBomb'],
};
