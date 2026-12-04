// A big zone: its levels are played in order, and each level is four places to travel through.
// Each place sends its enemies in waves (see WAVES in battle.js): a wave is a list of Pokemon,
// 'pidgey' for a small one, { unit: 'pidgeotto', role: 'big' }, { unit: 'tauros', role: 'mini' }
// or { unit: 'pidgeot', boss: true }. Names are files in units/ or machine Pokemon in enemies.js.
export default {
  order: 16,
  name: 'Mt. Silver',
  region: 'Johto',
  info: 'The wildest mountain of all, past the edge of Johto.',
  map: [55, 21], // spot on the Johto map
  look: 'plateau', // scenery, from themes.js
  levels: [
    { name: 'Silver Foothills', zones: [
      { waves: [
        ['larvitar', 'gligar'],
        ['phanpy', 'larvitar', 'gligar'],
      ] },
      { waves: [
        ['teddiursa', 'houndour'],
        ['dratini', 'teddiursa', 'houndour'],
      ] },
      { waves: [
        ['phanpy', 'larvitar'],
        ['sneasel', 'phanpy', 'larvitar'],
      ] },
      { waves: [
        ['dratini', 'teddiursa'],
        ['onix', 'dratini', 'teddiursa'],
      ] },
    ] },
    { name: 'Windswept Ledge', zones: [
      { waves: [
        ['murkrow', 'sneasel'],
        [{ unit: 'pupitar', role: 'big' }, 'murkrow', 'sneasel'],
      ] },
      { waves: [
        ['gligar', 'onix'],
        [{ unit: 'donphan', role: 'big' }, 'gligar', 'onix'],
      ] },
      { waves: [
        ['houndour', 'murkrow'],
        [{ unit: 'ursaring', role: 'big' }, 'houndour', 'murkrow'],
      ] },
      { waves: [
        ['larvitar', 'gligar'],
        [{ unit: 'skarmory', role: 'big' }, { unit: 'houndoom', role: 'big' }, 'gligar'],
      ] },
    ] },
    { name: 'Ursaring Den', zones: [
      { waves: [
        ['dratini', 'teddiursa'],
        [{ unit: 'ursaring', role: 'big' }, 'dratini', 'teddiursa'],
      ] },
      { waves: [
        ['sneasel', 'phanpy'],
        ['murkrow', 'sneasel'],
        [{ unit: 'steelix', role: 'big' }, 'murkrow', 'sneasel'],
      ] },
      { waves: [
        ['onix', 'dratini'],
        ['gligar', 'onix'],
        [{ unit: 'dragonair', role: 'big' }, 'gligar', 'onix'],
      ] },
      { waves: [
        ['murkrow', 'sneasel'],
        ['houndour', 'murkrow'],
        [{ unit: 'houndoom', role: 'big' }, { unit: 'ursaring', role: 'big' }, 'murkrow'],
      ] },
    ] },
    { name: 'Iron Wings', zones: [
      { waves: [
        ['larvitar', 'gligar', 'onix'],
        [{ unit: 'steelix', role: 'big' }, 'larvitar', 'gligar', 'onix'],
      ] },
      { waves: [
        ['teddiursa', 'houndour', 'murkrow'],
        [{ unit: 'dragonair', role: 'big' }, 'teddiursa', 'houndour'],
        [{ unit: 'houndoom', role: 'big' }, 'dratini', 'teddiursa', 'houndour'],
      ] },
      { waves: [
        ['phanpy', 'larvitar', 'gligar'],
        [{ unit: 'houndoom', role: 'big' }, 'phanpy', 'larvitar'],
        [{ unit: 'pupitar', role: 'big' }, 'sneasel', 'phanpy', 'larvitar'],
      ] },
      { waves: [
        ['dratini', 'teddiursa', 'houndour'],
        [{ unit: 'pupitar', role: 'big' }, 'dratini', 'teddiursa'],
        [{ unit: 'tyranitar', role: 'mini' }, { unit: 'donphan', role: 'big' }, { unit: 'steelix', role: 'big' }, 'dratini'],
      ] },
    ] },
    { name: 'Larvitar Hollow', zones: [
      { waves: [
        ['murkrow', 'sneasel', 'phanpy'],
        [{ unit: 'houndoom', role: 'big' }, { unit: 'ursaring', role: 'big' }, 'sneasel', 'phanpy'],
      ] },
      { waves: [
        ['gligar', 'onix', 'dratini'],
        [{ unit: 'pupitar', role: 'big' }, 'gligar', 'onix'],
        [{ unit: 'donphan', role: 'big' }, { unit: 'steelix', role: 'big' }, 'gligar', 'onix'],
      ] },
      { waves: [
        ['houndour', 'murkrow', 'sneasel'],
        [{ unit: 'donphan', role: 'big' }, 'houndour', 'murkrow'],
        [{ unit: 'ursaring', role: 'big' }, { unit: 'dragonair', role: 'big' }, 'houndour', 'murkrow'],
      ] },
      { waves: [
        ['larvitar', 'gligar', 'onix'],
        [{ unit: 'ursaring', role: 'big' }, 'larvitar', 'gligar'],
        [{ unit: 'skarmory', role: 'big' }, { unit: 'houndoom', role: 'big' }, { unit: 'ursaring', role: 'big' }, 'gligar'],
      ] },
    ] },
    { name: 'Cloud Stair', zones: [
      { waves: [
        ['dratini', 'teddiursa', 'houndour'],
        [{ unit: 'donphan', role: 'big' }, { unit: 'steelix', role: 'big' }, 'teddiursa', 'houndour'],
      ] },
      { waves: [
        ['sneasel', 'phanpy', 'larvitar'],
        [{ unit: 'ursaring', role: 'big' }, 'sneasel', 'phanpy'],
        [{ unit: 'skarmory', role: 'big' }, { unit: 'houndoom', role: 'big' }, 'sneasel', 'phanpy'],
      ] },
      { waves: [
        ['onix', 'dratini', 'teddiursa'],
        [{ unit: 'skarmory', role: 'big' }, 'onix', 'dratini'],
        [{ unit: 'dragonite', role: 'mini' }, { unit: 'steelix', role: 'big' }, { unit: 'pupitar', role: 'big' }, 'onix'],
      ] },
      { waves: [
        ['murkrow', 'sneasel', 'phanpy'],
        [{ unit: 'steelix', role: 'big' }, 'murkrow', 'sneasel'],
        [{ unit: 'lugia', role: 'mini' }, { unit: 'dragonair', role: 'big' }, { unit: 'donphan', role: 'big' }, 'murkrow'],
      ] },
    ] },
    { name: 'Last Camp', zones: [
      { waves: [
        ['larvitar', 'gligar', 'onix'],
        [{ unit: 'skarmory', role: 'big' }, { unit: 'houndoom', role: 'big' }, 'gligar', 'onix'],
      ] },
      { waves: [
        ['teddiursa', 'houndour', 'murkrow'],
        [{ unit: 'steelix', role: 'big' }, 'teddiursa', 'houndour'],
        [{ unit: 'dragonair', role: 'big' }, { unit: 'donphan', role: 'big' }, 'teddiursa', 'houndour'],
      ] },
      { waves: [
        ['phanpy', 'larvitar', 'gligar'],
        [{ unit: 'dragonair', role: 'big' }, 'phanpy', 'larvitar'],
        [{ unit: 'lugia', role: 'mini' }, { unit: 'houndoom', role: 'big' }, { unit: 'ursaring', role: 'big' }, 'phanpy'],
      ] },
      { waves: [
        ['dratini', 'teddiursa', 'houndour'],
        [{ unit: 'houndoom', role: 'big' }, 'dratini', 'teddiursa'],
        [{ unit: 'ho-oh', role: 'mini' }, { unit: 'pupitar', role: 'big' }, { unit: 'skarmory', role: 'big' }, 'dratini'],
      ] },
    ] },
    { name: 'Silver Summit', zones: [
      { waves: [
        ['murkrow', 'sneasel', 'phanpy'],
        [{ unit: 'dragonair', role: 'big' }, { unit: 'donphan', role: 'big' }, 'sneasel', 'phanpy'],
      ] },
      { waves: [
        ['gligar', 'onix', 'dratini'],
        [{ unit: 'houndoom', role: 'big' }, 'gligar', 'onix'],
        [{ unit: 'pupitar', role: 'big' }, { unit: 'skarmory', role: 'big' }, 'gligar', 'onix'],
      ] },
      { waves: [
        ['houndour', 'murkrow', 'sneasel'],
        [{ unit: 'pupitar', role: 'big' }, 'houndour', 'murkrow'],
        [{ unit: 'ho-oh', role: 'mini' }, { unit: 'donphan', role: 'big' }, { unit: 'steelix', role: 'big' }, 'houndour'],
      ] },
      { waves: [
        ['larvitar', 'gligar', 'onix'],
        [{ unit: 'donphan', role: 'big' }, 'larvitar', 'gligar'],
        [{ unit: 'tyranitar', boss: true }, 'teddiursa', 'houndour'],
      ] },
    ] },
  ],
};
