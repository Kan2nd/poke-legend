export default {
  dex: '0172',
  name: 'Pichu',
  types: ['electric'],
  family: 'pichu', // first form; level, items and team use this id
  playable: true,
  rarity: 'uncommon', // of the egg it hatches from
  baby: true, // grows into a Pokemon of another line
  color: '#ffd84a',
  evolvesTo: { unit: 'pikachu', level: 12 },
  hp: 237,
  speed: 2.99,
  power: 0.70, // attack and healing multiplier
  basic: 'sparkShot',
  skills: ['thunderShock', 'bodySlam', 'swift'],
};
