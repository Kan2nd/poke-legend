export default {
  dex: '0050',
  name: 'Diglett',
  types: ['ground'],
  family: 'diglett', // first form; level, items and team use this id
  playable: true,
  rarity: 'common', // of the egg it hatches from
  color: '#e6c27a',
  evolvesTo: { unit: 'dugtrio', level: 26 },
  hp: 220,
  speed: 3.47,
  power: 0.78, // attack and healing multiplier
  basic: 'mudSlap',
  skills: ['dig', 'mudBomb', 'earthquake'],
};
