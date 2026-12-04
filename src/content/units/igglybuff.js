export default {
  dex: '0174',
  name: 'Igglybuff',
  types: ['normal', 'fairy'],
  family: 'igglybuff', // first form; level, items and team use this id
  playable: true,
  rarity: 'uncommon', // of the egg it hatches from
  baby: true, // grows into a Pokemon of another line
  healer: 'softHeal', // its basic action on a friend
  color: '#ff93c9',
  evolvesTo: { unit: 'jigglypuff', level: 12 },
  hp: 343,
  speed: 2.39,
  power: 0.71, // attack and healing multiplier
  basic: 'tackle',
  skills: ['healPulse', 'lifeDew', 'moonblast'],
};
