export default {
  dex: '0239',
  name: 'Elekid',
  types: ['electric'],
  family: 'elekid', // first form; level, items and team use this id
  playable: true,
  rarity: 'rare', // of the egg it hatches from
  baby: true, // grows into a Pokemon of another line
  color: '#ffd84a',
  evolvesTo: { unit: 'electabuzz', level: 30 },
  hp: 339,
  speed: 3.46,
  power: 0.83, // attack and healing multiplier
  basic: 'sparkShot',
  skills: ['thunderbolt', 'thunderPunch', 'quickAttack'],
};
