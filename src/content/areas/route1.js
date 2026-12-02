// A big zone: its levels are played in order, and each level is four zones to travel through.
// An enemy is a name from enemies.js; { unit, role: 'mini' } makes a mini boss, { unit, boss: true } the boss.
export default {
  order: 1,
  name: 'Route 1',
  region: 'Kanto',
  info: 'The grassy road from Pallet Town to Viridian City.',
  map: [17, 25.5], // spot on the Kanto map
  look: 'route', // scenery, from themes.js
  levels: [
    { name: 'Pallet Outskirts', zones: [
      ['klink', 'magnemite'],
      ['porygon', 'klink'],
      ['voltorb', 'porygon', 'klink'],
      ['klang', 'voltorb', 'porygon'],
    ] },
    { name: 'Meadow Walk', zones: [
      ['porygon', 'klink'],
      ['voltorb', 'porygon'],
      ['magneton', 'voltorb', 'porygon'],
      ['magneton', 'magnemite', 'voltorb'],
    ] },
    { name: 'Berry Lane', zones: [
      ['voltorb', 'porygon'],
      ['electrode', 'voltorb'],
      ['electrode', 'magnemite', 'voltorb'],
      ['electrode', 'klink', 'magnemite'],
    ] },
    { name: 'Raticate\'s Burrow', zones: [
      ['klang', 'voltorb', 'porygon'],
      ['klang', 'magnemite', 'voltorb'],
      ['klang', 'klink', 'magnemite', 'voltorb'],
      [{ unit: 'klinklang', role: 'mini' }, 'klang', 'magneton', 'klink'],
    ] },
    { name: 'Ledge Climb', zones: [
      ['magneton', 'magnemite', 'voltorb'],
      ['magneton', 'klink', 'magnemite'],
      ['magneton', 'electrode', 'klink', 'magnemite'],
      ['magneton', 'electrode', 'porygon', 'klink'],
    ] },
    { name: 'Tall Grass Maze', zones: [
      ['electrode', 'klink', 'magnemite'],
      ['electrode', 'klang', 'klink'],
      [{ unit: 'klinklang', role: 'mini' }, 'electrode', 'klang', 'porygon'],
      ['electrode', 'klang', 'voltorb', 'porygon'],
    ] },
    { name: 'Sunset Road', zones: [
      ['klang', 'magneton', 'klink', 'magnemite'],
      ['klang', 'magneton', 'porygon', 'klink'],
      [{ unit: 'klinklang', role: 'mini' }, 'klang', 'magneton', 'voltorb', 'porygon'],
      ['klang', 'magneton', 'electrode', 'voltorb', 'porygon'],
    ] },
    { name: 'Viridian Gate', zones: [
      ['magneton', 'electrode', 'porygon', 'klink'],
      ['magneton', 'electrode', 'voltorb', 'porygon'],
      [{ unit: 'klinklang', role: 'mini' }, 'magneton', 'electrode', 'klang', 'voltorb'],
      [{ unit: 'magnezone', boss: true }, 'magneton', 'electrode', 'klang', 'magnemite'],
    ] },
  ],
};
