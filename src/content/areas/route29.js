// A big zone: its levels are played in order, and each level is four places to travel through.
// Each place sends its enemies in waves (see WAVES in battle.js): a wave is a list of Pokemon,
// 'pidgey' for a small one, { unit: 'pidgeotto', role: 'big' }, { unit: 'tauros', role: 'mini' }
// or { unit: 'pidgeot', boss: true }. Names are files in units/ or machine Pokemon in enemies.js.
export default {
  order: 9,
  name: 'Route 29',
  region: 'Johto',
  info: 'The first road of Johto, leading out of New Bark Town.',
  map: [45, 28], // spot on the Johto map
  look: 'village', // scenery, from themes.js
  levels: [
    { name: 'New Bark Gate', zones: [
      { waves: [
        ['sentret', 'hoothoot'],
        ['ledyba', 'spinarak', 'hoppip'],
      ] },
      { waves: [
        ['hoppip', 'sunkern'],
        ['mareep', 'rattata', 'ledyba'],
      ] },
      { waves: [
        ['ledyba', 'spinarak'],
        ['pidgey', 'wooper', 'mareep'],
      ] },
      { waves: [
        ['mareep', 'rattata'],
        ['snubbull', 'marill', 'pidgey'],
      ] },
    ] },
    { name: 'Cherrygrove Walk', zones: [
      { waves: [
        ['marill', 'pidgey'],
        [{ unit: 'furret', role: 'big' }, 'sentret', 'hoothoot'],
      ] },
      { waves: [
        ['hoothoot', 'snubbull'],
        [{ unit: 'noctowl', role: 'big' }, 'hoppip', 'sunkern'],
      ] },
      { waves: [
        ['sunkern', 'sentret'],
        [{ unit: 'ledian', role: 'big' }, 'ledyba', 'spinarak'],
      ] },
      { waves: [
        ['spinarak', 'hoppip'],
        [{ unit: 'ariados', role: 'big' }, { unit: 'skiploom', role: 'big' }, 'rattata'],
      ] },
    ] },
    { name: 'Apricorn Trees', zones: [
      { waves: [
        ['mareep', 'rattata'],
        [{ unit: 'ledian', role: 'big' }, 'marill', 'pidgey'],
      ] },
      { waves: [
        ['pidgey', 'wooper'],
        ['sentret', 'hoothoot'],
        [{ unit: 'sunflora', role: 'big' }, 'spinarak', 'hoppip'],
      ] },
      { waves: [
        ['snubbull', 'marill'],
        ['hoppip', 'sunkern'],
        [{ unit: 'flaaffy', role: 'big' }, 'rattata', 'ledyba'],
      ] },
      { waves: [
        ['sentret', 'hoothoot'],
        ['ledyba', 'spinarak'],
        [{ unit: 'skiploom', role: 'big' }, { unit: 'granbull', role: 'big' }, 'mareep'],
      ] },
    ] },
    { name: 'Furret Nest', zones: [
      { waves: [
        ['spinarak', 'hoppip', 'sunkern'],
        [{ unit: 'sunflora', role: 'big' }, 'mareep', 'rattata', 'ledyba'],
      ] },
      { waves: [
        ['rattata', 'ledyba', 'spinarak'],
        [{ unit: 'flaaffy', role: 'big' }, 'pidgey', 'wooper'],
        [{ unit: 'skiploom', role: 'big' }, 'sentret', 'hoothoot', 'snubbull'],
      ] },
      { waves: [
        ['wooper', 'mareep', 'rattata'],
        [{ unit: 'skiploom', role: 'big' }, 'snubbull', 'marill'],
        [{ unit: 'azumarill', role: 'big' }, 'hoppip', 'sunkern', 'sentret'],
      ] },
      { waves: [
        ['marill', 'pidgey', 'wooper'],
        [{ unit: 'azumarill', role: 'big' }, 'sentret', 'hoothoot'],
        [{ unit: 'stantler', role: 'mini' }, { unit: 'furret', role: 'big' }, { unit: 'furret', role: 'big' }, 'spinarak'],
      ] },
    ] },
    { name: 'Dark Cave Fork', zones: [
      { waves: [
        ['sentret', 'hoothoot', 'snubbull'],
        [{ unit: 'skiploom', role: 'big' }, { unit: 'granbull', role: 'big' }, 'hoppip', 'sunkern'],
      ] },
      { waves: [
        ['hoppip', 'sunkern', 'sentret'],
        [{ unit: 'azumarill', role: 'big' }, 'rattata', 'ledyba'],
        [{ unit: 'furret', role: 'big' }, { unit: 'furret', role: 'big' }, 'pidgey', 'wooper'],
      ] },
      { waves: [
        ['ledyba', 'spinarak', 'hoppip'],
        [{ unit: 'furret', role: 'big' }, 'wooper', 'mareep'],
        [{ unit: 'granbull', role: 'big' }, { unit: 'noctowl', role: 'big' }, 'snubbull', 'marill'],
      ] },
      { waves: [
        ['mareep', 'rattata', 'ledyba'],
        [{ unit: 'granbull', role: 'big' }, 'marill', 'pidgey'],
        [{ unit: 'noctowl', role: 'big' }, { unit: 'ledian', role: 'big' }, { unit: 'flaaffy', role: 'big' }, 'hoothoot'],
      ] },
    ] },
    { name: 'Violet Road', zones: [
      { waves: [
        ['marill', 'pidgey', 'wooper'],
        [{ unit: 'furret', role: 'big' }, { unit: 'furret', role: 'big' }, 'hoothoot', 'snubbull'],
      ] },
      { waves: [
        ['hoothoot', 'snubbull', 'marill'],
        [{ unit: 'granbull', role: 'big' }, 'hoppip', 'sunkern'],
        [{ unit: 'noctowl', role: 'big' }, { unit: 'ledian', role: 'big' }, 'rattata', 'ledyba'],
      ] },
      { waves: [
        ['sunkern', 'sentret', 'hoothoot'],
        [{ unit: 'noctowl', role: 'big' }, 'ledyba', 'spinarak'],
        [{ unit: 'dunsparce', role: 'mini' }, { unit: 'furret', role: 'big' }, { unit: 'ariados', role: 'big' }, 'wooper'],
      ] },
      { waves: [
        ['spinarak', 'hoppip', 'sunkern'],
        [{ unit: 'furret', role: 'big' }, 'mareep', 'rattata'],
        [{ unit: 'girafarig', role: 'mini' }, { unit: 'noctowl', role: 'big' }, { unit: 'sunflora', role: 'big' }, 'marill'],
      ] },
    ] },
    { name: 'Evening Fields', zones: [
      { waves: [
        ['mareep', 'rattata', 'ledyba'],
        [{ unit: 'noctowl', role: 'big' }, { unit: 'ledian', role: 'big' }, 'pidgey', 'wooper'],
      ] },
      { waves: [
        ['pidgey', 'wooper', 'mareep'],
        [{ unit: 'furret', role: 'big' }, 'hoothoot', 'snubbull'],
        [{ unit: 'noctowl', role: 'big' }, { unit: 'sunflora', role: 'big' }, 'hoppip', 'sunkern'],
      ] },
      { waves: [
        ['snubbull', 'marill', 'pidgey'],
        [{ unit: 'noctowl', role: 'big' }, 'sunkern', 'sentret'],
        [{ unit: 'girafarig', role: 'mini' }, { unit: 'ledian', role: 'big' }, { unit: 'flaaffy', role: 'big' }, 'ledyba'],
      ] },
      { waves: [
        ['sentret', 'hoothoot', 'snubbull'],
        [{ unit: 'ledian', role: 'big' }, 'spinarak', 'hoppip'],
        [{ unit: 'tauros', role: 'mini' }, { unit: 'ariados', role: 'big' }, { unit: 'skiploom', role: 'big' }, 'mareep'],
      ] },
    ] },
    { name: 'Sprout Tower Path', zones: [
      { waves: [
        ['spinarak', 'hoppip', 'sunkern'],
        [{ unit: 'noctowl', role: 'big' }, { unit: 'sunflora', role: 'big' }, 'rattata', 'ledyba'],
      ] },
      { waves: [
        ['rattata', 'ledyba', 'spinarak'],
        [{ unit: 'ledian', role: 'big' }, 'pidgey', 'wooper'],
        [{ unit: 'ariados', role: 'big' }, { unit: 'skiploom', role: 'big' }, 'hoothoot', 'snubbull'],
      ] },
      { waves: [
        ['wooper', 'mareep', 'rattata'],
        [{ unit: 'ariados', role: 'big' }, 'snubbull', 'marill'],
        [{ unit: 'tauros', role: 'mini' }, { unit: 'sunflora', role: 'big' }, { unit: 'azumarill', role: 'big' }, 'sunkern'],
      ] },
      { waves: [
        ['marill', 'pidgey', 'wooper'],
        [{ unit: 'sunflora', role: 'big' }, 'sentret', 'hoothoot'],
        [{ unit: 'noctowl', boss: true }, 'hoothoot', 'snubbull'],
      ] },
    ] },
  ],
};
