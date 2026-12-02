// A big zone: its levels are played in order, and each level is four zones to travel through.
// An enemy is a name from enemies.js; { unit, role: 'mini' } makes a mini boss, { unit, boss: true } the boss.
export default {
  order: 4,
  name: 'Cerulean Cape',
  region: 'Kanto',
  info: 'Sea winds and splashing water north of Cerulean.',
  map: [50, 6], // spot on the Kanto map
  look: 'cape', // scenery, from themes.js
  levels: [
    { name: 'Nugget Bridge', zones: [
      ['magnemite', 'voltorb'],
      ['porygon', 'magnemite'],
      ['bronzor', 'porygon', 'magnemite'],
      ['rotom', 'bronzor', 'porygon'],
    ] },
    { name: 'Tide Pools', zones: [
      ['porygon', 'magnemite'],
      ['bronzor', 'porygon'],
      ['rotom', 'bronzor', 'porygon'],
      ['magneton', 'voltorb', 'bronzor'],
    ] },
    { name: 'Sandy Cove', zones: [
      ['bronzor', 'porygon'],
      ['rotom', 'bronzor'],
      ['magneton', 'voltorb', 'bronzor'],
      ['skarmory', 'magnemite', 'voltorb'],
    ] },
    { name: 'Krabby Beach', zones: [
      ['rotom', 'bronzor', 'porygon'],
      ['magneton', 'voltorb', 'bronzor'],
      ['skarmory', 'magnemite', 'voltorb', 'bronzor'],
      [{ unit: 'regice', role: 'mini' }, 'porygon2', 'skarmory', 'magnemite'],
    ] },
    { name: 'Windy Point', zones: [
      ['magneton', 'voltorb', 'bronzor'],
      ['skarmory', 'magnemite', 'voltorb'],
      ['porygon2', 'skarmory', 'magnemite', 'voltorb'],
      ['rotom', 'porygon2', 'porygon', 'magnemite'],
    ] },
    { name: 'Sea Cottage Path', zones: [
      ['skarmory', 'magnemite', 'voltorb'],
      ['porygon2', 'skarmory', 'magnemite'],
      [{ unit: 'regice', role: 'mini' }, 'rotom', 'porygon2', 'porygon'],
      ['magneton', 'rotom', 'bronzor', 'porygon'],
    ] },
    { name: 'Storm Shallows', zones: [
      ['porygon2', 'skarmory', 'magnemite', 'voltorb'],
      ['rotom', 'porygon2', 'porygon', 'magnemite'],
      [{ unit: 'regice', role: 'mini' }, 'magneton', 'rotom', 'bronzor', 'porygon'],
      ['skarmory', 'magneton', 'rotom', 'bronzor', 'porygon'],
    ] },
    { name: 'The Deep', zones: [
      ['rotom', 'porygon2', 'porygon', 'magnemite'],
      ['magneton', 'rotom', 'bronzor', 'porygon'],
      [{ unit: 'regice', role: 'mini' }, 'skarmory', 'magneton', 'rotom', 'bronzor'],
      [{ unit: 'ironBundle', boss: true }, 'porygon2', 'skarmory', 'magneton', 'voltorb'],
    ] },
  ],
};
