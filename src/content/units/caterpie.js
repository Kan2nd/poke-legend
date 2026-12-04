export default {
  dex: '0010',
  name: 'Caterpie',
  types: ['bug'],
  family: 'caterpie', // first form; level, items and team use this id
  playable: true,
  rarity: 'common', // of the egg it hatches from
  color: '#c7e05a',
  evolvesTo: { unit: 'metapod', level: 7 },
  hp: 314,
  speed: 2.8,
  power: 0.68, // attack and healing multiplier
  basic: 'bugBite',
  skills: ['pinMissile', 'bugBuzz', 'stringShot'],
};
