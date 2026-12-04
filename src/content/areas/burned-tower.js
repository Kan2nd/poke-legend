// A big zone: its levels are played in order, and each level is four places to travel through.
// Each place sends its enemies in waves (see WAVES in battle.js): a wave is a list of Pokemon,
// 'pidgey' for a small one, { unit: 'pidgeotto', role: 'big' }, { unit: 'tauros', role: 'mini' }
// or { unit: 'pidgeot', boss: true }. Names are files in units/ or machine Pokemon in enemies.js.
export default {
  order: 12,
  name: 'Burned Tower',
  region: 'Johto',
  info: 'The blackened tower of Ecruteak, where three beasts once slept.',
  map: [26, 14], // spot on the Johto map
  look: 'tower', // scenery, from themes.js
  levels: [
    { name: 'Scorched Doorway', zones: [
      { waves: [
        ['gastly', 'houndour'],
        ['slugma', 'koffing', 'houndour'],
      ] },
      { waves: [
        ['rattata', 'murkrow'],
        ['misdreavus', 'magby', 'murkrow'],
      ] },
      { waves: [
        ['slugma', 'koffing'],
        ['natu', 'zubat', 'koffing'],
      ] },
      { waves: [
        ['misdreavus', 'magby'],
        ['gastly', 'houndour', 'magby'],
      ] },
    ] },
    { name: 'Ash Floor', zones: [
      { waves: [
        ['zubat', 'natu'],
        [{ unit: 'haunter', role: 'big' }, 'rattata', 'murkrow'],
      ] },
      { waves: [
        ['houndour', 'gastly'],
        [{ unit: 'houndoom', role: 'big' }, 'slugma', 'koffing'],
      ] },
      { waves: [
        ['murkrow', 'rattata'],
        [{ unit: 'magcargo', role: 'big' }, 'misdreavus', 'magby'],
      ] },
      { waves: [
        ['koffing', 'slugma'],
        [{ unit: 'weezing', role: 'big' }, { unit: 'raticate', role: 'big' }, 'zubat'],
      ] },
    ] },
    { name: 'Broken Beams', zones: [
      { waves: [
        ['misdreavus', 'magby'],
        [{ unit: 'magcargo', role: 'big' }, 'houndour', 'gastly'],
      ] },
      { waves: [
        ['natu', 'zubat'],
        ['rattata', 'murkrow'],
        [{ unit: 'xatu', role: 'big' }, 'magby', 'misdreavus'],
      ] },
      { waves: [
        ['gastly', 'houndour'],
        ['slugma', 'koffing'],
        [{ unit: 'magmar', role: 'big' }, 'zubat', 'natu'],
      ] },
      { waves: [
        ['rattata', 'murkrow'],
        ['misdreavus', 'magby'],
        [{ unit: 'raticate', role: 'big' }, { unit: 'houndoom', role: 'big' }, 'gastly'],
      ] },
    ] },
    { name: 'Smeargle\'s Room', zones: [
      { waves: [
        ['koffing', 'slugma', 'gastly'],
        [{ unit: 'xatu', role: 'big' }, 'natu', 'zubat', 'koffing'],
      ] },
      { waves: [
        ['magby', 'misdreavus', 'rattata'],
        [{ unit: 'magmar', role: 'big' }, 'gastly', 'houndour'],
        [{ unit: 'raticate', role: 'big' }, 'slugma', 'koffing', 'houndour'],
      ] },
      { waves: [
        ['zubat', 'natu', 'slugma'],
        [{ unit: 'raticate', role: 'big' }, 'rattata', 'murkrow'],
        [{ unit: 'quilava', role: 'big' }, 'misdreavus', 'magby', 'murkrow'],
      ] },
      { waves: [
        ['houndour', 'gastly', 'misdreavus'],
        [{ unit: 'quilava', role: 'big' }, 'slugma', 'koffing'],
        [{ unit: 'gengar', role: 'mini' }, { unit: 'haunter', role: 'big' }, { unit: 'weezing', role: 'big' }, 'zubat'],
      ] },
    ] },
    { name: 'Cinder Stairs', zones: [
      { waves: [
        ['rattata', 'murkrow', 'zubat'],
        [{ unit: 'raticate', role: 'big' }, { unit: 'houndoom', role: 'big' }, 'misdreavus', 'magby'],
      ] },
      { waves: [
        ['slugma', 'koffing', 'houndour'],
        [{ unit: 'quilava', role: 'big' }, 'zubat', 'natu'],
        [{ unit: 'haunter', role: 'big' }, { unit: 'weezing', role: 'big' }, 'rattata', 'murkrow'],
      ] },
      { waves: [
        ['misdreavus', 'magby', 'murkrow'],
        [{ unit: 'haunter', role: 'big' }, 'houndour', 'gastly'],
        [{ unit: 'houndoom', role: 'big' }, { unit: 'xatu', role: 'big' }, 'slugma', 'koffing'],
      ] },
      { waves: [
        ['natu', 'zubat', 'koffing'],
        [{ unit: 'houndoom', role: 'big' }, 'murkrow', 'rattata'],
        [{ unit: 'magcargo', role: 'big' }, { unit: 'magmar', role: 'big' }, { unit: 'haunter', role: 'big' }, 'magby'],
      ] },
    ] },
    { name: 'Ghost Landing', zones: [
      { waves: [
        ['houndour', 'gastly', 'misdreavus'],
        [{ unit: 'haunter', role: 'big' }, { unit: 'weezing', role: 'big' }, 'koffing', 'slugma'],
      ] },
      { waves: [
        ['murkrow', 'rattata', 'natu'],
        [{ unit: 'houndoom', role: 'big' }, 'misdreavus', 'magby'],
        [{ unit: 'magcargo', role: 'big' }, { unit: 'magmar', role: 'big' }, 'houndour', 'gastly'],
      ] },
      { waves: [
        ['koffing', 'slugma', 'gastly'],
        [{ unit: 'magcargo', role: 'big' }, 'natu', 'zubat'],
        [{ unit: 'typhlosion', role: 'mini' }, { unit: 'weezing', role: 'big' }, { unit: 'raticate', role: 'big' }, 'murkrow'],
      ] },
      { waves: [
        ['magby', 'misdreavus', 'rattata'],
        [{ unit: 'weezing', role: 'big' }, 'gastly', 'houndour'],
        [{ unit: 'houndoom', role: 'mini' }, { unit: 'xatu', role: 'big' }, { unit: 'quilava', role: 'big' }, 'koffing'],
      ] },
    ] },
    { name: 'Fallen Roof', zones: [
      { waves: [
        ['natu', 'zubat', 'koffing'],
        [{ unit: 'magcargo', role: 'big' }, { unit: 'magmar', role: 'big' }, 'rattata', 'murkrow'],
      ] },
      { waves: [
        ['gastly', 'houndour', 'magby'],
        [{ unit: 'weezing', role: 'big' }, 'koffing', 'slugma'],
        [{ unit: 'xatu', role: 'big' }, { unit: 'quilava', role: 'big' }, 'natu', 'zubat'],
      ] },
      { waves: [
        ['rattata', 'murkrow', 'zubat'],
        [{ unit: 'xatu', role: 'big' }, 'magby', 'misdreavus'],
        [{ unit: 'houndoom', role: 'mini' }, { unit: 'magmar', role: 'big' }, { unit: 'haunter', role: 'big' }, 'gastly'],
      ] },
      { waves: [
        ['slugma', 'koffing', 'houndour'],
        [{ unit: 'magmar', role: 'big' }, 'zubat', 'natu'],
        [{ unit: 'raikou', role: 'mini' }, { unit: 'raticate', role: 'big' }, { unit: 'houndoom', role: 'big' }, 'rattata'],
      ] },
    ] },
    { name: 'Sleeping Beasts', zones: [
      { waves: [
        ['magby', 'misdreavus', 'rattata'],
        [{ unit: 'xatu', role: 'big' }, { unit: 'quilava', role: 'big' }, 'houndour', 'gastly'],
      ] },
      { waves: [
        ['zubat', 'natu', 'slugma'],
        [{ unit: 'magmar', role: 'big' }, 'rattata', 'murkrow'],
        [{ unit: 'raticate', role: 'big' }, { unit: 'houndoom', role: 'big' }, 'magby', 'misdreavus'],
      ] },
      { waves: [
        ['houndour', 'gastly', 'misdreavus'],
        [{ unit: 'raticate', role: 'big' }, 'slugma', 'koffing'],
        [{ unit: 'raikou', role: 'mini' }, { unit: 'quilava', role: 'big' }, { unit: 'magcargo', role: 'big' }, 'zubat'],
      ] },
      { waves: [
        ['murkrow', 'rattata', 'natu'],
        [{ unit: 'quilava', role: 'big' }, 'misdreavus', 'magby'],
        [{ unit: 'entei', boss: true }, 'koffing', 'slugma'],
      ] },
    ] },
  ],
};
