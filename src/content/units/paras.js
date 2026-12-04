export default {
  dex: '0046',
  name: 'Paras',
  types: ['bug', 'grass'],
  family: 'paras', // first form; level, items and team use this id
  playable: true,
  rarity: 'uncommon', // of the egg it hatches from
  color: '#c7e05a',
  evolvesTo: { unit: 'parasect', level: 24 },
  hp: 322,
  speed: 2.53,
  power: 0.84, // attack and healing multiplier
  basic: 'bugBite',
  skills: ['pinMissile', 'bugBuzz', 'razorLeaf'],
};
