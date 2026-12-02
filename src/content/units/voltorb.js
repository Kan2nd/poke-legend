export default {
  dex: '0100',
  name: 'Voltorb',
  types: ['electric'],
  family: 'voltorb', // first form; level, items and team use this id
  playable: true,
  rarity: 'uncommon', // of the egg it hatches from
  color: '#ffd84a',
  evolvesTo: { unit: 'electrode', level: 10 },
  hp: 334,
  speed: 3.53,
  power: 0.78, // attack and healing multiplier
  basic: 'sparkShot',
  skills: ['thunderShock', 'thunderbolt', 'thunderWave'],
};
