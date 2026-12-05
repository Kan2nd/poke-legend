export default {
  dex: '0084',
  name: 'Doduo',
  types: ['normal', 'flying'],
  family: 'doduo', // first form; level, items and team use this id
  playable: true,
  rarity: 'uncommon', // of the egg it hatches from
  color: '#d9d9bc',
  evolvesTo: { unit: 'dodrio', level: 31 },
  speed: 3.2,
  radius: 0.58, // body size
  basic: 'tackle',
  skills: ['bodySlam', 'quickBite', 'gust'],
};
