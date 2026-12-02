export default {
  dex: '0048',
  name: 'Venonat',
  types: ['bug', 'poison'],
  family: 'venonat', // first form; level, items and team use this id
  playable: true,
  rarity: 'uncommon', // of the egg it hatches from
  color: '#c7e05a',
  evolvesTo: { unit: 'venomoth', level: 11 },
  hp: 394,
  speed: 2.8,
  power: 0.78, // attack and healing multiplier
  basic: 'bugBite',
  skills: ['pinMissile', 'bugBuzz', 'sludgeBomb'],
};
