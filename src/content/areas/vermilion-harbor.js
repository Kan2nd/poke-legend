// A big zone: its levels are played in order, and each level is four places to travel through.
// Each place sends its enemies in waves (see WAVES in battle.js): a wave is a list of Pokemon,
// 'pidgey' for a small one, { unit: 'pidgeotto', role: 'big' }, { unit: 'tauros', role: 'mini' }
// or { unit: 'pidgeot', boss: true }. Names are files in units/ or machine Pokemon in enemies.js.
export default {
  order: 5,
  name: 'Vermilion Harbor',
  region: 'Kanto',
  info: 'The busy docks, crackling with electricity.',
  map: [39, 24], // spot on the Kanto map
  look: 'harbor', // scenery, from themes.js
  levels: [
    { name: 'Pier One', zones: [
      { waves: [
        ['voltorb', 'krabby'],
        ['mankey', 'porygon', 'krabby'],
      ] },
      { waves: [
        ['pikachu', 'meowth'],
        ['staryu', 'magnemite', 'meowth'],
      ] },
      { waves: [
        ['mankey', 'porygon'],
        ['growlithe', 'machop', 'porygon'],
      ] },
      { waves: [
        ['staryu', 'magnemite'],
        ['voltorb', 'krabby', 'magnemite'],
      ] },
    ] },
    { name: 'Cargo Yard', zones: [
      { waves: [
        ['machop', 'growlithe'],
        [{ unit: 'machoke', role: 'big' }, 'pikachu', 'meowth'],
      ] },
      { waves: [
        ['krabby', 'voltorb'],
        [{ unit: 'primeape', role: 'big' }, 'mankey', 'porygon'],
      ] },
      { waves: [
        ['meowth', 'pikachu'],
        [{ unit: 'kingler', role: 'big' }, 'staryu', 'magnemite'],
      ] },
      { waves: [
        ['porygon', 'mankey'],
        [{ unit: 'persian', role: 'big' }, { unit: 'magneton', role: 'big' }, 'machop'],
      ] },
    ] },
    { name: 'Fisher\'s Wharf', zones: [
      { waves: [
        ['staryu', 'magnemite'],
        [{ unit: 'kingler', role: 'big' }, 'krabby', 'voltorb'],
      ] },
      { waves: [
        ['growlithe', 'machop'],
        ['pikachu', 'meowth'],
        [{ unit: 'jolteon', role: 'big' }, 'magnemite', 'staryu'],
      ] },
      { waves: [
        ['voltorb', 'krabby'],
        ['mankey', 'porygon'],
        [{ unit: 'electrode', role: 'big' }, 'machop', 'growlithe'],
      ] },
      { waves: [
        ['pikachu', 'meowth'],
        ['staryu', 'magnemite'],
        [{ unit: 'magneton', role: 'big' }, { unit: 'primeape', role: 'big' }, 'voltorb'],
      ] },
    ] },
    { name: 'Generator Shed', zones: [
      { waves: [
        ['porygon', 'mankey', 'voltorb'],
        [{ unit: 'jolteon', role: 'big' }, 'growlithe', 'machop', 'porygon'],
      ] },
      { waves: [
        ['magnemite', 'staryu', 'pikachu'],
        [{ unit: 'electrode', role: 'big' }, 'voltorb', 'krabby'],
        [{ unit: 'magneton', role: 'big' }, 'mankey', 'porygon', 'krabby'],
      ] },
      { waves: [
        ['machop', 'growlithe', 'mankey'],
        [{ unit: 'magneton', role: 'big' }, 'pikachu', 'meowth'],
        [{ unit: 'raichu', role: 'big' }, 'staryu', 'magnemite', 'meowth'],
      ] },
      { waves: [
        ['krabby', 'voltorb', 'staryu'],
        [{ unit: 'raichu', role: 'big' }, 'mankey', 'porygon'],
        [{ unit: 'machamp', role: 'mini' }, { unit: 'machoke', role: 'big' }, { unit: 'persian', role: 'big' }, 'machop'],
      ] },
    ] },
    { name: 'Ship\'s Deck', zones: [
      { waves: [
        ['pikachu', 'meowth', 'machop'],
        [{ unit: 'magneton', role: 'big' }, { unit: 'primeape', role: 'big' }, 'staryu', 'magnemite'],
      ] },
      { waves: [
        ['mankey', 'porygon', 'krabby'],
        [{ unit: 'raichu', role: 'big' }, 'machop', 'growlithe'],
        [{ unit: 'machoke', role: 'big' }, { unit: 'persian', role: 'big' }, 'pikachu', 'meowth'],
      ] },
      { waves: [
        ['staryu', 'magnemite', 'meowth'],
        [{ unit: 'machoke', role: 'big' }, 'krabby', 'voltorb'],
        [{ unit: 'primeape', role: 'big' }, { unit: 'jolteon', role: 'big' }, 'mankey', 'porygon'],
      ] },
      { waves: [
        ['growlithe', 'machop', 'porygon'],
        [{ unit: 'primeape', role: 'big' }, 'meowth', 'pikachu'],
        [{ unit: 'kingler', role: 'big' }, { unit: 'electrode', role: 'big' }, { unit: 'machoke', role: 'big' }, 'magnemite'],
      ] },
    ] },
    { name: 'Wire Alley', zones: [
      { waves: [
        ['krabby', 'voltorb', 'staryu'],
        [{ unit: 'machoke', role: 'big' }, { unit: 'persian', role: 'big' }, 'porygon', 'mankey'],
      ] },
      { waves: [
        ['meowth', 'pikachu', 'growlithe'],
        [{ unit: 'primeape', role: 'big' }, 'staryu', 'magnemite'],
        [{ unit: 'kingler', role: 'big' }, { unit: 'electrode', role: 'big' }, 'krabby', 'voltorb'],
      ] },
      { waves: [
        ['porygon', 'mankey', 'voltorb'],
        [{ unit: 'kingler', role: 'big' }, 'growlithe', 'machop'],
        [{ unit: 'arcanine', role: 'mini' }, { unit: 'persian', role: 'big' }, { unit: 'magneton', role: 'big' }, 'meowth'],
      ] },
      { waves: [
        ['magnemite', 'staryu', 'pikachu'],
        [{ unit: 'persian', role: 'big' }, 'voltorb', 'krabby'],
        [{ unit: 'hitmonchan', role: 'mini' }, { unit: 'jolteon', role: 'big' }, { unit: 'raichu', role: 'big' }, 'porygon'],
      ] },
    ] },
    { name: 'Power Dock', zones: [
      { waves: [
        ['growlithe', 'machop', 'porygon'],
        [{ unit: 'kingler', role: 'big' }, { unit: 'electrode', role: 'big' }, 'pikachu', 'meowth'],
      ] },
      { waves: [
        ['voltorb', 'krabby', 'magnemite'],
        [{ unit: 'persian', role: 'big' }, 'porygon', 'mankey'],
        [{ unit: 'jolteon', role: 'big' }, { unit: 'raichu', role: 'big' }, 'growlithe', 'machop'],
      ] },
      { waves: [
        ['pikachu', 'meowth', 'machop'],
        [{ unit: 'jolteon', role: 'big' }, 'magnemite', 'staryu'],
        [{ unit: 'hitmonchan', role: 'mini' }, { unit: 'electrode', role: 'big' }, { unit: 'machoke', role: 'big' }, 'voltorb'],
      ] },
      { waves: [
        ['mankey', 'porygon', 'krabby'],
        [{ unit: 'electrode', role: 'big' }, 'machop', 'growlithe'],
        [{ unit: 'hitmonlee', role: 'mini' }, { unit: 'magneton', role: 'big' }, { unit: 'primeape', role: 'big' }, 'pikachu'],
      ] },
    ] },
    { name: 'Gym Gate', zones: [
      { waves: [
        ['magnemite', 'staryu', 'pikachu'],
        [{ unit: 'jolteon', role: 'big' }, { unit: 'raichu', role: 'big' }, 'krabby', 'voltorb'],
      ] },
      { waves: [
        ['machop', 'growlithe', 'mankey'],
        [{ unit: 'electrode', role: 'big' }, 'pikachu', 'meowth'],
        [{ unit: 'magneton', role: 'big' }, { unit: 'primeape', role: 'big' }, 'magnemite', 'staryu'],
      ] },
      { waves: [
        ['krabby', 'voltorb', 'staryu'],
        [{ unit: 'magneton', role: 'big' }, 'mankey', 'porygon'],
        [{ unit: 'hitmonlee', role: 'mini' }, { unit: 'raichu', role: 'big' }, { unit: 'kingler', role: 'big' }, 'machop'],
      ] },
      { waves: [
        ['meowth', 'pikachu', 'growlithe'],
        [{ unit: 'raichu', role: 'big' }, 'staryu', 'magnemite'],
        [{ unit: 'electabuzz', boss: true }, 'porygon', 'mankey'],
      ] },
    ] },
  ],
};
