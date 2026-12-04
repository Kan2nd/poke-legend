export default {
  dex: '0240',
  name: 'Magby',
  types: ['fire'],
  family: 'magby', // first form; level, items and team use this id
  playable: true,
  rarity: 'rare', // of the egg it hatches from
  baby: true, // grows into a Pokemon of another line
  color: '#ff8a3d',
  evolvesTo: { unit: 'magmar', level: 30 },
  hp: 340,
  speed: 3.3,
  power: 0.86, // attack and healing multiplier
  basic: 'fireShot',
  skills: ['flamethrower', 'firePunch', 'smog'],
};
