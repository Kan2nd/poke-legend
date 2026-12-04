export default {
  dex: '0079',
  name: 'Slowpoke',
  types: ['water', 'psychic'],
  family: 'slowpoke', // first form; level, items and team use this id
  playable: true,
  rarity: 'uncommon', // of the egg it hatches from
  color: '#59a8ff',
  evolvesTo: [{ unit: 'slowbro', level: 37 }, { unit: 'slowking', level: 37 }],
  hp: 484,
  speed: 2.4,
  power: 0.82, // attack and healing multiplier
  basic: 'aquaTail',
  skills: ['waterGun', 'surf', 'psychic'],
};
