export default {
  dex: '0280',
  name: 'Ralts',
  types: ['psychic', 'fairy'],
  family: 'ralts', // first form; level, items and team use this id
  playable: true,
  rarity: 'rare', // of the egg it hatches from
  evolvesTo: { unit: 'kirlia', level: 20 },
  color: '#9ff0c8',
  hp: 240,
  speed: 2.9,
  power: 0.72, // attack and healing multiplier
  basic: 'confusion',
  skills: ['psychic', 'healPulse', 'moonblast'],
};
