// The enemies: machine Pokemon. A zone in an area file lists them by the names here.
//
//   role   small: basic attack only        big: basic attack and one warned skill
//          mini:  mini boss, two skills    boss: the end of a big zone, three skills
//   moves  how it gets about: walk, hover (floats over water and ledges) or fly
//   basic  its plain attack; skills are warned first with a red shape on the floor
//
// An area file can make any enemy a mini boss or boss: { unit: 'klang', role: 'mini' }.
// Strength grows with the level (see TIER in battle.js), so the numbers here are a base.

// What each role adds on top of the enemy's own numbers.
export const ROLES = {
  small: { hp: 1, power: 1, scale: 1.15, radius: 0.5, skills: 0 },
  big: { hp: 1.9, power: 1.1, scale: 1.4, radius: 0.65, skills: 1 },
  mini: { hp: 5, power: 1.2, scale: 1.65, radius: 0.85, skills: 2 },
  boss: { hp: 12, power: 1.3, scale: 1.95, radius: 1.05, skills: 3 },
};

const robot = (dex, name, types, moves, basic, skills, more = {}) => ({
  dex, name, types, moves, basic, skills, hp: 190, speed: 2.6, power: 0.95, color: '#b8c4d8', robot: true, ...more,
});

export const ENEMIES = {
  // ---- small ---------------------------------------------------------------
  klink: robot('0599', 'Klink', ['steel'], 'hover', 'gearShot', ['gearGrind', 'magnetBomb', 'flashCannon'], { color: '#c9ccd6' }),
  magnemite: robot('0081', 'Magnemite', ['electric', 'steel'], 'hover', 'zapBall', ['chargeBeam', 'shockPulse', 'magnetBomb'], { color: '#ffd84a' }),
  voltorb: robot('0100', 'Voltorb', ['electric'], 'walk', 'rollout', ['explosion', 'shockPulse', 'chargeBeam'], { speed: 3.3, color: '#ff6a5a' }),
  beldum: robot('0374', 'Beldum', ['steel', 'psychic'], 'hover', 'ironRam', ['psyCone', 'quake', 'magnetBomb'], { color: '#6f9fe0' }),
  bronzor: robot('0436', 'Bronzor', ['steel', 'psychic'], 'hover', 'psyOrb', ['psyCone', 'gearGrind', 'magnetBomb'], { color: '#4f8a9a' }),
  baltoy: robot('0343', 'Baltoy', ['ground', 'psychic'], 'hover', 'mudBall', ['quake', 'rockFall', 'psyCone'], { color: '#c99a5a' }),
  porygon: robot('0137', 'Porygon', ['normal'], 'hover', 'laserShot', ['triLaser', 'glitchStorm', 'chargeBeam'], { color: '#ff8fa8' }),
  meltan: robot('0808', 'Meltan', ['steel'], 'walk', 'gearShot', ['gearGrind', 'quake', 'magnetBomb'], { speed: 2.9, color: '#c9ccd6' }),
  golett: robot('0622', 'Golett', ['ground', 'ghost'], 'walk', 'ironRam', ['quake', 'rockFall', 'shadowZone'], { speed: 2.3, color: '#6fa8a0' }),

  // ---- big -----------------------------------------------------------------
  klang: robot('0600', 'Klang', ['steel'], 'hover', 'gearShot', ['gearGrind', 'magnetBomb', 'flashCannon'], { color: '#c9ccd6' }),
  magneton: robot('0082', 'Magneton', ['electric', 'steel'], 'hover', 'zapBall', ['chargeBeam', 'magnetBomb', 'shockPulse'], { color: '#ffd84a' }),
  electrode: robot('0101', 'Electrode', ['electric'], 'walk', 'rollout', ['explosion', 'shockPulse', 'chargeBeam'], { speed: 3.4, color: '#ff6a5a' }),
  metang: robot('0375', 'Metang', ['steel', 'psychic'], 'hover', 'ironRam', ['psyCone', 'quake', 'magnetBomb'], { color: '#6f9fe0' }),
  bronzong: robot('0437', 'Bronzong', ['steel', 'psychic'], 'hover', 'psyOrb', ['psyCone', 'gearGrind', 'quake'], { color: '#4f8a9a' }),
  claydol: robot('0344', 'Claydol', ['ground', 'psychic'], 'hover', 'mudBall', ['quake', 'rockFall', 'psyCone'], { color: '#5a4a3a' }),
  porygon2: robot('0233', 'Porygon2', ['normal'], 'hover', 'laserShot', ['triLaser', 'glitchStorm', 'chargeBeam'], { color: '#ff7a8a' }),
  rotom: robot('0479', 'Rotom', ['electric', 'ghost'], 'hover', 'zapBall', ['chargeBeam', 'shadowZone', 'shockPulse'], { speed: 3.2, color: '#ff9a3a' }),
  skarmory: robot('0227', 'Skarmory', ['steel', 'flying'], 'fly', 'wingCut', ['airStrike', 'flashCannon', 'magnetBomb'], { speed: 3, color: '#a8b8d0' }),

  // ---- mini bosses ---------------------------------------------------------
  klinklang: robot('0601', 'Klinklang', ['steel'], 'hover', 'gearShot', ['gearGrind', 'magnetBomb', 'flashCannon'], { color: '#c9ccd6' }),
  magnezone: robot('0462', 'Magnezone', ['electric', 'steel'], 'hover', 'zapBall', ['chargeBeam', 'magnetBomb', 'shockPulse'], { color: '#ffd84a' }),
  metagross: robot('0376', 'Metagross', ['steel', 'psychic'], 'walk', 'ironRam', ['psyCone', 'quake', 'magnetBomb'], { color: '#6f9fe0' }),
  golurk: robot('0623', 'Golurk', ['ground', 'ghost'], 'walk', 'ironRam', ['quake', 'rockFall', 'shadowZone'], { color: '#6fa8a0' }),
  porygonZ: robot('0474', 'Porygon-Z', ['normal'], 'hover', 'laserShot', ['triLaser', 'glitchStorm', 'chargeBeam'], { color: '#ff7a8a' }),
  corviknight: robot('0823', 'Corviknight', ['flying', 'steel'], 'fly', 'wingCut', ['airStrike', 'flashCannon', 'gearGrind'], { color: '#5a5f9a' }),
  duraludon: robot('0884', 'Duraludon', ['steel', 'dragon'], 'walk', 'ironRam', ['flashCannon', 'dragonPulse', 'quake'], { color: '#8a9ab0' }),
  melmetal: robot('0809', 'Melmetal', ['steel'], 'walk', 'ironRam', ['quake', 'gearGrind', 'magnetBomb'], { color: '#c9ccd6' }),
  regice: robot('0378', 'Regice', ['ice'], 'walk', 'iceShot', ['iceField', 'iceCone', 'quake'], { color: '#8fe4ff' }),

  // ---- bosses --------------------------------------------------------------
  regirock: robot('0377', 'Regirock', ['rock'], 'walk', 'rockShot', ['rockFall', 'quake', 'rockStorm'], { color: '#d08a5a' }),
  registeel: robot('0379', 'Registeel', ['steel'], 'walk', 'ironRam', ['flashCannon', 'gearGrind', 'magnetStorm'], { color: '#8a9ab0' }),
  genesect: robot('0649', 'Genesect', ['bug', 'steel'], 'hover', 'laserShot', ['technoBlast', 'magnetBomb', 'bugStorm'], { color: '#b06ae0' }),
  ironBundle: robot('0991', 'Iron Bundle', ['ice', 'water'], 'hover', 'iceShot', ['iceCone', 'iceField', 'hailStorm'], { color: '#8fd0ff' }),
  ironHands: robot('0992', 'Iron Hands', ['fighting', 'electric'], 'walk', 'ironRam', ['shockPulse', 'chargeBeam', 'thunderStorm'], { color: '#ffd84a' }),
  gholdengo: robot('1000', 'Gholdengo', ['steel', 'ghost'], 'hover', 'gearShot', ['shadowZone', 'flashCannon', 'coinStorm'], { color: '#ffcb3a' }),
  ironMoth: robot('0994', 'Iron Moth', ['fire', 'poison'], 'fly', 'emberShot', ['fireCone', 'airStrike', 'fireStorm'], { color: '#ff7a3a' }),

  // ---- the training dummy (drawn by the game, not a sprite) -------------------
  dummy: { dex: 'dummy', name: 'Training Dummy', types: ['normal'], moves: 'walk', basic: 'zapBall', skills: [], hp: 5000, speed: 0, power: 0.6, color: '#d8b070', dummy: true },
};

// Enemies of each strength that each big zone draws its waves from.
export const AREA_ROBOTS = {
  route: { small: ['klink', 'magnemite', 'voltorb', 'porygon'], big: ['klang', 'magneton', 'electrode'], mini: 'klinklang', boss: 'magnezone' },
  forest: { small: ['klink', 'beldum', 'meltan', 'porygon'], big: ['metang', 'klang', 'porygon2'], mini: 'skarmory', boss: 'genesect' },
  cave: { small: ['baltoy', 'golett', 'beldum', 'bronzor'], big: ['claydol', 'metang', 'bronzong'], mini: 'golurk', boss: 'regirock' },
  cape: { small: ['magnemite', 'voltorb', 'bronzor', 'porygon'], big: ['magneton', 'rotom', 'porygon2', 'skarmory'], mini: 'regice', boss: 'ironBundle' },
  harbor: { small: ['magnemite', 'voltorb', 'klink', 'meltan'], big: ['electrode', 'magneton', 'rotom', 'klang'], mini: 'corviknight', boss: 'ironHands' },
  tower: { small: ['golett', 'bronzor', 'baltoy', 'porygon'], big: ['claydol', 'bronzong', 'rotom', 'porygon2'], mini: 'porygonZ', boss: 'gholdengo' },
  volcano: { small: ['meltan', 'golett', 'beldum', 'klink'], big: ['metang', 'klang', 'electrode', 'skarmory'], mini: 'melmetal', boss: 'ironMoth' },
  plateau: { small: ['beldum', 'klink', 'magnemite', 'golett'], big: ['metang', 'skarmory', 'klang', 'porygon2'], mini: 'duraludon', boss: 'registeel' },
};

// What an entry in an area file means: its enemy, and whether it leads the zone.
export function enemyEntry(entry) {
  const { unit, ...rest } = typeof entry === 'string' ? { unit: entry } : entry;
  const role = rest.boss ? 'boss' : rest.role ?? ROLE_OF[unit] ?? 'small';
  return { unit, role, ...rest };
}

// The usual role of each enemy, from the lists above.
export const ROLE_OF = Object.fromEntries([
  ...['klink', 'magnemite', 'voltorb', 'beldum', 'bronzor', 'baltoy', 'porygon', 'meltan', 'golett'].map((id) => [id, 'small']),
  ...['klang', 'magneton', 'electrode', 'metang', 'bronzong', 'claydol', 'porygon2', 'rotom', 'skarmory'].map((id) => [id, 'big']),
  ...['klinklang', 'magnezone', 'metagross', 'golurk', 'porygonZ', 'corviknight', 'duraludon', 'melmetal', 'regice'].map((id) => [id, 'mini']),
  ...['regirock', 'registeel', 'genesect', 'ironBundle', 'ironHands', 'gholdengo', 'ironMoth'].map((id) => [id, 'boss']),
]);
