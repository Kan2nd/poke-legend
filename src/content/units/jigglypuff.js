export default {
  dex: '0039',
  name: 'Jigglypuff',
  types: ['normal', 'fairy'],
  family: 'jigglypuff', // first form; level, items and team use this id
  playable: true,
  rarity: 'uncommon', // of the egg it hatches from
  healer: 'softHeal', // its basic action on a friend
  color: '#d9d9bc',
  evolvesTo: { unit: 'wigglytuff', level: 22 },
  speed: 2.47,
  basic: 'swift',
  skills: ['healPulse', 'lifeDew', 'moonblast'],
};
