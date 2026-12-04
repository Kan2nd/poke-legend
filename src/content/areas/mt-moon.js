// A big zone: its levels are played in order, and each level is four places to travel through.
// Each place sends its enemies in waves (see WAVES in battle.js): a wave is a list of Pokemon,
// 'pidgey' for a small one, { unit: 'pidgeotto', role: 'big' }, { unit: 'tauros', role: 'mini' }
// or { unit: 'pidgeot', boss: true }. Names are files in units/ or machine Pokemon in enemies.js.
export default {
  order: 3,
  name: 'Mt. Moon',
  region: 'Kanto',
  info: 'A cold cave where moon stones glitter.',
  map: [28.5, 7], // spot on the Kanto map
  look: 'cave', // scenery, from themes.js
  levels: [
    { name: 'Cave Mouth', zones: [
      { waves: [
        ['zubat', 'machop'],
        ['paras', 'rattata', 'machop'],
      ] },
      { waves: [
        ['diglett', 'clefairy'],
        ['mankey', 'geodude', 'clefairy'],
      ] },
      { waves: [
        ['paras', 'rattata'],
        ['cubone', 'sandshrew', 'rattata'],
      ] },
      { waves: [
        ['mankey', 'geodude'],
        ['zubat', 'machop', 'geodude'],
      ] },
    ] },
    { name: 'Zubat Tunnel', zones: [
      { waves: [
        ['sandshrew', 'cubone'],
        [{ unit: 'sandslash', role: 'big' }, 'diglett', 'clefairy'],
      ] },
      { waves: [
        ['machop', 'zubat'],
        [{ unit: 'machoke', role: 'big' }, 'paras', 'rattata'],
      ] },
      { waves: [
        ['clefairy', 'diglett'],
        [{ unit: 'primeape', role: 'big' }, 'mankey', 'geodude'],
      ] },
      { waves: [
        ['rattata', 'paras'],
        [{ unit: 'marowak', role: 'big' }, { unit: 'graveler', role: 'big' }, 'sandshrew'],
      ] },
    ] },
    { name: 'Fossil Shelf', zones: [
      { waves: [
        ['mankey', 'geodude'],
        [{ unit: 'primeape', role: 'big' }, 'machop', 'zubat'],
      ] },
      { waves: [
        ['cubone', 'sandshrew'],
        ['diglett', 'clefairy'],
        [{ unit: 'nidorino', role: 'big' }, 'geodude', 'mankey'],
      ] },
      { waves: [
        ['zubat', 'machop'],
        ['paras', 'rattata'],
        [{ unit: 'golbat', role: 'big' }, 'sandshrew', 'cubone'],
      ] },
      { waves: [
        ['diglett', 'clefairy'],
        ['mankey', 'geodude'],
        [{ unit: 'graveler', role: 'big' }, { unit: 'machoke', role: 'big' }, 'zubat'],
      ] },
    ] },
    { name: 'Golbat Roost', zones: [
      { waves: [
        ['rattata', 'paras', 'zubat'],
        [{ unit: 'nidorino', role: 'big' }, 'cubone', 'sandshrew', 'rattata'],
      ] },
      { waves: [
        ['geodude', 'mankey', 'diglett'],
        [{ unit: 'golbat', role: 'big' }, 'zubat', 'machop'],
        [{ unit: 'graveler', role: 'big' }, 'paras', 'rattata', 'machop'],
      ] },
      { waves: [
        ['sandshrew', 'cubone', 'paras'],
        [{ unit: 'graveler', role: 'big' }, 'diglett', 'clefairy'],
        [{ unit: 'dugtrio', role: 'big' }, 'mankey', 'geodude', 'clefairy'],
      ] },
      { waves: [
        ['machop', 'zubat', 'mankey'],
        [{ unit: 'dugtrio', role: 'big' }, 'paras', 'rattata'],
        [{ unit: 'rhydon', role: 'mini' }, { unit: 'sandslash', role: 'big' }, { unit: 'marowak', role: 'big' }, 'sandshrew'],
      ] },
    ] },
    { name: 'Dripping Depths', zones: [
      { waves: [
        ['diglett', 'clefairy', 'sandshrew'],
        [{ unit: 'graveler', role: 'big' }, { unit: 'machoke', role: 'big' }, 'mankey', 'geodude'],
      ] },
      { waves: [
        ['paras', 'rattata', 'machop'],
        [{ unit: 'dugtrio', role: 'big' }, 'sandshrew', 'cubone'],
        [{ unit: 'sandslash', role: 'big' }, { unit: 'marowak', role: 'big' }, 'diglett', 'clefairy'],
      ] },
      { waves: [
        ['mankey', 'geodude', 'clefairy'],
        [{ unit: 'sandslash', role: 'big' }, 'machop', 'zubat'],
        [{ unit: 'machoke', role: 'big' }, { unit: 'nidorino', role: 'big' }, 'paras', 'rattata'],
      ] },
      { waves: [
        ['cubone', 'sandshrew', 'rattata'],
        [{ unit: 'machoke', role: 'big' }, 'clefairy', 'diglett'],
        [{ unit: 'primeape', role: 'big' }, { unit: 'golbat', role: 'big' }, { unit: 'sandslash', role: 'big' }, 'geodude'],
      ] },
    ] },
    { name: 'Clefairy Dance', zones: [
      { waves: [
        ['machop', 'zubat', 'mankey'],
        [{ unit: 'sandslash', role: 'big' }, { unit: 'marowak', role: 'big' }, 'rattata', 'paras'],
      ] },
      { waves: [
        ['clefairy', 'diglett', 'cubone'],
        [{ unit: 'machoke', role: 'big' }, 'mankey', 'geodude'],
        [{ unit: 'primeape', role: 'big' }, { unit: 'golbat', role: 'big' }, 'machop', 'zubat'],
      ] },
      { waves: [
        ['rattata', 'paras', 'zubat'],
        [{ unit: 'primeape', role: 'big' }, 'cubone', 'sandshrew'],
        [{ unit: 'aerodactyl', role: 'mini' }, { unit: 'marowak', role: 'big' }, { unit: 'graveler', role: 'big' }, 'clefairy'],
      ] },
      { waves: [
        ['geodude', 'mankey', 'diglett'],
        [{ unit: 'marowak', role: 'big' }, 'zubat', 'machop'],
        [{ unit: 'rhyhorn', role: 'mini' }, { unit: 'nidorino', role: 'big' }, { unit: 'dugtrio', role: 'big' }, 'rattata'],
      ] },
    ] },
    { name: 'Crystal Path', zones: [
      { waves: [
        ['cubone', 'sandshrew', 'rattata'],
        [{ unit: 'primeape', role: 'big' }, { unit: 'golbat', role: 'big' }, 'diglett', 'clefairy'],
      ] },
      { waves: [
        ['zubat', 'machop', 'geodude'],
        [{ unit: 'marowak', role: 'big' }, 'rattata', 'paras'],
        [{ unit: 'nidorino', role: 'big' }, { unit: 'dugtrio', role: 'big' }, 'cubone', 'sandshrew'],
      ] },
      { waves: [
        ['diglett', 'clefairy', 'sandshrew'],
        [{ unit: 'nidorino', role: 'big' }, 'geodude', 'mankey'],
        [{ unit: 'rhyhorn', role: 'mini' }, { unit: 'golbat', role: 'big' }, { unit: 'sandslash', role: 'big' }, 'zubat'],
      ] },
      { waves: [
        ['paras', 'rattata', 'machop'],
        [{ unit: 'golbat', role: 'big' }, 'sandshrew', 'cubone'],
        [{ unit: 'golem', role: 'mini' }, { unit: 'graveler', role: 'big' }, { unit: 'machoke', role: 'big' }, 'diglett'],
      ] },
    ] },
    { name: 'Rock Den', zones: [
      { waves: [
        ['geodude', 'mankey', 'diglett'],
        [{ unit: 'nidorino', role: 'big' }, { unit: 'dugtrio', role: 'big' }, 'machop', 'zubat'],
      ] },
      { waves: [
        ['sandshrew', 'cubone', 'paras'],
        [{ unit: 'golbat', role: 'big' }, 'diglett', 'clefairy'],
        [{ unit: 'graveler', role: 'big' }, { unit: 'machoke', role: 'big' }, 'geodude', 'mankey'],
      ] },
      { waves: [
        ['machop', 'zubat', 'mankey'],
        [{ unit: 'graveler', role: 'big' }, 'paras', 'rattata'],
        [{ unit: 'golem', role: 'mini' }, { unit: 'dugtrio', role: 'big' }, { unit: 'primeape', role: 'big' }, 'sandshrew'],
      ] },
      { waves: [
        ['clefairy', 'diglett', 'cubone'],
        [{ unit: 'dugtrio', role: 'big' }, 'mankey', 'geodude'],
        [{ unit: 'onix', boss: true }, 'rattata', 'paras'],
      ] },
    ] },
  ],
};
