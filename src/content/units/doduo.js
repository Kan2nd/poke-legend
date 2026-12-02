export default {
  dex: '0084',
  name: 'Doduo',
  types: ['normal', 'flying'],
  family: 'doduo', // first form; level, items and team use this id
  playable: true,
  rarity: 'uncommon', // of the egg it hatches from
  color: '#d9d9bc',
  evolvesTo: { unit: 'dodrio', level: 11 },
  hp: 301,
  speed: 3.2,
  power: 0.9, // attack and healing multiplier
  radius: 0.58, // body size
  basic: 'tackle',
  skills: ['bodySlam', 'quickBite', 'gust'],
};
