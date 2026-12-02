// A big zone: its levels are played in order, and each level is four zones to travel through.
// An enemy is a name from enemies.js; { unit, role: 'mini' } makes a mini boss, { unit, boss: true } the boss.
export default {
  order: 5,
  name: 'Vermilion Harbor',
  region: 'Kanto',
  info: 'The busy docks, crackling with electricity.',
  map: [39, 24], // spot on the Kanto map
  look: 'harbor', // scenery, from themes.js
  levels: [
    { name: 'Pier One', zones: [
      ['magnemite', 'voltorb'],
      ['meltan', 'magnemite'],
      ['klink', 'meltan', 'magnemite'],
      ['magneton', 'klink', 'meltan'],
    ] },
    { name: 'Cargo Yard', zones: [
      ['meltan', 'magnemite'],
      ['klink', 'meltan'],
      ['magneton', 'klink', 'meltan'],
      ['electrode', 'voltorb', 'klink'],
    ] },
    { name: 'Fisher\'s Wharf', zones: [
      ['klink', 'meltan'],
      ['magneton', 'klink'],
      ['electrode', 'voltorb', 'klink'],
      ['klang', 'magnemite', 'voltorb'],
    ] },
    { name: 'Generator Shed', zones: [
      ['magneton', 'klink', 'meltan'],
      ['electrode', 'voltorb', 'klink'],
      ['klang', 'magnemite', 'voltorb', 'klink'],
      [{ unit: 'corviknight', role: 'mini' }, 'rotom', 'klang', 'magnemite'],
    ] },
    { name: 'Ship\'s Deck', zones: [
      ['electrode', 'voltorb', 'klink'],
      ['klang', 'magnemite', 'voltorb'],
      ['rotom', 'klang', 'magnemite', 'voltorb'],
      ['magneton', 'rotom', 'meltan', 'magnemite'],
    ] },
    { name: 'Wire Alley', zones: [
      ['klang', 'magnemite', 'voltorb'],
      ['rotom', 'klang', 'magnemite'],
      [{ unit: 'corviknight', role: 'mini' }, 'magneton', 'rotom', 'meltan'],
      ['electrode', 'magneton', 'klink', 'meltan'],
    ] },
    { name: 'Power Dock', zones: [
      ['rotom', 'klang', 'magnemite', 'voltorb'],
      ['magneton', 'rotom', 'meltan', 'magnemite'],
      [{ unit: 'corviknight', role: 'mini' }, 'electrode', 'magneton', 'klink', 'meltan'],
      ['klang', 'electrode', 'magneton', 'klink', 'meltan'],
    ] },
    { name: 'Gym Gate', zones: [
      ['magneton', 'rotom', 'meltan', 'magnemite'],
      ['electrode', 'magneton', 'klink', 'meltan'],
      [{ unit: 'corviknight', role: 'mini' }, 'klang', 'electrode', 'magneton', 'klink'],
      [{ unit: 'ironHands', boss: true }, 'rotom', 'klang', 'electrode', 'voltorb'],
    ] },
  ],
};
