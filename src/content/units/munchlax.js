export default {
  dex: '0446',
  name: 'Munchlax',
  types: ['normal'],
  family: 'munchlax', // first form; level, items and team use this id
  playable: true,
  rarity: 'epic', // of the egg it hatches from
  evolvesTo: { unit: 'snorlax', level: 25 },
  color: '#7fb7c9',
  hp: 450,
  speed: 2.2,
  power: 0.75, // attack and healing multiplier
  radius: 0.5, // body size
  basic: 'tackle',
  skills: ['bodySlam', 'surf', 'bulkUp'],
};
