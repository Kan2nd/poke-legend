// A big zone: its levels are played in order, and each level is four places to travel through.
// Each place sends its enemies in waves (see WAVES in battle.js): a wave is a list of Pokemon,
// 'pidgey' for a small one, { unit: 'pidgeotto', role: 'big' }, { unit: 'tauros', role: 'mini' }
// or { unit: 'pidgeot', boss: true }. Names are files in units/ or machine Pokemon in enemies.js.
export default {
  order: 14,
  name: 'Lake of Rage',
  region: 'Johto',
  info: 'Stormy water where something large and red was seen.',
  map: [34, 5], // spot on the Johto map
  look: 'cape', // scenery, from themes.js
  levels: [
    { name: 'Mahogany Road', zones: [
      { waves: [
        ['magikarp', 'wooper'],
        ['marill', 'poliwag', 'chinchou'],
      ] },
      { waves: [
        ['chinchou', 'remoraid'],
        ['goldeen', 'psyduck', 'marill'],
      ] },
      { waves: [
        ['marill', 'poliwag'],
        ['slowpoke', 'totodile', 'goldeen'],
      ] },
      { waves: [
        ['goldeen', 'psyduck'],
        ['natu', 'qwilfish', 'slowpoke'],
      ] },
    ] },
    { name: 'Reed Banks', zones: [
      { waves: [
        ['qwilfish', 'slowpoke'],
        [{ unit: 'quagsire', role: 'big' }, 'magikarp', 'wooper'],
      ] },
      { waves: [
        ['wooper', 'natu'],
        [{ unit: 'azumarill', role: 'big' }, 'chinchou', 'remoraid'],
      ] },
      { waves: [
        ['remoraid', 'magikarp'],
        [{ unit: 'poliwhirl', role: 'big' }, 'marill', 'poliwag'],
      ] },
      { waves: [
        ['poliwag', 'chinchou'],
        [{ unit: 'lanturn', role: 'big' }, { unit: 'octillery', role: 'big' }, 'psyduck'],
      ] },
    ] },
    { name: 'Fishing Hut', zones: [
      { waves: [
        ['goldeen', 'psyduck'],
        [{ unit: 'poliwhirl', role: 'big' }, 'qwilfish', 'slowpoke'],
      ] },
      { waves: [
        ['slowpoke', 'totodile'],
        ['magikarp', 'wooper'],
        [{ unit: 'slowking', role: 'big' }, 'poliwag', 'chinchou'],
      ] },
      { waves: [
        ['natu', 'qwilfish'],
        ['chinchou', 'remoraid'],
        [{ unit: 'seaking', role: 'big' }, 'psyduck', 'marill'],
      ] },
      { waves: [
        ['magikarp', 'wooper'],
        ['marill', 'poliwag'],
        [{ unit: 'octillery', role: 'big' }, { unit: 'croconaw', role: 'big' }, 'goldeen'],
      ] },
    ] },
    { name: 'Rainy Shore', zones: [
      { waves: [
        ['poliwag', 'chinchou', 'remoraid'],
        [{ unit: 'slowking', role: 'big' }, 'goldeen', 'psyduck', 'marill'],
      ] },
      { waves: [
        ['psyduck', 'marill', 'poliwag'],
        [{ unit: 'seaking', role: 'big' }, 'slowpoke', 'totodile'],
        [{ unit: 'octillery', role: 'big' }, 'magikarp', 'wooper', 'natu'],
      ] },
      { waves: [
        ['totodile', 'goldeen', 'psyduck'],
        [{ unit: 'octillery', role: 'big' }, 'natu', 'qwilfish'],
        [{ unit: 'golduck', role: 'big' }, 'chinchou', 'remoraid', 'magikarp'],
      ] },
      { waves: [
        ['qwilfish', 'slowpoke', 'totodile'],
        [{ unit: 'golduck', role: 'big' }, 'magikarp', 'wooper'],
        [{ unit: 'suicune', role: 'mini' }, { unit: 'quagsire', role: 'big' }, { unit: 'azumarill', role: 'big' }, 'poliwag'],
      ] },
    ] },
    { name: 'Shallow Crossing', zones: [
      { waves: [
        ['magikarp', 'wooper', 'natu'],
        [{ unit: 'octillery', role: 'big' }, { unit: 'croconaw', role: 'big' }, 'chinchou', 'remoraid'],
      ] },
      { waves: [
        ['chinchou', 'remoraid', 'magikarp'],
        [{ unit: 'golduck', role: 'big' }, 'psyduck', 'marill'],
        [{ unit: 'quagsire', role: 'big' }, { unit: 'azumarill', role: 'big' }, 'slowpoke', 'totodile'],
      ] },
      { waves: [
        ['marill', 'poliwag', 'chinchou'],
        [{ unit: 'quagsire', role: 'big' }, 'totodile', 'goldeen'],
        [{ unit: 'croconaw', role: 'big' }, { unit: 'poliwhirl', role: 'big' }, 'natu', 'qwilfish'],
      ] },
      { waves: [
        ['goldeen', 'psyduck', 'marill'],
        [{ unit: 'croconaw', role: 'big' }, 'qwilfish', 'slowpoke'],
        [{ unit: 'quagsire', role: 'big' }, { unit: 'lanturn', role: 'big' }, { unit: 'octillery', role: 'big' }, 'wooper'],
      ] },
    ] },
    { name: 'Wishing Pier', zones: [
      { waves: [
        ['qwilfish', 'slowpoke', 'totodile'],
        [{ unit: 'quagsire', role: 'big' }, { unit: 'azumarill', role: 'big' }, 'wooper', 'natu'],
      ] },
      { waves: [
        ['wooper', 'natu', 'qwilfish'],
        [{ unit: 'croconaw', role: 'big' }, 'chinchou', 'remoraid'],
        [{ unit: 'quagsire', role: 'big' }, { unit: 'lanturn', role: 'big' }, 'psyduck', 'marill'],
      ] },
      { waves: [
        ['remoraid', 'magikarp', 'wooper'],
        [{ unit: 'quagsire', role: 'big' }, 'marill', 'poliwag'],
        [{ unit: 'mantine', role: 'mini' }, { unit: 'azumarill', role: 'big' }, { unit: 'slowking', role: 'big' }, 'totodile'],
      ] },
      { waves: [
        ['poliwag', 'chinchou', 'remoraid'],
        [{ unit: 'azumarill', role: 'big' }, 'goldeen', 'psyduck'],
        [{ unit: 'politoed', role: 'mini' }, { unit: 'poliwhirl', role: 'big' }, { unit: 'seaking', role: 'big' }, 'qwilfish'],
      ] },
    ] },
    { name: 'Churning Water', zones: [
      { waves: [
        ['goldeen', 'psyduck', 'marill'],
        [{ unit: 'quagsire', role: 'big' }, { unit: 'lanturn', role: 'big' }, 'slowpoke', 'totodile'],
      ] },
      { waves: [
        ['slowpoke', 'totodile', 'goldeen'],
        [{ unit: 'azumarill', role: 'big' }, 'wooper', 'natu'],
        [{ unit: 'poliwhirl', role: 'big' }, { unit: 'seaking', role: 'big' }, 'chinchou', 'remoraid'],
      ] },
      { waves: [
        ['natu', 'qwilfish', 'slowpoke'],
        [{ unit: 'poliwhirl', role: 'big' }, 'remoraid', 'magikarp'],
        [{ unit: 'politoed', role: 'mini' }, { unit: 'lanturn', role: 'big' }, { unit: 'octillery', role: 'big' }, 'marill'],
      ] },
      { waves: [
        ['magikarp', 'wooper', 'natu'],
        [{ unit: 'lanturn', role: 'big' }, 'poliwag', 'chinchou'],
        [{ unit: 'feraligatr', role: 'mini' }, { unit: 'slowking', role: 'big' }, { unit: 'golduck', role: 'big' }, 'goldeen'],
      ] },
    ] },
    { name: 'Eye of the Storm', zones: [
      { waves: [
        ['poliwag', 'chinchou', 'remoraid'],
        [{ unit: 'poliwhirl', role: 'big' }, { unit: 'seaking', role: 'big' }, 'psyduck', 'marill'],
      ] },
      { waves: [
        ['psyduck', 'marill', 'poliwag'],
        [{ unit: 'lanturn', role: 'big' }, 'slowpoke', 'totodile'],
        [{ unit: 'slowking', role: 'big' }, { unit: 'golduck', role: 'big' }, 'wooper', 'natu'],
      ] },
      { waves: [
        ['totodile', 'goldeen', 'psyduck'],
        [{ unit: 'slowking', role: 'big' }, 'natu', 'qwilfish'],
        [{ unit: 'feraligatr', role: 'mini' }, { unit: 'seaking', role: 'big' }, { unit: 'quagsire', role: 'big' }, 'remoraid'],
      ] },
      { waves: [
        ['qwilfish', 'slowpoke', 'totodile'],
        [{ unit: 'seaking', role: 'big' }, 'magikarp', 'wooper'],
        [{ unit: 'gyarados', boss: true }, 'wooper', 'natu'],
      ] },
    ] },
  ],
};
