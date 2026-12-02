export default {
  dex: '0111',
  name: 'Rhyhorn',
  types: ['ground', 'rock'],
  family: 'rhyhorn', // first form; level, items and team use this id
  playable: true,
  rarity: 'rare', // of the egg it hatches from
  color: '#e6c27a',
  evolvesTo: { unit: 'rhydon', level: 14 },
  hp: 468,
  speed: 2.53,
  power: 0.9, // attack and healing multiplier
  basic: 'mudSlap',
  skills: ['dig', 'mudBomb', 'rockTomb'],
};
