// A big zone: its levels are played in order, and each level is four places to travel through.
// Each place sends its enemies in waves (see WAVES in battle.js): a wave is a list of Pokemon,
// 'pidgey' for a small one, { unit: 'pidgeotto', role: 'big' }, { unit: 'tauros', role: 'mini' }
// or { unit: 'pidgeot', boss: true }. Names are files in units/ or machine Pokemon in enemies.js.
export default {
  order: 10,
  name: 'Union Cave',
  region: 'Johto',
  info: 'A long wet cave on the way to Azalea Town.',
  map: [37, 32], // spot on the Johto map
  look: 'cave', // scenery, from themes.js
  levels: [
    { name: 'Cave Entrance', zones: [
      { waves: [
        ['zubat', 'geodude'],
        ['wooper', 'sandshrew', 'geodude'],
      ] },
      { waves: [
        ['onix', 'rattata'],
        ['slugma', 'phanpy', 'rattata'],
      ] },
      { waves: [
        ['wooper', 'sandshrew'],
        ['teddiursa', 'gligar', 'sandshrew'],
      ] },
      { waves: [
        ['slugma', 'phanpy'],
        ['zubat', 'geodude', 'phanpy'],
      ] },
    ] },
    { name: 'Wooper Pools', zones: [
      { waves: [
        ['gligar', 'teddiursa'],
        [{ unit: 'golbat', role: 'big' }, 'onix', 'rattata'],
      ] },
      { waves: [
        ['geodude', 'zubat'],
        [{ unit: 'graveler', role: 'big' }, 'wooper', 'sandshrew'],
      ] },
      { waves: [
        ['rattata', 'onix'],
        [{ unit: 'quagsire', role: 'big' }, 'slugma', 'phanpy'],
      ] },
      { waves: [
        ['sandshrew', 'wooper'],
        [{ unit: 'ursaring', role: 'big' }, { unit: 'donphan', role: 'big' }, 'gligar'],
      ] },
    ] },
    { name: 'Rock Shelf', zones: [
      { waves: [
        ['slugma', 'phanpy'],
        [{ unit: 'quagsire', role: 'big' }, 'geodude', 'zubat'],
      ] },
      { waves: [
        ['teddiursa', 'gligar'],
        ['onix', 'rattata'],
        [{ unit: 'sudowoodo', role: 'big' }, 'phanpy', 'slugma'],
      ] },
      { waves: [
        ['zubat', 'geodude'],
        ['wooper', 'sandshrew'],
        [{ unit: 'magcargo', role: 'big' }, 'gligar', 'teddiursa'],
      ] },
      { waves: [
        ['onix', 'rattata'],
        ['slugma', 'phanpy'],
        [{ unit: 'donphan', role: 'big' }, { unit: 'graveler', role: 'big' }, 'zubat'],
      ] },
    ] },
    { name: 'Echo Tunnel', zones: [
      { waves: [
        ['sandshrew', 'wooper', 'zubat'],
        [{ unit: 'sudowoodo', role: 'big' }, 'teddiursa', 'gligar', 'sandshrew'],
      ] },
      { waves: [
        ['phanpy', 'slugma', 'onix'],
        [{ unit: 'magcargo', role: 'big' }, 'zubat', 'geodude'],
        [{ unit: 'donphan', role: 'big' }, 'wooper', 'sandshrew', 'geodude'],
      ] },
      { waves: [
        ['gligar', 'teddiursa', 'wooper'],
        [{ unit: 'donphan', role: 'big' }, 'onix', 'rattata'],
        [{ unit: 'shuckle', role: 'big' }, 'slugma', 'phanpy', 'rattata'],
      ] },
      { waves: [
        ['geodude', 'zubat', 'slugma'],
        [{ unit: 'shuckle', role: 'big' }, 'wooper', 'sandshrew'],
        [{ unit: 'crobat', role: 'mini' }, { unit: 'golbat', role: 'big' }, { unit: 'ursaring', role: 'big' }, 'gligar'],
      ] },
    ] },
    { name: 'Dripping Stairs', zones: [
      { waves: [
        ['onix', 'rattata', 'gligar'],
        [{ unit: 'donphan', role: 'big' }, { unit: 'graveler', role: 'big' }, 'slugma', 'phanpy'],
      ] },
      { waves: [
        ['wooper', 'sandshrew', 'geodude'],
        [{ unit: 'shuckle', role: 'big' }, 'gligar', 'teddiursa'],
        [{ unit: 'golbat', role: 'big' }, { unit: 'ursaring', role: 'big' }, 'onix', 'rattata'],
      ] },
      { waves: [
        ['slugma', 'phanpy', 'rattata'],
        [{ unit: 'golbat', role: 'big' }, 'geodude', 'zubat'],
        [{ unit: 'graveler', role: 'big' }, { unit: 'sudowoodo', role: 'big' }, 'wooper', 'sandshrew'],
      ] },
      { waves: [
        ['teddiursa', 'gligar', 'sandshrew'],
        [{ unit: 'graveler', role: 'big' }, 'rattata', 'onix'],
        [{ unit: 'quagsire', role: 'big' }, { unit: 'magcargo', role: 'big' }, { unit: 'golbat', role: 'big' }, 'phanpy'],
      ] },
    ] },
    { name: 'Onix Trail', zones: [
      { waves: [
        ['geodude', 'zubat', 'slugma'],
        [{ unit: 'golbat', role: 'big' }, { unit: 'ursaring', role: 'big' }, 'sandshrew', 'wooper'],
      ] },
      { waves: [
        ['rattata', 'onix', 'teddiursa'],
        [{ unit: 'graveler', role: 'big' }, 'slugma', 'phanpy'],
        [{ unit: 'quagsire', role: 'big' }, { unit: 'magcargo', role: 'big' }, 'geodude', 'zubat'],
      ] },
      { waves: [
        ['sandshrew', 'wooper', 'zubat'],
        [{ unit: 'quagsire', role: 'big' }, 'teddiursa', 'gligar'],
        [{ unit: 'golem', role: 'mini' }, { unit: 'ursaring', role: 'big' }, { unit: 'donphan', role: 'big' }, 'rattata'],
      ] },
      { waves: [
        ['phanpy', 'slugma', 'onix'],
        [{ unit: 'ursaring', role: 'big' }, 'zubat', 'geodude'],
        [{ unit: 'steelix', role: 'mini' }, { unit: 'sudowoodo', role: 'big' }, { unit: 'shuckle', role: 'big' }, 'sandshrew'],
      ] },
    ] },
    { name: 'Deep Chamber', zones: [
      { waves: [
        ['teddiursa', 'gligar', 'sandshrew'],
        [{ unit: 'quagsire', role: 'big' }, { unit: 'magcargo', role: 'big' }, 'onix', 'rattata'],
      ] },
      { waves: [
        ['zubat', 'geodude', 'phanpy'],
        [{ unit: 'ursaring', role: 'big' }, 'sandshrew', 'wooper'],
        [{ unit: 'sudowoodo', role: 'big' }, { unit: 'shuckle', role: 'big' }, 'teddiursa', 'gligar'],
      ] },
      { waves: [
        ['onix', 'rattata', 'gligar'],
        [{ unit: 'sudowoodo', role: 'big' }, 'phanpy', 'slugma'],
        [{ unit: 'steelix', role: 'mini' }, { unit: 'magcargo', role: 'big' }, { unit: 'golbat', role: 'big' }, 'zubat'],
      ] },
      { waves: [
        ['wooper', 'sandshrew', 'geodude'],
        [{ unit: 'magcargo', role: 'big' }, 'gligar', 'teddiursa'],
        [{ unit: 'lapras', role: 'mini' }, { unit: 'donphan', role: 'big' }, { unit: 'graveler', role: 'big' }, 'onix'],
      ] },
    ] },
    { name: 'Friday Hollow', zones: [
      { waves: [
        ['phanpy', 'slugma', 'onix'],
        [{ unit: 'sudowoodo', role: 'big' }, { unit: 'shuckle', role: 'big' }, 'geodude', 'zubat'],
      ] },
      { waves: [
        ['gligar', 'teddiursa', 'wooper'],
        [{ unit: 'magcargo', role: 'big' }, 'onix', 'rattata'],
        [{ unit: 'donphan', role: 'big' }, { unit: 'graveler', role: 'big' }, 'phanpy', 'slugma'],
      ] },
      { waves: [
        ['geodude', 'zubat', 'slugma'],
        [{ unit: 'donphan', role: 'big' }, 'wooper', 'sandshrew'],
        [{ unit: 'lapras', role: 'mini' }, { unit: 'shuckle', role: 'big' }, { unit: 'quagsire', role: 'big' }, 'gligar'],
      ] },
      { waves: [
        ['rattata', 'onix', 'teddiursa'],
        [{ unit: 'shuckle', role: 'big' }, 'slugma', 'phanpy'],
        [{ unit: 'steelix', boss: true }, 'sandshrew', 'wooper'],
      ] },
    ] },
  ],
};
