export default {
  dex: '0173',
  name: 'Cleffa',
  types: ['fairy'],
  family: 'cleffa', // first form; level, items and team use this id
  playable: true,
  rarity: 'uncommon', // of the egg it hatches from
  baby: true, // grows into a Pokemon of another line
  healer: 'softHeal', // its basic action on a friend
  color: '#ffb0dc',
  evolvesTo: { unit: 'clefairy', level: 12 },
  hp: 308,
  speed: 2.39,
  power: 0.72, // attack and healing multiplier
  basic: 'fairyWind',
  skills: ['healPulse', 'lifeDew', 'moonblast'],
};
