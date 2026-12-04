export default {
  dex: '0161',
  name: 'Sentret',
  types: ['normal'],
  family: 'sentret', // first form; level, items and team use this id
  playable: true,
  rarity: 'common', // of the egg it hatches from
  color: '#ff93c9',
  evolvesTo: { unit: 'furret', level: 15 },
  hp: 286,
  speed: 2.46,
  power: 0.73, // attack and healing multiplier
  basic: 'tackle',
  skills: ['slam', 'quickAttack', 'furySwipes'],
};
