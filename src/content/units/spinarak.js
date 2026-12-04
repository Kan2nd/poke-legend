export default {
  dex: '0167',
  name: 'Spinarak',
  types: ['bug', 'poison'],
  family: 'spinarak', // first form; level, items and team use this id
  playable: true,
  rarity: 'common', // of the egg it hatches from
  color: '#c7e05a',
  evolvesTo: { unit: 'ariados', level: 22 },
  hp: 305,
  speed: 2.59,
  power: 0.78, // attack and healing multiplier
  basic: 'bugBite',
  skills: ['leechLife', 'psychic', 'furySwipes'],
};
