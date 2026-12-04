export default {
  dex: '0102',
  name: 'Exeggcute',
  types: ['grass', 'psychic'],
  family: 'exeggcute', // first form; level, items and team use this id
  playable: true,
  rarity: 'rare', // of the egg it hatches from
  color: '#6fdc7a',
  evolvesTo: { unit: 'exeggutor', level: 25 },
  hp: 408,
  speed: 2.73,
  power: 0.8, // attack and healing multiplier
  basic: 'leafShot',
  skills: ['razorLeaf', 'sleepPowder', 'psychic'],
};
