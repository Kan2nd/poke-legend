// A big zone: its levels are played in order, and each level is four zones to travel through.
// An enemy is a name from enemies.js; { unit, role: 'mini' } makes a mini boss, { unit, boss: true } the boss.
export default {
  order: 2,
  name: 'Viridian Forest',
  region: 'Kanto',
  info: 'A dim maze of trees, thick with bugs.',
  map: [17, 14.5], // spot on the Kanto map
  look: 'forest', // scenery, from themes.js
  levels: [
    { name: 'Forest Gate', zones: [
      ['klink', 'beldum'],
      ['porygon', 'klink'],
      ['meltan', 'porygon', 'klink'],
      ['metang', 'meltan', 'porygon'],
    ] },
    { name: 'Cocoon Clearing', zones: [
      ['porygon', 'klink'],
      ['meltan', 'porygon'],
      ['klang', 'meltan', 'porygon'],
      ['klang', 'beldum', 'meltan'],
    ] },
    { name: 'Bug Trail', zones: [
      ['meltan', 'porygon'],
      ['porygon2', 'meltan'],
      ['porygon2', 'beldum', 'meltan'],
      ['porygon2', 'klink', 'beldum'],
    ] },
    { name: 'Butterfree Glade', zones: [
      ['metang', 'meltan', 'porygon'],
      ['metang', 'beldum', 'meltan'],
      ['metang', 'klink', 'beldum', 'meltan'],
      [{ unit: 'skarmory', role: 'mini' }, 'metang', 'klang', 'klink'],
    ] },
    { name: 'Mossy Hollow', zones: [
      ['klang', 'beldum', 'meltan'],
      ['klang', 'klink', 'beldum'],
      ['klang', 'porygon2', 'klink', 'beldum'],
      ['klang', 'porygon2', 'porygon', 'klink'],
    ] },
    { name: 'Pikachu Thicket', zones: [
      ['porygon2', 'klink', 'beldum'],
      ['porygon2', 'metang', 'klink'],
      [{ unit: 'skarmory', role: 'mini' }, 'porygon2', 'metang', 'porygon'],
      ['porygon2', 'metang', 'meltan', 'porygon'],
    ] },
    { name: 'Deep Woods', zones: [
      ['metang', 'klang', 'klink', 'beldum'],
      ['metang', 'klang', 'porygon', 'klink'],
      [{ unit: 'skarmory', role: 'mini' }, 'metang', 'klang', 'meltan', 'porygon'],
      ['metang', 'klang', 'porygon2', 'meltan', 'porygon'],
    ] },
    { name: 'The Hive', zones: [
      ['klang', 'porygon2', 'porygon', 'klink'],
      ['klang', 'porygon2', 'meltan', 'porygon'],
      [{ unit: 'skarmory', role: 'mini' }, 'klang', 'porygon2', 'metang', 'meltan'],
      [{ unit: 'genesect', boss: true }, 'klang', 'porygon2', 'metang', 'beldum'],
    ] },
  ],
};
