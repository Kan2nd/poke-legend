export default {
  dex: '0041',
  name: 'Zubat',
  types: ['poison', 'flying'],
  family: 'zubat', // first form; level, items and team use this id
  playable: true,
  rarity: 'common', // of the egg it hatches from
  color: '#d08cff',
  evolvesTo: { unit: 'golbat', level: 22 },
  hp: 313,
  speed: 2.93,
  power: 0.74, // attack and healing multiplier
  basic: 'poisonTouch',
  skills: ['sludgeBomb', 'poisonJab', 'gust'],
};
