export default {
  dex: '0029',
  name: 'Nidoran♀',
  types: ['poison'],
  family: 'nidoran-f', // first form; level, items and team use this id
  playable: true,
  rarity: 'common', // of the egg it hatches from
  color: '#d08cff',
  evolvesTo: { unit: 'nidorina', level: 16 },
  hp: 369,
  speed: 2.75,
  power: 0.75, // attack and healing multiplier
  basic: 'poisonTouch',
  skills: ['sludgeBomb', 'poisonJab', 'pinMissile'],
};
