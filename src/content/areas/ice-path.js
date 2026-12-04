// A big zone: its levels are played in order, and each level is four places to travel through.
// Each place sends its enemies in waves (see WAVES in battle.js): a wave is a list of Pokemon,
// 'pidgey' for a small one, { unit: 'pidgeotto', role: 'big' }, { unit: 'tauros', role: 'mini' }
// or { unit: 'pidgeot', boss: true }. Names are files in units/ or machine Pokemon in enemies.js.
export default {
  order: 15,
  name: 'Ice Path',
  region: 'Johto',
  info: 'A frozen passage to Blackthorn City.',
  map: [45, 9], // spot on the Johto map
  look: 'ice', // scenery, from themes.js
  levels: [
    { name: 'Frosted Mouth', zones: [
      { waves: [
        ['swinub', 'sneasel'],
        ['delibird', 'swinub', 'sneasel'],
      ] },
      { waves: [
        ['zubat', 'seel'],
        ['shellder', 'zubat', 'seel'],
      ] },
      { waves: [
        ['delibird', 'swinub'],
        ['smoochum', 'delibird', 'swinub'],
      ] },
      { waves: [
        ['shellder', 'zubat'],
        ['teddiursa', 'shellder', 'zubat'],
      ] },
    ] },
    { name: 'Slippery Floor', zones: [
      { waves: [
        ['dratini', 'smoochum'],
        [{ unit: 'piloswine', role: 'big' }, 'dratini', 'smoochum'],
      ] },
      { waves: [
        ['sneasel', 'teddiursa'],
        [{ unit: 'golbat', role: 'big' }, 'sneasel', 'teddiursa'],
      ] },
      { waves: [
        ['seel', 'dratini'],
        [{ unit: 'dewgong', role: 'big' }, 'seel', 'dratini'],
      ] },
      { waves: [
        ['swinub', 'sneasel'],
        [{ unit: 'cloyster', role: 'big' }, { unit: 'jynx', role: 'big' }, 'sneasel'],
      ] },
    ] },
    { name: 'Icicle Hall', zones: [
      { waves: [
        ['shellder', 'zubat'],
        [{ unit: 'dewgong', role: 'big' }, 'shellder', 'zubat'],
      ] },
      { waves: [
        ['smoochum', 'delibird'],
        ['dratini', 'smoochum'],
        [{ unit: 'ursaring', role: 'big' }, 'dratini', 'smoochum'],
      ] },
      { waves: [
        ['teddiursa', 'shellder'],
        ['sneasel', 'teddiursa'],
        [{ unit: 'dragonair', role: 'big' }, 'sneasel', 'teddiursa'],
      ] },
      { waves: [
        ['dratini', 'smoochum'],
        ['seel', 'dratini'],
        [{ unit: 'jynx', role: 'big' }, { unit: 'dewgong', role: 'big' }, 'dratini'],
      ] },
    ] },
    { name: 'Swinub Burrow', zones: [
      { waves: [
        ['swinub', 'sneasel', 'teddiursa'],
        [{ unit: 'ursaring', role: 'big' }, 'swinub', 'sneasel', 'teddiursa'],
      ] },
      { waves: [
        ['zubat', 'seel', 'dratini'],
        [{ unit: 'dragonair', role: 'big' }, 'zubat', 'seel'],
        [{ unit: 'jynx', role: 'big' }, 'shellder', 'zubat', 'seel'],
      ] },
      { waves: [
        ['delibird', 'swinub', 'sneasel'],
        [{ unit: 'jynx', role: 'big' }, 'delibird', 'swinub'],
        [{ unit: 'piloswine', role: 'big' }, 'smoochum', 'delibird', 'swinub'],
      ] },
      { waves: [
        ['shellder', 'zubat', 'seel'],
        [{ unit: 'piloswine', role: 'big' }, 'shellder', 'zubat'],
        [{ unit: 'lapras', role: 'mini' }, { unit: 'golbat', role: 'big' }, { unit: 'ursaring', role: 'big' }, 'shellder'],
      ] },
    ] },
    { name: 'Frozen Steps', zones: [
      { waves: [
        ['dratini', 'smoochum', 'delibird'],
        [{ unit: 'jynx', role: 'big' }, { unit: 'dewgong', role: 'big' }, 'smoochum', 'delibird'],
      ] },
      { waves: [
        ['sneasel', 'teddiursa', 'shellder'],
        [{ unit: 'piloswine', role: 'big' }, 'sneasel', 'teddiursa'],
        [{ unit: 'golbat', role: 'big' }, { unit: 'ursaring', role: 'big' }, 'sneasel', 'teddiursa'],
      ] },
      { waves: [
        ['seel', 'dratini', 'smoochum'],
        [{ unit: 'golbat', role: 'big' }, 'seel', 'dratini'],
        [{ unit: 'dewgong', role: 'big' }, { unit: 'dragonair', role: 'big' }, 'seel', 'dratini'],
      ] },
      { waves: [
        ['swinub', 'sneasel', 'teddiursa'],
        [{ unit: 'dewgong', role: 'big' }, 'swinub', 'sneasel'],
        [{ unit: 'cloyster', role: 'big' }, { unit: 'jynx', role: 'big' }, { unit: 'dewgong', role: 'big' }, 'sneasel'],
      ] },
    ] },
    { name: 'Delibird Drop', zones: [
      { waves: [
        ['shellder', 'zubat', 'seel'],
        [{ unit: 'golbat', role: 'big' }, { unit: 'ursaring', role: 'big' }, 'zubat', 'seel'],
      ] },
      { waves: [
        ['smoochum', 'delibird', 'swinub'],
        [{ unit: 'dewgong', role: 'big' }, 'smoochum', 'delibird'],
        [{ unit: 'cloyster', role: 'big' }, { unit: 'jynx', role: 'big' }, 'smoochum', 'delibird'],
      ] },
      { waves: [
        ['teddiursa', 'shellder', 'zubat'],
        [{ unit: 'cloyster', role: 'big' }, 'teddiursa', 'shellder'],
        [{ unit: 'piloswine', role: 'mini' }, { unit: 'ursaring', role: 'big' }, { unit: 'piloswine', role: 'big' }, 'teddiursa'],
      ] },
      { waves: [
        ['dratini', 'smoochum', 'delibird'],
        [{ unit: 'ursaring', role: 'big' }, 'dratini', 'smoochum'],
        [{ unit: 'kingdra', role: 'mini' }, { unit: 'dragonair', role: 'big' }, { unit: 'golbat', role: 'big' }, 'dratini'],
      ] },
    ] },
    { name: 'Blizzard Gap', zones: [
      { waves: [
        ['swinub', 'sneasel', 'teddiursa'],
        [{ unit: 'cloyster', role: 'big' }, { unit: 'jynx', role: 'big' }, 'sneasel', 'teddiursa'],
      ] },
      { waves: [
        ['zubat', 'seel', 'dratini'],
        [{ unit: 'ursaring', role: 'big' }, 'zubat', 'seel'],
        [{ unit: 'dragonair', role: 'big' }, { unit: 'golbat', role: 'big' }, 'zubat', 'seel'],
      ] },
      { waves: [
        ['delibird', 'swinub', 'sneasel'],
        [{ unit: 'dragonair', role: 'big' }, 'delibird', 'swinub'],
        [{ unit: 'kingdra', role: 'mini' }, { unit: 'jynx', role: 'big' }, { unit: 'dewgong', role: 'big' }, 'delibird'],
      ] },
      { waves: [
        ['shellder', 'zubat', 'seel'],
        [{ unit: 'jynx', role: 'big' }, 'shellder', 'zubat'],
        [{ unit: 'dewgong', role: 'mini' }, { unit: 'piloswine', role: 'big' }, { unit: 'cloyster', role: 'big' }, 'shellder'],
      ] },
    ] },
    { name: 'Crystal Throat', zones: [
      { waves: [
        ['dratini', 'smoochum', 'delibird'],
        [{ unit: 'dragonair', role: 'big' }, { unit: 'golbat', role: 'big' }, 'smoochum', 'delibird'],
      ] },
      { waves: [
        ['sneasel', 'teddiursa', 'shellder'],
        [{ unit: 'jynx', role: 'big' }, 'sneasel', 'teddiursa'],
        [{ unit: 'piloswine', role: 'big' }, { unit: 'cloyster', role: 'big' }, 'sneasel', 'teddiursa'],
      ] },
      { waves: [
        ['seel', 'dratini', 'smoochum'],
        [{ unit: 'piloswine', role: 'big' }, 'seel', 'dratini'],
        [{ unit: 'dewgong', role: 'mini' }, { unit: 'golbat', role: 'big' }, { unit: 'ursaring', role: 'big' }, 'seel'],
      ] },
      { waves: [
        ['swinub', 'sneasel', 'teddiursa'],
        [{ unit: 'golbat', role: 'big' }, 'swinub', 'sneasel'],
        [{ unit: 'suicune', boss: true }, 'zubat', 'seel'],
      ] },
    ] },
  ],
};
