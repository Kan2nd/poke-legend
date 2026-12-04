// A big zone: its levels are played in order, and each level is four places to travel through.
// Each place sends its enemies in waves (see WAVES in battle.js): a wave is a list of Pokemon,
// 'pidgey' for a small one, { unit: 'pidgeotto', role: 'big' }, { unit: 'tauros', role: 'mini' }
// or { unit: 'pidgeot', boss: true }. Names are files in units/ or machine Pokemon in enemies.js.
export default {
  order: 1,
  name: 'Route 1',
  region: 'Kanto',
  info: 'The grassy road from Pallet Town to Viridian City.',
  map: [17, 25.5], // spot on the Kanto map
  look: 'route', // scenery, from themes.js
  levels: [
    { name: 'Pallet Outskirts', zones: [
      { waves: [
        ['pidgey', 'nidoran-f'],
        ['spearow', 'meowth', 'caterpie'],
      ] },
      { waves: [
        ['caterpie', 'oddish'],
        ['nidoran-m', 'ekans', 'spearow'],
      ] },
      { waves: [
        ['spearow', 'meowth'],
        ['bellsprout', 'rattata', 'nidoran-m'],
      ] },
      { waves: [
        ['nidoran-m', 'ekans'],
        ['sandshrew', 'weedle', 'bellsprout'],
      ] },
    ] },
    { name: 'Meadow Walk', zones: [
      { waves: [
        ['weedle', 'bellsprout'],
        [{ unit: 'nidorina', role: 'big' }, 'pidgey', 'nidoran-f'],
      ] },
      { waves: [
        ['nidoran-f', 'sandshrew'],
        [{ unit: 'nidorino', role: 'big' }, 'caterpie', 'oddish'],
      ] },
      { waves: [
        ['oddish', 'pidgey'],
        [{ unit: 'gloom', role: 'big' }, 'spearow', 'meowth'],
      ] },
      { waves: [
        ['meowth', 'caterpie'],
        [{ unit: 'weepinbell', role: 'big' }, { unit: 'butterfree', role: 'big' }, 'ekans'],
      ] },
    ] },
    { name: 'Berry Lane', zones: [
      { waves: [
        ['nidoran-m', 'ekans'],
        [{ unit: 'gloom', role: 'big' }, 'weedle', 'bellsprout'],
      ] },
      { waves: [
        ['bellsprout', 'rattata'],
        ['pidgey', 'nidoran-f'],
        [{ unit: 'persian', role: 'big' }, 'meowth', 'caterpie'],
      ] },
      { waves: [
        ['sandshrew', 'weedle'],
        ['caterpie', 'oddish'],
        [{ unit: 'arbok', role: 'big' }, 'ekans', 'spearow'],
      ] },
      { waves: [
        ['pidgey', 'nidoran-f'],
        ['spearow', 'meowth'],
        [{ unit: 'butterfree', role: 'big' }, { unit: 'raticate', role: 'big' }, 'nidoran-m'],
      ] },
    ] },
    { name: 'Raticate\'s Burrow', zones: [
      { waves: [
        ['meowth', 'caterpie', 'oddish'],
        [{ unit: 'persian', role: 'big' }, 'nidoran-m', 'ekans', 'spearow'],
      ] },
      { waves: [
        ['ekans', 'spearow', 'meowth'],
        [{ unit: 'arbok', role: 'big' }, 'bellsprout', 'rattata'],
        [{ unit: 'butterfree', role: 'big' }, 'pidgey', 'nidoran-f', 'sandshrew'],
      ] },
      { waves: [
        ['rattata', 'nidoran-m', 'ekans'],
        [{ unit: 'butterfree', role: 'big' }, 'sandshrew', 'weedle'],
        [{ unit: 'beedrill', role: 'big' }, 'caterpie', 'oddish', 'pidgey'],
      ] },
      { waves: [
        ['weedle', 'bellsprout', 'rattata'],
        [{ unit: 'beedrill', role: 'big' }, 'pidgey', 'nidoran-f'],
        [{ unit: 'kangaskhan', role: 'mini' }, { unit: 'pidgeotto', role: 'big' }, { unit: 'nidorina', role: 'big' }, 'meowth'],
      ] },
    ] },
    { name: 'Ledge Climb', zones: [
      { waves: [
        ['pidgey', 'nidoran-f', 'sandshrew'],
        [{ unit: 'butterfree', role: 'big' }, { unit: 'raticate', role: 'big' }, 'caterpie', 'oddish'],
      ] },
      { waves: [
        ['caterpie', 'oddish', 'pidgey'],
        [{ unit: 'beedrill', role: 'big' }, 'ekans', 'spearow'],
        [{ unit: 'pidgeotto', role: 'big' }, { unit: 'nidorina', role: 'big' }, 'bellsprout', 'rattata'],
      ] },
      { waves: [
        ['spearow', 'meowth', 'caterpie'],
        [{ unit: 'pidgeotto', role: 'big' }, 'rattata', 'nidoran-m'],
        [{ unit: 'raticate', role: 'big' }, { unit: 'nidorino', role: 'big' }, 'sandshrew', 'weedle'],
      ] },
      { waves: [
        ['nidoran-m', 'ekans', 'spearow'],
        [{ unit: 'raticate', role: 'big' }, 'weedle', 'bellsprout'],
        [{ unit: 'fearow', role: 'big' }, { unit: 'gloom', role: 'big' }, { unit: 'arbok', role: 'big' }, 'nidoran-f'],
      ] },
    ] },
    { name: 'Tall Grass Maze', zones: [
      { waves: [
        ['weedle', 'bellsprout', 'rattata'],
        [{ unit: 'pidgeotto', role: 'big' }, { unit: 'nidorina', role: 'big' }, 'nidoran-f', 'sandshrew'],
      ] },
      { waves: [
        ['nidoran-f', 'sandshrew', 'weedle'],
        [{ unit: 'raticate', role: 'big' }, 'caterpie', 'oddish'],
        [{ unit: 'fearow', role: 'big' }, { unit: 'gloom', role: 'big' }, 'ekans', 'spearow'],
      ] },
      { waves: [
        ['oddish', 'pidgey', 'nidoran-f'],
        [{ unit: 'fearow', role: 'big' }, 'spearow', 'meowth'],
        [{ unit: 'farfetchd', role: 'mini' }, { unit: 'nidorina', role: 'big' }, { unit: 'weepinbell', role: 'big' }, 'rattata'],
      ] },
      { waves: [
        ['meowth', 'caterpie', 'oddish'],
        [{ unit: 'nidorina', role: 'big' }, 'nidoran-m', 'ekans'],
        [{ unit: 'tauros', role: 'mini' }, { unit: 'nidorino', role: 'big' }, { unit: 'persian', role: 'big' }, 'weedle'],
      ] },
    ] },
    { name: 'Sunset Road', zones: [
      { waves: [
        ['nidoran-m', 'ekans', 'spearow'],
        [{ unit: 'fearow', role: 'big' }, { unit: 'gloom', role: 'big' }, 'bellsprout', 'rattata'],
      ] },
      { waves: [
        ['bellsprout', 'rattata', 'nidoran-m'],
        [{ unit: 'nidorina', role: 'big' }, 'nidoran-f', 'sandshrew'],
        [{ unit: 'nidorino', role: 'big' }, { unit: 'persian', role: 'big' }, 'caterpie', 'oddish'],
      ] },
      { waves: [
        ['sandshrew', 'weedle', 'bellsprout'],
        [{ unit: 'nidorino', role: 'big' }, 'oddish', 'pidgey'],
        [{ unit: 'tauros', role: 'mini' }, { unit: 'gloom', role: 'big' }, { unit: 'arbok', role: 'big' }, 'spearow'],
      ] },
      { waves: [
        ['pidgey', 'nidoran-f', 'sandshrew'],
        [{ unit: 'gloom', role: 'big' }, 'meowth', 'caterpie'],
        [{ unit: 'dodrio', role: 'mini' }, { unit: 'weepinbell', role: 'big' }, { unit: 'butterfree', role: 'big' }, 'nidoran-m'],
      ] },
    ] },
    { name: 'Viridian Gate', zones: [
      { waves: [
        ['meowth', 'caterpie', 'oddish'],
        [{ unit: 'nidorino', role: 'big' }, { unit: 'persian', role: 'big' }, 'ekans', 'spearow'],
      ] },
      { waves: [
        ['ekans', 'spearow', 'meowth'],
        [{ unit: 'gloom', role: 'big' }, 'bellsprout', 'rattata'],
        [{ unit: 'weepinbell', role: 'big' }, { unit: 'butterfree', role: 'big' }, 'nidoran-f', 'sandshrew'],
      ] },
      { waves: [
        ['rattata', 'nidoran-m', 'ekans'],
        [{ unit: 'weepinbell', role: 'big' }, 'sandshrew', 'weedle'],
        [{ unit: 'dodrio', role: 'mini' }, { unit: 'persian', role: 'big' }, { unit: 'beedrill', role: 'big' }, 'oddish'],
      ] },
      { waves: [
        ['weedle', 'bellsprout', 'rattata'],
        [{ unit: 'persian', role: 'big' }, 'pidgey', 'nidoran-f'],
        [{ unit: 'pidgeot', boss: true }, 'nidoran-f', 'sandshrew'],
      ] },
    ] },
  ],
};
