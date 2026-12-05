export default {
  dex: '0079',
  name: 'Slowpoke',
  types: ['water', 'psychic'],
  family: 'slowpoke', // first form; level, items and team use this id
  playable: true,
  rarity: 'uncommon', // of the egg it hatches from
  color: '#59a8ff',
  evolvesTo: [{ unit: 'slowbro', level: 37 }, { unit: 'slowking', level: 37 }],
  speed: 2.4,
  basic: 'aquaTail',
  skills: ['waterGun', 'surf', 'psychic'],
};
