export default {
  dex: '0236',
  name: 'Tyrogue',
  types: ['fighting'],
  family: 'tyrogue', // first form; level, items and team use this id
  playable: true,
  rarity: 'rare', // of the egg it hatches from
  baby: true, // grows into a Pokemon of another line
  color: '#ff7a6a',
  evolvesTo: [{ unit: 'hitmonlee', level: 20 }, { unit: 'hitmonchan', level: 20 }, { unit: 'hitmontop', level: 20 }],
  hp: 282,
  speed: 2.66,
  power: 0.69, // attack and healing multiplier
  basic: 'karateChop',
  skills: ['tackle', 'bodySlam', 'swift'],
};
