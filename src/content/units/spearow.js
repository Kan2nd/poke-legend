export default {
  dex: '0021',
  name: 'Spearow',
  types: ['normal', 'flying'],
  family: 'spearow', // first form; level, items and team use this id
  playable: true,
  rarity: 'common', // of the egg it hatches from
  color: '#d9d9bc',
  evolvesTo: { unit: 'fearow', level: 20 },
  hp: 303,
  speed: 3.13,
  power: 0.8, // attack and healing multiplier
  basic: 'tackle',
  skills: ['bodySlam', 'quickBite', 'gust'],
};
