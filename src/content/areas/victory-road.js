// A big zone: its levels are played in order, and each level is four places to travel through.
// Each place sends its enemies in waves (see WAVES in battle.js): a wave is a list of Pokemon,
// 'pidgey' for a small one, { unit: 'pidgeotto', role: 'big' }, { unit: 'tauros', role: 'mini' }
// or { unit: 'pidgeot', boss: true }. Names are files in units/ or machine Pokemon in enemies.js.
export default {
  order: 8,
  name: 'Victory Road',
  region: 'Kanto',
  info: 'The last climb before the Pokémon League.',
  map: [7, 12], // spot on the Kanto map
  look: 'plateau', // scenery, from themes.js
  levels: [
    { name: 'Boulder Pass', zones: [
      { waves: [
        ['machop', 'dratini'],
        ['mankey', 'machop', 'dratini'],
      ] },
      { waves: [
        ['golbat', 'nidoran-m'],
        ['sandshrew', 'golbat', 'nidoran-m'],
      ] },
      { waves: [
        ['mankey', 'machop'],
        ['zubat', 'mankey', 'machop'],
      ] },
      { waves: [
        ['sandshrew', 'golbat'],
        ['geodude', 'sandshrew', 'golbat'],
      ] },
    ] },
    { name: 'Cliff Path', zones: [
      { waves: [
        ['rhyhorn', 'zubat'],
        [{ unit: 'dragonair', role: 'big' }, 'rhyhorn', 'zubat'],
      ] },
      { waves: [
        ['dratini', 'geodude'],
        [{ unit: 'primeape', role: 'big' }, 'dratini', 'geodude'],
      ] },
      { waves: [
        ['nidoran-m', 'rhyhorn'],
        [{ unit: 'onix', role: 'big' }, 'nidoran-m', 'rhyhorn'],
      ] },
      { waves: [
        ['machop', 'dratini'],
        [{ unit: 'nidoking', role: 'big' }, { unit: 'rhydon', role: 'big' }, 'dratini'],
      ] },
    ] },
    { name: 'Trainer\'s Ledge', zones: [
      { waves: [
        ['sandshrew', 'golbat'],
        [{ unit: 'onix', role: 'big' }, 'sandshrew', 'golbat'],
      ] },
      { waves: [
        ['zubat', 'mankey'],
        ['rhyhorn', 'zubat'],
        [{ unit: 'machoke', role: 'big' }, 'rhyhorn', 'zubat'],
      ] },
      { waves: [
        ['geodude', 'sandshrew'],
        ['dratini', 'geodude'],
        [{ unit: 'graveler', role: 'big' }, 'dratini', 'geodude'],
      ] },
      { waves: [
        ['rhyhorn', 'zubat'],
        ['nidoran-m', 'rhyhorn'],
        [{ unit: 'rhydon', role: 'big' }, { unit: 'onix', role: 'big' }, 'rhyhorn'],
      ] },
    ] },
    { name: 'Rhyhorn Guard', zones: [
      { waves: [
        ['machop', 'dratini', 'geodude'],
        [{ unit: 'machoke', role: 'big' }, 'machop', 'dratini', 'geodude'],
      ] },
      { waves: [
        ['golbat', 'nidoran-m', 'rhyhorn'],
        [{ unit: 'graveler', role: 'big' }, 'golbat', 'nidoran-m'],
        [{ unit: 'rhydon', role: 'big' }, 'sandshrew', 'golbat', 'nidoran-m'],
      ] },
      { waves: [
        ['mankey', 'machop', 'dratini'],
        [{ unit: 'rhydon', role: 'big' }, 'mankey', 'machop'],
        [{ unit: 'dragonair', role: 'big' }, 'zubat', 'mankey', 'machop'],
      ] },
      { waves: [
        ['sandshrew', 'golbat', 'nidoran-m'],
        [{ unit: 'dragonair', role: 'big' }, 'sandshrew', 'golbat'],
        [{ unit: 'nidoking', role: 'mini' }, { unit: 'primeape', role: 'big' }, { unit: 'machoke', role: 'big' }, 'sandshrew'],
      ] },
    ] },
    { name: 'Echo Canyon', zones: [
      { waves: [
        ['rhyhorn', 'zubat', 'mankey'],
        [{ unit: 'rhydon', role: 'big' }, { unit: 'onix', role: 'big' }, 'zubat', 'mankey'],
      ] },
      { waves: [
        ['dratini', 'geodude', 'sandshrew'],
        [{ unit: 'dragonair', role: 'big' }, 'dratini', 'geodude'],
        [{ unit: 'primeape', role: 'big' }, { unit: 'machoke', role: 'big' }, 'dratini', 'geodude'],
      ] },
      { waves: [
        ['nidoran-m', 'rhyhorn', 'zubat'],
        [{ unit: 'primeape', role: 'big' }, 'nidoran-m', 'rhyhorn'],
        [{ unit: 'onix', role: 'big' }, { unit: 'graveler', role: 'big' }, 'nidoran-m', 'rhyhorn'],
      ] },
      { waves: [
        ['machop', 'dratini', 'geodude'],
        [{ unit: 'onix', role: 'big' }, 'machop', 'dratini'],
        [{ unit: 'nidoking', role: 'big' }, { unit: 'rhydon', role: 'big' }, { unit: 'onix', role: 'big' }, 'dratini'],
      ] },
    ] },
    { name: 'Final Ascent', zones: [
      { waves: [
        ['sandshrew', 'golbat', 'nidoran-m'],
        [{ unit: 'primeape', role: 'big' }, { unit: 'machoke', role: 'big' }, 'golbat', 'nidoran-m'],
      ] },
      { waves: [
        ['zubat', 'mankey', 'machop'],
        [{ unit: 'onix', role: 'big' }, 'zubat', 'mankey'],
        [{ unit: 'nidoking', role: 'big' }, { unit: 'rhydon', role: 'big' }, 'zubat', 'mankey'],
      ] },
      { waves: [
        ['geodude', 'sandshrew', 'golbat'],
        [{ unit: 'nidoking', role: 'big' }, 'geodude', 'sandshrew'],
        [{ unit: 'dragonair', role: 'mini' }, { unit: 'machoke', role: 'big' }, { unit: 'dragonair', role: 'big' }, 'geodude'],
      ] },
      { waves: [
        ['rhyhorn', 'zubat', 'mankey'],
        [{ unit: 'machoke', role: 'big' }, 'rhyhorn', 'zubat'],
        [{ unit: 'machamp', role: 'mini' }, { unit: 'graveler', role: 'big' }, { unit: 'primeape', role: 'big' }, 'rhyhorn'],
      ] },
    ] },
    { name: 'Champion\'s Approach', zones: [
      { waves: [
        ['machop', 'dratini', 'geodude'],
        [{ unit: 'nidoking', role: 'big' }, { unit: 'rhydon', role: 'big' }, 'dratini', 'geodude'],
      ] },
      { waves: [
        ['golbat', 'nidoran-m', 'rhyhorn'],
        [{ unit: 'machoke', role: 'big' }, 'golbat', 'nidoran-m'],
        [{ unit: 'graveler', role: 'big' }, { unit: 'primeape', role: 'big' }, 'golbat', 'nidoran-m'],
      ] },
      { waves: [
        ['mankey', 'machop', 'dratini'],
        [{ unit: 'graveler', role: 'big' }, 'mankey', 'machop'],
        [{ unit: 'machamp', role: 'mini' }, { unit: 'rhydon', role: 'big' }, { unit: 'onix', role: 'big' }, 'mankey'],
      ] },
      { waves: [
        ['sandshrew', 'golbat', 'nidoran-m'],
        [{ unit: 'rhydon', role: 'big' }, 'sandshrew', 'golbat'],
        [{ unit: 'golem', role: 'mini' }, { unit: 'dragonair', role: 'big' }, { unit: 'nidoking', role: 'big' }, 'sandshrew'],
      ] },
    ] },
    { name: 'League Gate', zones: [
      { waves: [
        ['rhyhorn', 'zubat', 'mankey'],
        [{ unit: 'graveler', role: 'big' }, { unit: 'primeape', role: 'big' }, 'zubat', 'mankey'],
      ] },
      { waves: [
        ['dratini', 'geodude', 'sandshrew'],
        [{ unit: 'rhydon', role: 'big' }, 'dratini', 'geodude'],
        [{ unit: 'dragonair', role: 'big' }, { unit: 'nidoking', role: 'big' }, 'dratini', 'geodude'],
      ] },
      { waves: [
        ['nidoran-m', 'rhyhorn', 'zubat'],
        [{ unit: 'dragonair', role: 'big' }, 'nidoran-m', 'rhyhorn'],
        [{ unit: 'golem', role: 'mini' }, { unit: 'primeape', role: 'big' }, { unit: 'machoke', role: 'big' }, 'nidoran-m'],
      ] },
      { waves: [
        ['machop', 'dratini', 'geodude'],
        [{ unit: 'primeape', role: 'big' }, 'machop', 'dratini'],
        [{ unit: 'dragonite', boss: true }, 'golbat', 'nidoran-m'],
      ] },
    ] },
  ],
};
