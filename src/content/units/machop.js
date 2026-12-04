export default {
  dex: '0066',
  name: 'Machop',
  types: ['fighting'],
  family: 'machop', // first form; level, items and team use this id
  playable: true,
  rarity: 'uncommon', // of the egg it hatches from
  evolvesTo: { unit: 'machoke', level: 28 },
  color: '#c7d36a',
  hp: 360,
  speed: 2.9,
  power: 0.72, // attack and healing multiplier
  basic: 'karateChop',
  skills: ['dynamicPunch', 'bulkUp', 'rockTomb'],
};
