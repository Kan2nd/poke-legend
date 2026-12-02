// A big zone: its levels are played in order, and each level is four zones to travel through.
// An enemy is a name from enemies.js; { unit, role: 'mini' } makes a mini boss, { unit, boss: true } the boss.
export default {
  order: 8,
  name: 'Victory Road',
  region: 'Kanto',
  info: 'The last climb before the Pokémon League.',
  map: [7, 12], // spot on the Kanto map
  look: 'plateau', // scenery, from themes.js
  levels: [
    { name: 'Boulder Pass', zones: [
      ['beldum', 'klink'],
      ['golett', 'beldum'],
      ['magnemite', 'golett', 'beldum'],
      ['skarmory', 'magnemite', 'golett'],
    ] },
    { name: 'Cliff Path', zones: [
      ['golett', 'beldum'],
      ['magnemite', 'golett'],
      ['skarmory', 'magnemite', 'golett'],
      ['metang', 'klink', 'magnemite'],
    ] },
    { name: 'Trainer\'s Ledge', zones: [
      ['magnemite', 'golett'],
      ['skarmory', 'magnemite'],
      ['metang', 'klink', 'magnemite'],
      ['porygon2', 'beldum', 'klink'],
    ] },
    { name: 'Rhyhorn Guard', zones: [
      ['skarmory', 'magnemite', 'golett'],
      ['metang', 'klink', 'magnemite'],
      ['porygon2', 'beldum', 'klink', 'magnemite'],
      [{ unit: 'duraludon', role: 'mini' }, 'klang', 'porygon2', 'beldum'],
    ] },
    { name: 'Echo Canyon', zones: [
      ['metang', 'klink', 'magnemite'],
      ['porygon2', 'beldum', 'klink'],
      ['klang', 'porygon2', 'beldum', 'klink'],
      ['skarmory', 'klang', 'golett', 'beldum'],
    ] },
    { name: 'Final Ascent', zones: [
      ['porygon2', 'beldum', 'klink'],
      ['klang', 'porygon2', 'beldum'],
      [{ unit: 'duraludon', role: 'mini' }, 'skarmory', 'klang', 'golett'],
      ['metang', 'skarmory', 'magnemite', 'golett'],
    ] },
    { name: 'Champion\'s Approach', zones: [
      ['klang', 'porygon2', 'beldum', 'klink'],
      ['skarmory', 'klang', 'golett', 'beldum'],
      [{ unit: 'duraludon', role: 'mini' }, 'metang', 'skarmory', 'magnemite', 'golett'],
      ['porygon2', 'metang', 'skarmory', 'magnemite', 'golett'],
    ] },
    { name: 'League Gate', zones: [
      ['skarmory', 'klang', 'golett', 'beldum'],
      ['metang', 'skarmory', 'magnemite', 'golett'],
      [{ unit: 'duraludon', role: 'mini' }, 'porygon2', 'metang', 'skarmory', 'magnemite'],
      [{ unit: 'registeel', boss: true }, 'klang', 'porygon2', 'metang', 'klink'],
    ] },
  ],
};
