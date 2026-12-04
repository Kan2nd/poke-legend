export default {
  dex: '0440',
  name: 'Happiny',
  types: ['normal'],
  family: 'happiny', // first form; level, items and team use this id
  playable: true,
  rarity: 'rare', // of the egg it hatches from
  healer: 'softHeal', // its basic action on a friend
  evolvesTo: { unit: 'chansey', level: 15 },
  color: '#ff93c9',
  hp: 280,
  speed: 2.6,
  power: 0.68, // attack and healing multiplier
  basic: 'echoedVoice',
  skills: ['healPulse', 'lifeDew', 'eggBomb'],
};
