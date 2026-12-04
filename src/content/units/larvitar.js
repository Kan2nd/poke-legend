export default {
  dex: '0246',
  name: 'Larvitar',
  types: ['rock', 'ground'],
  family: 'larvitar', // first form; level, items and team use this id
  playable: true,
  rarity: 'epic', // of the egg it hatches from
  color: '#d8c46a',
  evolvesTo: { unit: 'pupitar', level: 30 },
  hp: 346,
  speed: 2.74,
  power: 0.80, // attack and healing multiplier
  basic: 'rockSmash',
  skills: ['hyperBeam', 'thrash', 'bite'],
};
