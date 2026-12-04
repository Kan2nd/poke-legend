export default {
  dex: '0025',
  name: 'Pikachu',
  types: ['electric'],
  family: 'pikachu', // first form; level, items and team use this id
  playable: true,
  rarity: 'rare', // of the egg it hatches from
  evolvesTo: { unit: 'raichu', level: 22 },
  color: '#ffd84a',
  hp: 290,
  speed: 3.8,
  power: 0.85, // attack and healing multiplier
  basic: 'swift',
  skills: ['thunderShock', 'thunderbolt', 'ironTail'],
};
