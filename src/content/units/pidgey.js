export default {
  dex: '0016',
  name: 'Pidgey',
  types: ['normal', 'flying'],
  family: 'pidgey', // first form; level, items and team use this id
  playable: true,
  rarity: 'common', // of the egg it hatches from
  color: '#d9d9bc',
  evolvesTo: { unit: 'pidgeotto', level: 18 },
  hp: 313,
  speed: 2.95,
  power: 0.74, // attack and healing multiplier
  basic: 'tackle',
  skills: ['bodySlam', 'quickBite', 'gust'],
};
