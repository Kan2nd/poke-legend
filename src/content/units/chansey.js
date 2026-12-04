export default {
  dex: '0113',
  name: 'Chansey',
  types: ['normal'],
  family: 'happiny', // first form; level, items and team use this id
  healer: 'softHeal', // its basic action on a friend
  evolvesTo: { unit: 'blissey', level: 35 },
  color: '#ff93c9',
  hp: 460,
  speed: 2.8,
  power: 0.9, // attack and healing multiplier
  basic: 'echoedVoice',
  skills: ['healPulse', 'lifeDew', 'eggBomb'],
};
