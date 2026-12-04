// A big zone: its levels are played in order, and each level is four places to travel through.
// Each place sends its enemies in waves (see WAVES in battle.js): a wave is a list of Pokemon,
// 'pidgey' for a small one, { unit: 'pidgeotto', role: 'big' }, { unit: 'tauros', role: 'mini' }
// or { unit: 'pidgeot', boss: true }. Names are files in units/ or machine Pokemon in enemies.js.
export default {
  order: 4,
  name: 'Cerulean Cape',
  region: 'Kanto',
  info: 'Sea winds and splashing water north of Cerulean.',
  map: [50, 6], // spot on the Kanto map
  look: 'cape', // scenery, from themes.js
  levels: [
    { name: 'Nugget Bridge', zones: [
      { waves: [
        ['magikarp', 'horsea'],
        ['poliwag', 'slowpoke', 'goldeen'],
      ] },
      { waves: [
        ['goldeen', 'staryu'],
        ['shellder', 'squirtle', 'poliwag'],
      ] },
      { waves: [
        ['poliwag', 'slowpoke'],
        ['tentacool', 'psyduck', 'shellder'],
      ] },
      { waves: [
        ['shellder', 'squirtle'],
        ['seel', 'krabby', 'tentacool'],
      ] },
    ] },
    { name: 'Tide Pools', zones: [
      { waves: [
        ['krabby', 'tentacool'],
        [{ unit: 'poliwhirl', role: 'big' }, 'magikarp', 'horsea'],
      ] },
      { waves: [
        ['horsea', 'seel'],
        [{ unit: 'seadra', role: 'big' }, 'goldeen', 'staryu'],
      ] },
      { waves: [
        ['staryu', 'magikarp'],
        [{ unit: 'tentacruel', role: 'big' }, 'poliwag', 'slowpoke'],
      ] },
      { waves: [
        ['slowpoke', 'goldeen'],
        [{ unit: 'slowbro', role: 'big' }, { unit: 'wartortle', role: 'big' }, 'squirtle'],
      ] },
    ] },
    { name: 'Sandy Cove', zones: [
      { waves: [
        ['shellder', 'squirtle'],
        [{ unit: 'tentacruel', role: 'big' }, 'krabby', 'tentacool'],
      ] },
      { waves: [
        ['tentacool', 'psyduck'],
        ['magikarp', 'horsea'],
        [{ unit: 'dewgong', role: 'big' }, 'slowpoke', 'goldeen'],
      ] },
      { waves: [
        ['seel', 'krabby'],
        ['goldeen', 'staryu'],
        [{ unit: 'cloyster', role: 'big' }, 'squirtle', 'poliwag'],
      ] },
      { waves: [
        ['magikarp', 'horsea'],
        ['poliwag', 'slowpoke'],
        [{ unit: 'wartortle', role: 'big' }, { unit: 'kingler', role: 'big' }, 'shellder'],
      ] },
    ] },
    { name: 'Krabby Beach', zones: [
      { waves: [
        ['slowpoke', 'goldeen', 'staryu'],
        [{ unit: 'dewgong', role: 'big' }, 'shellder', 'squirtle', 'poliwag'],
      ] },
      { waves: [
        ['squirtle', 'poliwag', 'slowpoke'],
        [{ unit: 'cloyster', role: 'big' }, 'tentacool', 'psyduck'],
        [{ unit: 'wartortle', role: 'big' }, 'magikarp', 'horsea', 'seel'],
      ] },
      { waves: [
        ['psyduck', 'shellder', 'squirtle'],
        [{ unit: 'wartortle', role: 'big' }, 'seel', 'krabby'],
        [{ unit: 'golduck', role: 'big' }, 'goldeen', 'staryu', 'magikarp'],
      ] },
      { waves: [
        ['krabby', 'tentacool', 'psyduck'],
        [{ unit: 'golduck', role: 'big' }, 'magikarp', 'horsea'],
        [{ unit: 'lapras', role: 'mini' }, { unit: 'seaking', role: 'big' }, { unit: 'seadra', role: 'big' }, 'slowpoke'],
      ] },
    ] },
    { name: 'Windy Point', zones: [
      { waves: [
        ['magikarp', 'horsea', 'seel'],
        [{ unit: 'wartortle', role: 'big' }, { unit: 'kingler', role: 'big' }, 'goldeen', 'staryu'],
      ] },
      { waves: [
        ['goldeen', 'staryu', 'magikarp'],
        [{ unit: 'golduck', role: 'big' }, 'squirtle', 'poliwag'],
        [{ unit: 'seaking', role: 'big' }, { unit: 'seadra', role: 'big' }, 'tentacool', 'psyduck'],
      ] },
      { waves: [
        ['poliwag', 'slowpoke', 'goldeen'],
        [{ unit: 'seaking', role: 'big' }, 'psyduck', 'shellder'],
        [{ unit: 'kingler', role: 'big' }, { unit: 'tentacruel', role: 'big' }, 'seel', 'krabby'],
      ] },
      { waves: [
        ['shellder', 'squirtle', 'poliwag'],
        [{ unit: 'kingler', role: 'big' }, 'krabby', 'tentacool'],
        [{ unit: 'poliwhirl', role: 'big' }, { unit: 'slowbro', role: 'big' }, { unit: 'wartortle', role: 'big' }, 'horsea'],
      ] },
    ] },
    { name: 'Sea Cottage Path', zones: [
      { waves: [
        ['krabby', 'tentacool', 'psyduck'],
        [{ unit: 'seaking', role: 'big' }, { unit: 'seadra', role: 'big' }, 'horsea', 'seel'],
      ] },
      { waves: [
        ['horsea', 'seel', 'krabby'],
        [{ unit: 'kingler', role: 'big' }, 'goldeen', 'staryu'],
        [{ unit: 'poliwhirl', role: 'big' }, { unit: 'slowbro', role: 'big' }, 'squirtle', 'poliwag'],
      ] },
      { waves: [
        ['staryu', 'magikarp', 'horsea'],
        [{ unit: 'poliwhirl', role: 'big' }, 'poliwag', 'slowpoke'],
        [{ unit: 'blastoise', role: 'mini' }, { unit: 'seadra', role: 'big' }, { unit: 'dewgong', role: 'big' }, 'psyduck'],
      ] },
      { waves: [
        ['slowpoke', 'goldeen', 'staryu'],
        [{ unit: 'seadra', role: 'big' }, 'shellder', 'squirtle'],
        [{ unit: 'starmie', role: 'mini' }, { unit: 'tentacruel', role: 'big' }, { unit: 'cloyster', role: 'big' }, 'krabby'],
      ] },
    ] },
    { name: 'Storm Shallows', zones: [
      { waves: [
        ['shellder', 'squirtle', 'poliwag'],
        [{ unit: 'poliwhirl', role: 'big' }, { unit: 'slowbro', role: 'big' }, 'tentacool', 'psyduck'],
      ] },
      { waves: [
        ['tentacool', 'psyduck', 'shellder'],
        [{ unit: 'seadra', role: 'big' }, 'horsea', 'seel'],
        [{ unit: 'tentacruel', role: 'big' }, { unit: 'cloyster', role: 'big' }, 'goldeen', 'staryu'],
      ] },
      { waves: [
        ['seel', 'krabby', 'tentacool'],
        [{ unit: 'tentacruel', role: 'big' }, 'staryu', 'magikarp'],
        [{ unit: 'starmie', role: 'mini' }, { unit: 'slowbro', role: 'big' }, { unit: 'wartortle', role: 'big' }, 'poliwag'],
      ] },
      { waves: [
        ['magikarp', 'horsea', 'seel'],
        [{ unit: 'slowbro', role: 'big' }, 'slowpoke', 'goldeen'],
        [{ unit: 'poliwrath', role: 'mini' }, { unit: 'dewgong', role: 'big' }, { unit: 'golduck', role: 'big' }, 'shellder'],
      ] },
    ] },
    { name: 'The Deep', zones: [
      { waves: [
        ['slowpoke', 'goldeen', 'staryu'],
        [{ unit: 'tentacruel', role: 'big' }, { unit: 'cloyster', role: 'big' }, 'squirtle', 'poliwag'],
      ] },
      { waves: [
        ['squirtle', 'poliwag', 'slowpoke'],
        [{ unit: 'slowbro', role: 'big' }, 'tentacool', 'psyduck'],
        [{ unit: 'dewgong', role: 'big' }, { unit: 'golduck', role: 'big' }, 'horsea', 'seel'],
      ] },
      { waves: [
        ['psyduck', 'shellder', 'squirtle'],
        [{ unit: 'dewgong', role: 'big' }, 'seel', 'krabby'],
        [{ unit: 'poliwrath', role: 'mini' }, { unit: 'cloyster', role: 'big' }, { unit: 'seaking', role: 'big' }, 'staryu'],
      ] },
      { waves: [
        ['krabby', 'tentacool', 'psyduck'],
        [{ unit: 'cloyster', role: 'big' }, 'magikarp', 'horsea'],
        [{ unit: 'gyarados', boss: true }, 'horsea', 'seel'],
      ] },
    ] },
  ],
};
