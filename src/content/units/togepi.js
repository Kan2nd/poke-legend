export default {
  dex: '0175',
  name: 'Togepi',
  types: ['fairy'],
  family: 'togepi', // first form; level, items and team use this id
  playable: true,
  rarity: 'common', // of the egg it hatches from
  healer: 'softHeal', // its basic action on a friend
  color: '#ffb0dc',
  evolvesTo: { unit: 'togetic', level: 20 },
  hp: 332,
  speed: 2.46,
  power: 0.72, // attack and healing multiplier
  basic: 'fairyWind',
  skills: ['healPulse', 'lifeDew', 'moonblast'],
};
