export default {
  dex: '0140',
  name: 'Kabuto',
  types: ['rock', 'water'],
  family: 'kabuto', // first form; level, items and team use this id
  playable: true,
  rarity: 'rare', // of the egg it hatches from
  color: '#d8c46a',
  evolvesTo: { unit: 'kabutops', level: 14 },
  hp: 325,
  speed: 2.93,
  power: 0.88, // attack and healing multiplier
  basic: 'rockSmash',
  skills: ['rockTomb', 'powerGem', 'waterGun'],
};
