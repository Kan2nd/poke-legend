export default {
  dex: '0123',
  name: 'Scyther',
  types: ['bug', 'flying'],
  role: 'assassin', // its own speed, not Scizor's bulk, says how it plays
  family: 'scyther', // first form; level, items and team use this id
  playable: true,
  rarity: 'epic', // of the egg it hatches from
  color: '#c7e05a',
  evolvesTo: { unit: 'scizor', level: 30 },
  hp: 462,
  speed: 3.6,
  power: 1.01, // attack and healing multiplier
  radius: 0.58, // body size
  basic: 'bugBite',
  skills: ['pinMissile', 'bugBuzz', 'gust'],
};
