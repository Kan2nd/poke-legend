export default {
  dex: '0013',
  name: 'Weedle',
  types: ['bug', 'poison'],
  family: 'weedle', // first form; level, items and team use this id
  playable: true,
  rarity: 'common', // of the egg it hatches from
  color: '#c7e05a',
  evolvesTo: { unit: 'kakuna', level: 7 },
  hp: 295,
  speed: 2.87,
  power: 0.7, // attack and healing multiplier
  basic: 'bugBite',
  skills: ['pinMissile', 'bugBuzz', 'sludgeBomb'],
};
