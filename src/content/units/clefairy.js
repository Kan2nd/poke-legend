export default {
  dex: '0035',
  name: 'Clefairy',
  types: ['fairy'],
  family: 'clefairy', // first form; level, items and team use this id
  playable: true,
  rarity: 'uncommon', // of the egg it hatches from
  healer: 'softHeal', // its basic action on a friend
  color: '#ffb0dc',
  evolvesTo: { unit: 'clefable', level: 22 },
  hp: 429,
  speed: 2.67,
  power: 0.8, // attack and healing multiplier
  basic: 'fairyWind',
  skills: ['healPulse', 'lifeDew', 'moonblast'],
};
