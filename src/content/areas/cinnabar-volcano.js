// A big zone: its levels are played in order, and each level is four zones to travel through.
// An enemy is a name from enemies.js; { unit, role: 'mini' } makes a mini boss, { unit, boss: true } the boss.
export default {
  order: 7,
  name: 'Cinnabar Volcano',
  region: 'Kanto',
  info: 'Scorched rock surrounded by lava.',
  map: [17, 37], // spot on the Kanto map
  look: 'volcano', // scenery, from themes.js
  levels: [
    { name: 'Ash Trail', zones: [
      ['meltan', 'golett'],
      ['klink', 'meltan'],
      ['beldum', 'klink', 'meltan'],
      ['klang', 'beldum', 'klink'],
    ] },
    { name: 'Ember Slope', zones: [
      ['klink', 'meltan'],
      ['beldum', 'klink'],
      ['klang', 'beldum', 'klink'],
      ['metang', 'golett', 'beldum'],
    ] },
    { name: 'Lava Field', zones: [
      ['beldum', 'klink'],
      ['klang', 'beldum'],
      ['metang', 'golett', 'beldum'],
      ['skarmory', 'meltan', 'golett'],
    ] },
    { name: 'Magma Vent', zones: [
      ['klang', 'beldum', 'klink'],
      ['metang', 'golett', 'beldum'],
      ['skarmory', 'meltan', 'golett', 'beldum'],
      [{ unit: 'melmetal', role: 'mini' }, 'electrode', 'skarmory', 'meltan'],
    ] },
    { name: 'Smoke Pass', zones: [
      ['metang', 'golett', 'beldum'],
      ['skarmory', 'meltan', 'golett'],
      ['electrode', 'skarmory', 'meltan', 'golett'],
      ['klang', 'electrode', 'klink', 'meltan'],
    ] },
    { name: 'Crater Rim', zones: [
      ['skarmory', 'meltan', 'golett'],
      ['electrode', 'skarmory', 'meltan'],
      [{ unit: 'melmetal', role: 'mini' }, 'klang', 'electrode', 'klink'],
      ['metang', 'klang', 'beldum', 'klink'],
    ] },
    { name: 'Obsidian Ridge', zones: [
      ['electrode', 'skarmory', 'meltan', 'golett'],
      ['klang', 'electrode', 'klink', 'meltan'],
      [{ unit: 'melmetal', role: 'mini' }, 'metang', 'klang', 'beldum', 'klink'],
      ['skarmory', 'metang', 'klang', 'beldum', 'klink'],
    ] },
    { name: 'Heart of Fire', zones: [
      ['klang', 'electrode', 'klink', 'meltan'],
      ['metang', 'klang', 'beldum', 'klink'],
      [{ unit: 'melmetal', role: 'mini' }, 'skarmory', 'metang', 'klang', 'beldum'],
      [{ unit: 'ironMoth', boss: true }, 'electrode', 'skarmory', 'metang', 'golett'],
    ] },
  ],
};
