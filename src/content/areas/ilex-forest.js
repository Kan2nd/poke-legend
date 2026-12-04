// A big zone: its levels are played in order, and each level is four places to travel through.
// Each place sends its enemies in waves (see WAVES in battle.js): a wave is a list of Pokemon,
// 'pidgey' for a small one, { unit: 'pidgeotto', role: 'big' }, { unit: 'tauros', role: 'mini' }
// or { unit: 'pidgeot', boss: true }. Names are files in units/ or machine Pokemon in enemies.js.
export default {
  order: 11,
  name: 'Ilex Forest',
  region: 'Johto',
  info: 'A deep, quiet wood guarded by an old shrine.',
  map: [27, 31], // spot on the Johto map
  look: 'forest', // scenery, from themes.js
  levels: [
    { name: 'Charcoal Path', zones: [
      { waves: [
        ['spinarak', 'ledyba'],
        ['oddish', 'paras', 'ledyba'],
      ] },
      { waves: [
        ['pineco', 'hoppip'],
        ['sunkern', 'aipom', 'hoppip'],
      ] },
      { waves: [
        ['oddish', 'paras'],
        ['caterpie', 'weedle', 'paras'],
      ] },
      { waves: [
        ['sunkern', 'aipom'],
        ['spinarak', 'ledyba', 'aipom'],
      ] },
    ] },
    { name: 'Farfetch\'d Clearing', zones: [
      { waves: [
        ['weedle', 'caterpie'],
        [{ unit: 'ariados', role: 'big' }, 'pineco', 'hoppip'],
      ] },
      { waves: [
        ['ledyba', 'spinarak'],
        [{ unit: 'ledian', role: 'big' }, 'oddish', 'paras'],
      ] },
      { waves: [
        ['hoppip', 'pineco'],
        [{ unit: 'gloom', role: 'big' }, 'sunkern', 'aipom'],
      ] },
      { waves: [
        ['paras', 'oddish'],
        [{ unit: 'parasect', role: 'big' }, { unit: 'forretress', role: 'big' }, 'weedle'],
      ] },
    ] },
    { name: 'Headbutt Grove', zones: [
      { waves: [
        ['sunkern', 'aipom'],
        [{ unit: 'gloom', role: 'big' }, 'ledyba', 'spinarak'],
      ] },
      { waves: [
        ['caterpie', 'weedle'],
        ['pineco', 'hoppip'],
        [{ unit: 'skiploom', role: 'big' }, 'aipom', 'sunkern'],
      ] },
      { waves: [
        ['spinarak', 'ledyba'],
        ['oddish', 'paras'],
        [{ unit: 'bellossom', role: 'big' }, 'weedle', 'caterpie'],
      ] },
      { waves: [
        ['pineco', 'hoppip'],
        ['sunkern', 'aipom'],
        [{ unit: 'forretress', role: 'big' }, { unit: 'jumpluff', role: 'big' }, 'spinarak'],
      ] },
    ] },
    { name: 'Spider Web Walk', zones: [
      { waves: [
        ['paras', 'oddish', 'spinarak'],
        [{ unit: 'skiploom', role: 'big' }, 'caterpie', 'weedle', 'paras'],
      ] },
      { waves: [
        ['aipom', 'sunkern', 'pineco'],
        [{ unit: 'bellossom', role: 'big' }, 'spinarak', 'ledyba'],
        [{ unit: 'forretress', role: 'big' }, 'oddish', 'paras', 'ledyba'],
      ] },
      { waves: [
        ['weedle', 'caterpie', 'oddish'],
        [{ unit: 'forretress', role: 'big' }, 'pineco', 'hoppip'],
        [{ unit: 'butterfree', role: 'big' }, 'sunkern', 'aipom', 'hoppip'],
      ] },
      { waves: [
        ['ledyba', 'spinarak', 'sunkern'],
        [{ unit: 'butterfree', role: 'big' }, 'oddish', 'paras'],
        [{ unit: 'heracross', role: 'mini' }, { unit: 'sunflora', role: 'big' }, { unit: 'ledian', role: 'big' }, 'weedle'],
      ] },
    ] },
    { name: 'Mushroom Hollow', zones: [
      { waves: [
        ['pineco', 'hoppip', 'weedle'],
        [{ unit: 'forretress', role: 'big' }, { unit: 'jumpluff', role: 'big' }, 'sunkern', 'aipom'],
      ] },
      { waves: [
        ['oddish', 'paras', 'ledyba'],
        [{ unit: 'butterfree', role: 'big' }, 'weedle', 'caterpie'],
        [{ unit: 'sunflora', role: 'big' }, { unit: 'ledian', role: 'big' }, 'pineco', 'hoppip'],
      ] },
      { waves: [
        ['sunkern', 'aipom', 'hoppip'],
        [{ unit: 'sunflora', role: 'big' }, 'ledyba', 'spinarak'],
        [{ unit: 'jumpluff', role: 'big' }, { unit: 'gloom', role: 'big' }, 'oddish', 'paras'],
      ] },
      { waves: [
        ['caterpie', 'weedle', 'paras'],
        [{ unit: 'jumpluff', role: 'big' }, 'hoppip', 'pineco'],
        [{ unit: 'ariados', role: 'big' }, { unit: 'parasect', role: 'big' }, { unit: 'forretress', role: 'big' }, 'aipom'],
      ] },
    ] },
    { name: 'Shrine Steps', zones: [
      { waves: [
        ['ledyba', 'spinarak', 'sunkern'],
        [{ unit: 'sunflora', role: 'big' }, { unit: 'ledian', role: 'big' }, 'paras', 'oddish'],
      ] },
      { waves: [
        ['hoppip', 'pineco', 'caterpie'],
        [{ unit: 'jumpluff', role: 'big' }, 'sunkern', 'aipom'],
        [{ unit: 'ariados', role: 'big' }, { unit: 'parasect', role: 'big' }, 'ledyba', 'spinarak'],
      ] },
      { waves: [
        ['paras', 'oddish', 'spinarak'],
        [{ unit: 'ariados', role: 'big' }, 'caterpie', 'weedle'],
        [{ unit: 'scizor', role: 'mini' }, { unit: 'ledian', role: 'big' }, { unit: 'skiploom', role: 'big' }, 'hoppip'],
      ] },
      { waves: [
        ['aipom', 'sunkern', 'pineco'],
        [{ unit: 'ledian', role: 'big' }, 'spinarak', 'ledyba'],
        [{ unit: 'scyther', role: 'mini' }, { unit: 'gloom', role: 'big' }, { unit: 'bellossom', role: 'big' }, 'paras'],
      ] },
    ] },
    { name: 'Tangled Wood', zones: [
      { waves: [
        ['caterpie', 'weedle', 'paras'],
        [{ unit: 'ariados', role: 'big' }, { unit: 'parasect', role: 'big' }, 'pineco', 'hoppip'],
      ] },
      { waves: [
        ['spinarak', 'ledyba', 'aipom'],
        [{ unit: 'ledian', role: 'big' }, 'paras', 'oddish'],
        [{ unit: 'gloom', role: 'big' }, { unit: 'bellossom', role: 'big' }, 'caterpie', 'weedle'],
      ] },
      { waves: [
        ['pineco', 'hoppip', 'weedle'],
        [{ unit: 'gloom', role: 'big' }, 'aipom', 'sunkern'],
        [{ unit: 'scyther', role: 'mini' }, { unit: 'parasect', role: 'big' }, { unit: 'forretress', role: 'big' }, 'spinarak'],
      ] },
      { waves: [
        ['oddish', 'paras', 'ledyba'],
        [{ unit: 'parasect', role: 'big' }, 'weedle', 'caterpie'],
        [{ unit: 'meganium', role: 'mini' }, { unit: 'skiploom', role: 'big' }, { unit: 'butterfree', role: 'big' }, 'pineco'],
      ] },
    ] },
    { name: 'Heart of Ilex', zones: [
      { waves: [
        ['aipom', 'sunkern', 'pineco'],
        [{ unit: 'gloom', role: 'big' }, { unit: 'bellossom', role: 'big' }, 'ledyba', 'spinarak'],
      ] },
      { waves: [
        ['weedle', 'caterpie', 'oddish'],
        [{ unit: 'parasect', role: 'big' }, 'pineco', 'hoppip'],
        [{ unit: 'skiploom', role: 'big' }, { unit: 'butterfree', role: 'big' }, 'aipom', 'sunkern'],
      ] },
      { waves: [
        ['ledyba', 'spinarak', 'sunkern'],
        [{ unit: 'skiploom', role: 'big' }, 'oddish', 'paras'],
        [{ unit: 'meganium', role: 'mini' }, { unit: 'bellossom', role: 'big' }, { unit: 'sunflora', role: 'big' }, 'weedle'],
      ] },
      { waves: [
        ['hoppip', 'pineco', 'caterpie'],
        [{ unit: 'bellossom', role: 'big' }, 'sunkern', 'aipom'],
        [{ unit: 'heracross', boss: true }, 'paras', 'oddish'],
      ] },
    ] },
  ],
};
