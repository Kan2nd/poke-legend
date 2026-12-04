// A big zone: its levels are played in order, and each level is four places to travel through.
// Each place sends its enemies in waves (see WAVES in battle.js): a wave is a list of Pokemon,
// 'pidgey' for a small one, { unit: 'pidgeotto', role: 'big' }, { unit: 'tauros', role: 'mini' }
// or { unit: 'pidgeot', boss: true }. Names are files in units/ or machine Pokemon in enemies.js.
export default {
  order: 7,
  name: 'Cinnabar Volcano',
  region: 'Kanto',
  info: 'Scorched rock surrounded by lava.',
  map: [17, 37], // spot on the Kanto map
  look: 'volcano', // scenery, from themes.js
  levels: [
    { name: 'Ash Trail', zones: [
      { waves: [
        ['growlithe', 'magmar'],
        ['charmander', 'growlithe', 'magmar'],
      ] },
      { waves: [
        ['ponyta', 'zubat'],
        ['diglett', 'ponyta', 'zubat'],
      ] },
      { waves: [
        ['charmander', 'growlithe'],
        ['meltan', 'charmander', 'growlithe'],
      ] },
      { waves: [
        ['diglett', 'ponyta'],
        ['vulpix', 'diglett', 'ponyta'],
      ] },
    ] },
    { name: 'Ember Slope', zones: [
      { waves: [
        ['geodude', 'meltan'],
        [{ unit: 'graveler', role: 'big' }, 'geodude', 'meltan'],
      ] },
      { waves: [
        ['magmar', 'vulpix'],
        [{ unit: 'golbat', role: 'big' }, 'magmar', 'vulpix'],
      ] },
      { waves: [
        ['zubat', 'geodude'],
        [{ unit: 'flareon', role: 'big' }, 'zubat', 'geodude'],
      ] },
      { waves: [
        ['growlithe', 'magmar'],
        [{ unit: 'marowak', role: 'big' }, { unit: 'charmeleon', role: 'big' }, 'magmar'],
      ] },
    ] },
    { name: 'Lava Field', zones: [
      { waves: [
        ['diglett', 'ponyta'],
        [{ unit: 'flareon', role: 'big' }, 'diglett', 'ponyta'],
      ] },
      { waves: [
        ['meltan', 'charmander'],
        ['geodude', 'meltan'],
        [{ unit: 'rapidash', role: 'big' }, 'geodude', 'meltan'],
      ] },
      { waves: [
        ['vulpix', 'diglett'],
        ['magmar', 'vulpix'],
        [{ unit: 'ninetales', role: 'big' }, 'magmar', 'vulpix'],
      ] },
      { waves: [
        ['geodude', 'meltan'],
        ['zubat', 'geodude'],
        [{ unit: 'charmeleon', role: 'big' }, { unit: 'flareon', role: 'big' }, 'geodude'],
      ] },
    ] },
    { name: 'Magma Vent', zones: [
      { waves: [
        ['growlithe', 'magmar', 'vulpix'],
        [{ unit: 'rapidash', role: 'big' }, 'growlithe', 'magmar', 'vulpix'],
      ] },
      { waves: [
        ['ponyta', 'zubat', 'geodude'],
        [{ unit: 'ninetales', role: 'big' }, 'ponyta', 'zubat'],
        [{ unit: 'charmeleon', role: 'big' }, 'diglett', 'ponyta', 'zubat'],
      ] },
      { waves: [
        ['charmander', 'growlithe', 'magmar'],
        [{ unit: 'charmeleon', role: 'big' }, 'charmander', 'growlithe'],
        [{ unit: 'graveler', role: 'big' }, 'meltan', 'charmander', 'growlithe'],
      ] },
      { waves: [
        ['diglett', 'ponyta', 'zubat'],
        [{ unit: 'graveler', role: 'big' }, 'diglett', 'ponyta'],
        [{ unit: 'golem', role: 'mini' }, { unit: 'golbat', role: 'big' }, { unit: 'rapidash', role: 'big' }, 'diglett'],
      ] },
    ] },
    { name: 'Smoke Pass', zones: [
      { waves: [
        ['geodude', 'meltan', 'charmander'],
        [{ unit: 'charmeleon', role: 'big' }, { unit: 'flareon', role: 'big' }, 'meltan', 'charmander'],
      ] },
      { waves: [
        ['magmar', 'vulpix', 'diglett'],
        [{ unit: 'graveler', role: 'big' }, 'magmar', 'vulpix'],
        [{ unit: 'golbat', role: 'big' }, { unit: 'rapidash', role: 'big' }, 'magmar', 'vulpix'],
      ] },
      { waves: [
        ['zubat', 'geodude', 'meltan'],
        [{ unit: 'golbat', role: 'big' }, 'zubat', 'geodude'],
        [{ unit: 'flareon', role: 'big' }, { unit: 'ninetales', role: 'big' }, 'zubat', 'geodude'],
      ] },
      { waves: [
        ['growlithe', 'magmar', 'vulpix'],
        [{ unit: 'flareon', role: 'big' }, 'growlithe', 'magmar'],
        [{ unit: 'marowak', role: 'big' }, { unit: 'charmeleon', role: 'big' }, { unit: 'flareon', role: 'big' }, 'magmar'],
      ] },
    ] },
    { name: 'Crater Rim', zones: [
      { waves: [
        ['diglett', 'ponyta', 'zubat'],
        [{ unit: 'golbat', role: 'big' }, { unit: 'rapidash', role: 'big' }, 'ponyta', 'zubat'],
      ] },
      { waves: [
        ['meltan', 'charmander', 'growlithe'],
        [{ unit: 'flareon', role: 'big' }, 'meltan', 'charmander'],
        [{ unit: 'marowak', role: 'big' }, { unit: 'charmeleon', role: 'big' }, 'meltan', 'charmander'],
      ] },
      { waves: [
        ['vulpix', 'diglett', 'ponyta'],
        [{ unit: 'marowak', role: 'big' }, 'vulpix', 'diglett'],
        [{ unit: 'melmetal', role: 'mini' }, { unit: 'rapidash', role: 'big' }, { unit: 'graveler', role: 'big' }, 'vulpix'],
      ] },
      { waves: [
        ['geodude', 'meltan', 'charmander'],
        [{ unit: 'rapidash', role: 'big' }, 'geodude', 'meltan'],
        [{ unit: 'arcanine', role: 'mini' }, { unit: 'ninetales', role: 'big' }, { unit: 'golbat', role: 'big' }, 'geodude'],
      ] },
    ] },
    { name: 'Obsidian Ridge', zones: [
      { waves: [
        ['growlithe', 'magmar', 'vulpix'],
        [{ unit: 'marowak', role: 'big' }, { unit: 'charmeleon', role: 'big' }, 'magmar', 'vulpix'],
      ] },
      { waves: [
        ['ponyta', 'zubat', 'geodude'],
        [{ unit: 'rapidash', role: 'big' }, 'ponyta', 'zubat'],
        [{ unit: 'ninetales', role: 'big' }, { unit: 'golbat', role: 'big' }, 'ponyta', 'zubat'],
      ] },
      { waves: [
        ['charmander', 'growlithe', 'magmar'],
        [{ unit: 'ninetales', role: 'big' }, 'charmander', 'growlithe'],
        [{ unit: 'arcanine', role: 'mini' }, { unit: 'charmeleon', role: 'big' }, { unit: 'flareon', role: 'big' }, 'charmander'],
      ] },
      { waves: [
        ['diglett', 'ponyta', 'zubat'],
        [{ unit: 'charmeleon', role: 'big' }, 'diglett', 'ponyta'],
        [{ unit: 'charizard', role: 'mini' }, { unit: 'graveler', role: 'big' }, { unit: 'marowak', role: 'big' }, 'diglett'],
      ] },
    ] },
    { name: 'Heart of Fire', zones: [
      { waves: [
        ['geodude', 'meltan', 'charmander'],
        [{ unit: 'ninetales', role: 'big' }, { unit: 'golbat', role: 'big' }, 'meltan', 'charmander'],
      ] },
      { waves: [
        ['magmar', 'vulpix', 'diglett'],
        [{ unit: 'charmeleon', role: 'big' }, 'magmar', 'vulpix'],
        [{ unit: 'graveler', role: 'big' }, { unit: 'marowak', role: 'big' }, 'magmar', 'vulpix'],
      ] },
      { waves: [
        ['zubat', 'geodude', 'meltan'],
        [{ unit: 'graveler', role: 'big' }, 'zubat', 'geodude'],
        [{ unit: 'charizard', role: 'mini' }, { unit: 'golbat', role: 'big' }, { unit: 'rapidash', role: 'big' }, 'zubat'],
      ] },
      { waves: [
        ['growlithe', 'magmar', 'vulpix'],
        [{ unit: 'golbat', role: 'big' }, 'growlithe', 'magmar'],
        [{ unit: 'moltres', boss: true }, 'ponyta', 'zubat'],
      ] },
    ] },
  ],
};
