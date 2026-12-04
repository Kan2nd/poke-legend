export default {
  dex: '0165',
  name: 'Ledyba',
  types: ['bug', 'flying'],
  family: 'ledyba', // first form; level, items and team use this id
  playable: true,
  rarity: 'common', // of the egg it hatches from
  color: '#c7e05a',
  evolvesTo: { unit: 'ledian', level: 18 },
  hp: 314,
  speed: 2.93,
  power: 0.72, // attack and healing multiplier
  basic: 'bugBite',
  skills: ['cometPunch', 'tackle', 'swift'],
};
