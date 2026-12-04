// A big zone: its levels are played in order, and each level is four places to travel through.
// Each place sends its enemies in waves (see WAVES in battle.js): a wave is a list of Pokemon,
// 'pidgey' for a small one, { unit: 'pidgeotto', role: 'big' }, { unit: 'tauros', role: 'mini' }
// or { unit: 'pidgeot', boss: true }. Names are files in units/ or machine Pokemon in enemies.js.
export default {
  order: 6,
  name: 'Lavender Tower',
  region: 'Kanto',
  info: 'A quiet graveyard where spirits linger.',
  map: [52, 16], // spot on the Kanto map
  look: 'tower', // scenery, from themes.js
  levels: [
    { name: 'Grave Walk', zones: [
      { waves: [
        ['gastly', 'oddish'],
        ['grimer', 'golett', 'oddish'],
      ] },
      { waves: [
        ['drowzee', 'cubone'],
        ['ekans', 'zubat', 'cubone'],
      ] },
      { waves: [
        ['grimer', 'golett'],
        ['abra', 'koffing', 'golett'],
      ] },
      { waves: [
        ['ekans', 'zubat'],
        ['gastly', 'oddish', 'zubat'],
      ] },
    ] },
    { name: 'Misty Rows', zones: [
      { waves: [
        ['koffing', 'abra'],
        [{ unit: 'muk', role: 'big' }, 'drowzee', 'cubone'],
      ] },
      { waves: [
        ['oddish', 'gastly'],
        [{ unit: 'kadabra', role: 'big' }, 'grimer', 'golett'],
      ] },
      { waves: [
        ['cubone', 'drowzee'],
        [{ unit: 'arbok', role: 'big' }, 'ekans', 'zubat'],
      ] },
      { waves: [
        ['golett', 'grimer'],
        [{ unit: 'marowak', role: 'big' }, { unit: 'hypno', role: 'big' }, 'koffing'],
      ] },
    ] },
    { name: 'Candle Path', zones: [
      { waves: [
        ['ekans', 'zubat'],
        [{ unit: 'arbok', role: 'big' }, 'oddish', 'gastly'],
      ] },
      { waves: [
        ['abra', 'koffing'],
        ['drowzee', 'cubone'],
        [{ unit: 'vileplume', role: 'big' }, 'zubat', 'ekans'],
      ] },
      { waves: [
        ['gastly', 'oddish'],
        ['grimer', 'golett'],
        [{ unit: 'haunter', role: 'big' }, 'koffing', 'abra'],
      ] },
      { waves: [
        ['drowzee', 'cubone'],
        ['ekans', 'zubat'],
        [{ unit: 'hypno', role: 'big' }, { unit: 'kadabra', role: 'big' }, 'gastly'],
      ] },
    ] },
    { name: 'Haunter\'s Corner', zones: [
      { waves: [
        ['golett', 'grimer', 'gastly'],
        [{ unit: 'vileplume', role: 'big' }, 'abra', 'koffing', 'golett'],
      ] },
      { waves: [
        ['zubat', 'ekans', 'drowzee'],
        [{ unit: 'haunter', role: 'big' }, 'gastly', 'oddish'],
        [{ unit: 'hypno', role: 'big' }, 'grimer', 'golett', 'oddish'],
      ] },
      { waves: [
        ['koffing', 'abra', 'grimer'],
        [{ unit: 'hypno', role: 'big' }, 'drowzee', 'cubone'],
        [{ unit: 'weezing', role: 'big' }, 'ekans', 'zubat', 'cubone'],
      ] },
      { waves: [
        ['oddish', 'gastly', 'ekans'],
        [{ unit: 'weezing', role: 'big' }, 'grimer', 'golett'],
        [{ unit: 'alakazam', role: 'mini' }, { unit: 'muk', role: 'big' }, { unit: 'marowak', role: 'big' }, 'koffing'],
      ] },
    ] },
    { name: 'Silent Garden', zones: [
      { waves: [
        ['drowzee', 'cubone', 'koffing'],
        [{ unit: 'hypno', role: 'big' }, { unit: 'kadabra', role: 'big' }, 'ekans', 'zubat'],
      ] },
      { waves: [
        ['grimer', 'golett', 'oddish'],
        [{ unit: 'weezing', role: 'big' }, 'koffing', 'abra'],
        [{ unit: 'muk', role: 'big' }, { unit: 'marowak', role: 'big' }, 'drowzee', 'cubone'],
      ] },
      { waves: [
        ['ekans', 'zubat', 'cubone'],
        [{ unit: 'muk', role: 'big' }, 'oddish', 'gastly'],
        [{ unit: 'kadabra', role: 'big' }, { unit: 'vileplume', role: 'big' }, 'grimer', 'golett'],
      ] },
      { waves: [
        ['abra', 'koffing', 'golett'],
        [{ unit: 'kadabra', role: 'big' }, 'cubone', 'drowzee'],
        [{ unit: 'arbok', role: 'big' }, { unit: 'haunter', role: 'big' }, { unit: 'muk', role: 'big' }, 'zubat'],
      ] },
    ] },
    { name: 'Mourning Field', zones: [
      { waves: [
        ['oddish', 'gastly', 'ekans'],
        [{ unit: 'muk', role: 'big' }, { unit: 'marowak', role: 'big' }, 'golett', 'grimer'],
      ] },
      { waves: [
        ['cubone', 'drowzee', 'abra'],
        [{ unit: 'kadabra', role: 'big' }, 'ekans', 'zubat'],
        [{ unit: 'arbok', role: 'big' }, { unit: 'haunter', role: 'big' }, 'oddish', 'gastly'],
      ] },
      { waves: [
        ['golett', 'grimer', 'gastly'],
        [{ unit: 'arbok', role: 'big' }, 'abra', 'koffing'],
        [{ unit: 'marowak', role: 'mini' }, { unit: 'marowak', role: 'big' }, { unit: 'hypno', role: 'big' }, 'cubone'],
      ] },
      { waves: [
        ['zubat', 'ekans', 'drowzee'],
        [{ unit: 'marowak', role: 'big' }, 'gastly', 'oddish'],
        [{ unit: 'kadabra', role: 'mini' }, { unit: 'vileplume', role: 'big' }, { unit: 'weezing', role: 'big' }, 'golett'],
      ] },
    ] },
    { name: 'Summit Stones', zones: [
      { waves: [
        ['abra', 'koffing', 'golett'],
        [{ unit: 'arbok', role: 'big' }, { unit: 'haunter', role: 'big' }, 'drowzee', 'cubone'],
      ] },
      { waves: [
        ['gastly', 'oddish', 'zubat'],
        [{ unit: 'marowak', role: 'big' }, 'golett', 'grimer'],
        [{ unit: 'vileplume', role: 'big' }, { unit: 'weezing', role: 'big' }, 'abra', 'koffing'],
      ] },
      { waves: [
        ['drowzee', 'cubone', 'koffing'],
        [{ unit: 'vileplume', role: 'big' }, 'zubat', 'ekans'],
        [{ unit: 'kadabra', role: 'mini' }, { unit: 'haunter', role: 'big' }, { unit: 'muk', role: 'big' }, 'gastly'],
      ] },
      { waves: [
        ['grimer', 'golett', 'oddish'],
        [{ unit: 'haunter', role: 'big' }, 'koffing', 'abra'],
        [{ unit: 'golurk', role: 'mini' }, { unit: 'hypno', role: 'big' }, { unit: 'kadabra', role: 'big' }, 'drowzee'],
      ] },
    ] },
    { name: 'Restless Spirit', zones: [
      { waves: [
        ['zubat', 'ekans', 'drowzee'],
        [{ unit: 'vileplume', role: 'big' }, { unit: 'weezing', role: 'big' }, 'oddish', 'gastly'],
      ] },
      { waves: [
        ['koffing', 'abra', 'grimer'],
        [{ unit: 'haunter', role: 'big' }, 'drowzee', 'cubone'],
        [{ unit: 'hypno', role: 'big' }, { unit: 'kadabra', role: 'big' }, 'zubat', 'ekans'],
      ] },
      { waves: [
        ['oddish', 'gastly', 'ekans'],
        [{ unit: 'hypno', role: 'big' }, 'grimer', 'golett'],
        [{ unit: 'golurk', role: 'mini' }, { unit: 'weezing', role: 'big' }, { unit: 'arbok', role: 'big' }, 'koffing'],
      ] },
      { waves: [
        ['cubone', 'drowzee', 'abra'],
        [{ unit: 'weezing', role: 'big' }, 'ekans', 'zubat'],
        [{ unit: 'gengar', boss: true }, 'golett', 'grimer'],
      ] },
    ] },
  ],
};
