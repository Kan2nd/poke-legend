// A big zone: its levels are played in order, and each level is four zones to travel through.
// An enemy is a name from enemies.js; { unit, role: 'mini' } makes a mini boss, { unit, boss: true } the boss.
export default {
  order: 3,
  name: 'Mt. Moon',
  region: 'Kanto',
  info: 'A cold cave where moon stones glitter.',
  map: [28.5, 7], // spot on the Kanto map
  look: 'cave', // scenery, from themes.js
  levels: [
    { name: 'Cave Mouth', zones: [
      ['baltoy', 'golett'],
      ['bronzor', 'baltoy'],
      ['beldum', 'bronzor', 'baltoy'],
      ['claydol', 'beldum', 'bronzor'],
    ] },
    { name: 'Zubat Tunnel', zones: [
      ['bronzor', 'baltoy'],
      ['beldum', 'bronzor'],
      ['metang', 'beldum', 'bronzor'],
      ['metang', 'golett', 'beldum'],
    ] },
    { name: 'Fossil Shelf', zones: [
      ['beldum', 'bronzor'],
      ['bronzong', 'beldum'],
      ['bronzong', 'golett', 'beldum'],
      ['bronzong', 'baltoy', 'golett'],
    ] },
    { name: 'Golbat Roost', zones: [
      ['claydol', 'beldum', 'bronzor'],
      ['claydol', 'golett', 'beldum'],
      ['claydol', 'baltoy', 'golett', 'beldum'],
      [{ unit: 'golurk', role: 'mini' }, 'claydol', 'metang', 'baltoy'],
    ] },
    { name: 'Dripping Depths', zones: [
      ['metang', 'golett', 'beldum'],
      ['metang', 'baltoy', 'golett'],
      ['metang', 'bronzong', 'baltoy', 'golett'],
      ['metang', 'bronzong', 'bronzor', 'baltoy'],
    ] },
    { name: 'Clefairy Dance', zones: [
      ['bronzong', 'baltoy', 'golett'],
      ['bronzong', 'claydol', 'baltoy'],
      [{ unit: 'golurk', role: 'mini' }, 'bronzong', 'claydol', 'bronzor'],
      ['bronzong', 'claydol', 'beldum', 'bronzor'],
    ] },
    { name: 'Crystal Path', zones: [
      ['claydol', 'metang', 'baltoy', 'golett'],
      ['claydol', 'metang', 'bronzor', 'baltoy'],
      [{ unit: 'golurk', role: 'mini' }, 'claydol', 'metang', 'beldum', 'bronzor'],
      ['claydol', 'metang', 'bronzong', 'beldum', 'bronzor'],
    ] },
    { name: 'Rock Den', zones: [
      ['metang', 'bronzong', 'bronzor', 'baltoy'],
      ['metang', 'bronzong', 'beldum', 'bronzor'],
      [{ unit: 'golurk', role: 'mini' }, 'metang', 'bronzong', 'claydol', 'beldum'],
      [{ unit: 'regirock', boss: true }, 'metang', 'bronzong', 'claydol', 'golett'],
    ] },
  ],
};
