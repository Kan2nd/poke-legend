export default {
  dex: '0081',
  name: 'Magnemite',
  types: ['electric', 'steel'],
  family: 'magnemite', // first form; level, items and team use this id
  playable: true,
  rarity: 'uncommon', // of the egg it hatches from
  color: '#ffd84a',
  evolvesTo: { unit: 'magneton', level: 30 },
  hp: 303,
  speed: 2.8,
  power: 0.95, // attack and healing multiplier
  basic: 'sparkShot',
  skills: ['thunderShock', 'thunderbolt', 'metalClaw'],
};
