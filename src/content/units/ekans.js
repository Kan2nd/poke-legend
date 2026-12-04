export default {
  dex: '0023',
  name: 'Ekans',
  types: ['poison'],
  family: 'ekans', // first form; level, items and team use this id
  playable: true,
  rarity: 'common', // of the egg it hatches from
  color: '#d08cff',
  evolvesTo: { unit: 'arbok', level: 22 },
  hp: 314,
  speed: 2.93,
  power: 0.8, // attack and healing multiplier
  radius: 0.7, // body size
  basic: 'poisonTouch',
  skills: ['sludgeBomb', 'poisonJab', 'pinMissile'],
};
