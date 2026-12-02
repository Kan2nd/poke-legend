export default {
  dex: '0072',
  name: 'Tentacool',
  types: ['water', 'poison'],
  family: 'tentacool', // first form; level, items and team use this id
  playable: true,
  rarity: 'uncommon', // of the egg it hatches from
  color: '#59a8ff',
  evolvesTo: { unit: 'tentacruel', level: 10 },
  hp: 355,
  speed: 3.13,
  power: 0.76, // attack and healing multiplier
  basic: 'bubble',
  skills: ['waterGun', 'surf', 'sludgeBomb'],
};
