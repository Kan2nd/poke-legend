export default {
  dex: '0004',
  name: 'Charmander',
  types: ['fire'],
  family: 'charmander', // first form; level, items and team use this id
  playable: true,
  rarity: 'epic', // of the egg it hatches from
  evolvesTo: { unit: 'charmeleon', level: 16 },
  color: '#ff8a3d',
  hp: 280,
  speed: 3.2,
  power: 0.72, // attack and healing multiplier
  basic: 'scratch',
  skills: ['ember', 'metalClaw', 'dragonClaw'],
};
