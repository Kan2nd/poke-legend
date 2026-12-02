// A big zone: its levels are played in order, and each level is four zones to travel through.
// An enemy is a name from enemies.js; { unit, role: 'mini' } makes a mini boss, { unit, boss: true } the boss.
export default {
  order: 6,
  name: 'Lavender Tower',
  region: 'Kanto',
  info: 'A quiet graveyard where spirits linger.',
  map: [52, 16], // spot on the Kanto map
  look: 'tower', // scenery, from themes.js
  levels: [
    { name: 'Grave Walk', zones: [
      ['golett', 'bronzor'],
      ['porygon', 'golett'],
      ['baltoy', 'porygon', 'golett'],
      ['bronzong', 'baltoy', 'porygon'],
    ] },
    { name: 'Misty Rows', zones: [
      ['porygon', 'golett'],
      ['baltoy', 'porygon'],
      ['bronzong', 'baltoy', 'porygon'],
      ['claydol', 'bronzor', 'baltoy'],
    ] },
    { name: 'Candle Path', zones: [
      ['baltoy', 'porygon'],
      ['bronzong', 'baltoy'],
      ['claydol', 'bronzor', 'baltoy'],
      ['porygon2', 'golett', 'bronzor'],
    ] },
    { name: 'Haunter\'s Corner', zones: [
      ['bronzong', 'baltoy', 'porygon'],
      ['claydol', 'bronzor', 'baltoy'],
      ['porygon2', 'golett', 'bronzor', 'baltoy'],
      [{ unit: 'porygonZ', role: 'mini' }, 'rotom', 'porygon2', 'golett'],
    ] },
    { name: 'Silent Garden', zones: [
      ['claydol', 'bronzor', 'baltoy'],
      ['porygon2', 'golett', 'bronzor'],
      ['rotom', 'porygon2', 'golett', 'bronzor'],
      ['bronzong', 'rotom', 'porygon', 'golett'],
    ] },
    { name: 'Mourning Field', zones: [
      ['porygon2', 'golett', 'bronzor'],
      ['rotom', 'porygon2', 'golett'],
      [{ unit: 'porygonZ', role: 'mini' }, 'bronzong', 'rotom', 'porygon'],
      ['claydol', 'bronzong', 'baltoy', 'porygon'],
    ] },
    { name: 'Summit Stones', zones: [
      ['rotom', 'porygon2', 'golett', 'bronzor'],
      ['bronzong', 'rotom', 'porygon', 'golett'],
      [{ unit: 'porygonZ', role: 'mini' }, 'claydol', 'bronzong', 'baltoy', 'porygon'],
      ['porygon2', 'claydol', 'bronzong', 'baltoy', 'porygon'],
    ] },
    { name: 'Restless Spirit', zones: [
      ['bronzong', 'rotom', 'porygon', 'golett'],
      ['claydol', 'bronzong', 'baltoy', 'porygon'],
      [{ unit: 'porygonZ', role: 'mini' }, 'porygon2', 'claydol', 'bronzong', 'baltoy'],
      [{ unit: 'gholdengo', boss: true }, 'rotom', 'porygon2', 'claydol', 'bronzor'],
    ] },
  ],
};
