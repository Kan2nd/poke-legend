// A big zone: its levels are played in order, and each level is four places to travel through.
// Each place sends its enemies in waves (see WAVES in battle.js): a wave is a list of Pokemon,
// 'pidgey' for a small one, { unit: 'pidgeotto', role: 'big' }, { unit: 'tauros', role: 'mini' }
// or { unit: 'pidgeot', boss: true }. Names are files in units/ or machine Pokemon in enemies.js.
export default {
  order: 2,
  name: 'Viridian Forest',
  region: 'Kanto',
  info: 'A dim maze of trees, thick with bugs.',
  map: [17, 14.5], // spot on the Kanto map
  look: 'forest', // scenery, from themes.js
  levels: [
    { name: 'Forest Gate', zones: [
      { waves: [
        ['caterpie', 'venonat'],
        ['paras', 'exeggcute', 'venonat'],
      ] },
      { waves: [
        ['metapod', 'bellsprout'],
        ['oddish', 'weedle', 'bellsprout'],
      ] },
      { waves: [
        ['paras', 'exeggcute'],
        ['pidgey', 'kakuna', 'exeggcute'],
      ] },
      { waves: [
        ['oddish', 'weedle'],
        ['caterpie', 'venonat', 'weedle'],
      ] },
    ] },
    { name: 'Cocoon Clearing', zones: [
      { waves: [
        ['kakuna', 'pidgey'],
        [{ unit: 'venomoth', role: 'big' }, 'metapod', 'bellsprout'],
      ] },
      { waves: [
        ['venonat', 'caterpie'],
        [{ unit: 'weepinbell', role: 'big' }, 'paras', 'exeggcute'],
      ] },
      { waves: [
        ['bellsprout', 'metapod'],
        [{ unit: 'gloom', role: 'big' }, 'oddish', 'weedle'],
      ] },
      { waves: [
        ['exeggcute', 'paras'],
        [{ unit: 'vileplume', role: 'big' }, { unit: 'exeggutor', role: 'big' }, 'kakuna'],
      ] },
    ] },
    { name: 'Bug Trail', zones: [
      { waves: [
        ['oddish', 'weedle'],
        [{ unit: 'gloom', role: 'big' }, 'venonat', 'caterpie'],
      ] },
      { waves: [
        ['pidgey', 'kakuna'],
        ['metapod', 'bellsprout'],
        [{ unit: 'victreebel', role: 'big' }, 'weedle', 'oddish'],
      ] },
      { waves: [
        ['caterpie', 'venonat'],
        ['paras', 'exeggcute'],
        [{ unit: 'tangela', role: 'big' }, 'kakuna', 'pidgey'],
      ] },
      { waves: [
        ['metapod', 'bellsprout'],
        ['oddish', 'weedle'],
        [{ unit: 'exeggutor', role: 'big' }, { unit: 'parasect', role: 'big' }, 'caterpie'],
      ] },
    ] },
    { name: 'Butterfree Glade', zones: [
      { waves: [
        ['exeggcute', 'paras', 'caterpie'],
        [{ unit: 'victreebel', role: 'big' }, 'pidgey', 'kakuna', 'exeggcute'],
      ] },
      { waves: [
        ['weedle', 'oddish', 'metapod'],
        [{ unit: 'tangela', role: 'big' }, 'caterpie', 'venonat'],
        [{ unit: 'exeggutor', role: 'big' }, 'paras', 'exeggcute', 'venonat'],
      ] },
      { waves: [
        ['kakuna', 'pidgey', 'paras'],
        [{ unit: 'exeggutor', role: 'big' }, 'metapod', 'bellsprout'],
        [{ unit: 'butterfree', role: 'big' }, 'oddish', 'weedle', 'bellsprout'],
      ] },
      { waves: [
        ['venonat', 'caterpie', 'oddish'],
        [{ unit: 'butterfree', role: 'big' }, 'paras', 'exeggcute'],
        [{ unit: 'ivysaur', role: 'mini' }, { unit: 'beedrill', role: 'big' }, { unit: 'weepinbell', role: 'big' }, 'kakuna'],
      ] },
    ] },
    { name: 'Mossy Hollow', zones: [
      { waves: [
        ['metapod', 'bellsprout', 'kakuna'],
        [{ unit: 'exeggutor', role: 'big' }, { unit: 'parasect', role: 'big' }, 'oddish', 'weedle'],
      ] },
      { waves: [
        ['paras', 'exeggcute', 'venonat'],
        [{ unit: 'butterfree', role: 'big' }, 'kakuna', 'pidgey'],
        [{ unit: 'beedrill', role: 'big' }, { unit: 'weepinbell', role: 'big' }, 'metapod', 'bellsprout'],
      ] },
      { waves: [
        ['oddish', 'weedle', 'bellsprout'],
        [{ unit: 'beedrill', role: 'big' }, 'venonat', 'caterpie'],
        [{ unit: 'parasect', role: 'big' }, { unit: 'gloom', role: 'big' }, 'paras', 'exeggcute'],
      ] },
      { waves: [
        ['pidgey', 'kakuna', 'exeggcute'],
        [{ unit: 'parasect', role: 'big' }, 'bellsprout', 'metapod'],
        [{ unit: 'venomoth', role: 'big' }, { unit: 'vileplume', role: 'big' }, { unit: 'exeggutor', role: 'big' }, 'weedle'],
      ] },
    ] },
    { name: 'Pikachu Thicket', zones: [
      { waves: [
        ['venonat', 'caterpie', 'oddish'],
        [{ unit: 'beedrill', role: 'big' }, { unit: 'weepinbell', role: 'big' }, 'exeggcute', 'paras'],
      ] },
      { waves: [
        ['bellsprout', 'metapod', 'pidgey'],
        [{ unit: 'parasect', role: 'big' }, 'oddish', 'weedle'],
        [{ unit: 'venomoth', role: 'big' }, { unit: 'vileplume', role: 'big' }, 'venonat', 'caterpie'],
      ] },
      { waves: [
        ['exeggcute', 'paras', 'caterpie'],
        [{ unit: 'venomoth', role: 'big' }, 'pidgey', 'kakuna'],
        [{ unit: 'venusaur', role: 'mini' }, { unit: 'weepinbell', role: 'big' }, { unit: 'victreebel', role: 'big' }, 'bellsprout'],
      ] },
      { waves: [
        ['weedle', 'oddish', 'metapod'],
        [{ unit: 'weepinbell', role: 'big' }, 'caterpie', 'venonat'],
        [{ unit: 'scyther', role: 'mini' }, { unit: 'gloom', role: 'big' }, { unit: 'tangela', role: 'big' }, 'exeggcute'],
      ] },
    ] },
    { name: 'Deep Woods', zones: [
      { waves: [
        ['pidgey', 'kakuna', 'exeggcute'],
        [{ unit: 'venomoth', role: 'big' }, { unit: 'vileplume', role: 'big' }, 'metapod', 'bellsprout'],
      ] },
      { waves: [
        ['caterpie', 'venonat', 'weedle'],
        [{ unit: 'weepinbell', role: 'big' }, 'exeggcute', 'paras'],
        [{ unit: 'gloom', role: 'big' }, { unit: 'tangela', role: 'big' }, 'pidgey', 'kakuna'],
      ] },
      { waves: [
        ['metapod', 'bellsprout', 'kakuna'],
        [{ unit: 'gloom', role: 'big' }, 'weedle', 'oddish'],
        [{ unit: 'scyther', role: 'mini' }, { unit: 'vileplume', role: 'big' }, { unit: 'exeggutor', role: 'big' }, 'caterpie'],
      ] },
      { waves: [
        ['paras', 'exeggcute', 'venonat'],
        [{ unit: 'vileplume', role: 'big' }, 'kakuna', 'pidgey'],
        [{ unit: 'pinsir', role: 'mini' }, { unit: 'victreebel', role: 'big' }, { unit: 'butterfree', role: 'big' }, 'metapod'],
      ] },
    ] },
    { name: 'The Hive', zones: [
      { waves: [
        ['weedle', 'oddish', 'metapod'],
        [{ unit: 'gloom', role: 'big' }, { unit: 'tangela', role: 'big' }, 'venonat', 'caterpie'],
      ] },
      { waves: [
        ['kakuna', 'pidgey', 'paras'],
        [{ unit: 'vileplume', role: 'big' }, 'metapod', 'bellsprout'],
        [{ unit: 'victreebel', role: 'big' }, { unit: 'butterfree', role: 'big' }, 'weedle', 'oddish'],
      ] },
      { waves: [
        ['venonat', 'caterpie', 'oddish'],
        [{ unit: 'victreebel', role: 'big' }, 'paras', 'exeggcute'],
        [{ unit: 'pinsir', role: 'mini' }, { unit: 'tangela', role: 'big' }, { unit: 'beedrill', role: 'big' }, 'kakuna'],
      ] },
      { waves: [
        ['bellsprout', 'metapod', 'pidgey'],
        [{ unit: 'tangela', role: 'big' }, 'oddish', 'weedle'],
        [{ unit: 'beedrill', boss: true }, 'exeggcute', 'paras'],
      ] },
    ] },
  ],
};
