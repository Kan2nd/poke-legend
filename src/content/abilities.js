// Abilities: one per Pokemon, always on. The game reads the effects below in game.js.
// A Pokemon gets the ability named by `ability` in its unit file, else the one in
// ABILITY_OF for its line, else the default for its first type.
//
// What an effect can say:
//   pinch      { type, power }        that type's moves hit harder below a third of HP
//   contact    { status, chance }     a foe that touches it in melee may get the status
//   immune     [type]                 moves of that type do nothing ...
//   absorb     share                  ... and heal it by this share of its HP instead
//   resist     { type: share }        damage taken from these types is multiplied
//   power, speed, defense, crit       flat bonuses, as shares (0.1 = +10%)
//   critPower  multiplier for its critical hits
//   weakBoost  { below, power }       its moves with power at most `below` hit harder
//   sameType   extra power for moves of its own type
//   regen      share of max HP healed each second
//   noStatus   [status]               it never gets these
//   shortStatus share of the usual time its statuses last
//   noTick     its burn and poison do not hurt
//   sturdy     a hit from full HP leaves it at 1 HP once per zone
//   intimidate share taken off every foe's attack when the zone starts
//   heal       extra healing it gives
//   guts       extra attack while it has a status
//   swim       extra speed in water
//   floats     it hovers over water and ledges and ground moves miss it
export const ABILITIES = {
  overgrow: { name: 'Overgrow', info: 'Grass moves +50% below a third of HP', pinch: { type: 'grass', power: 0.5 } },
  blaze: { name: 'Blaze', info: 'Fire moves +50% below a third of HP', pinch: { type: 'fire', power: 0.5 } },
  torrent: { name: 'Torrent', info: 'Water moves +50% below a third of HP', pinch: { type: 'water', power: 0.5 } },
  swarm: { name: 'Swarm', info: 'Bug moves +50% below a third of HP', pinch: { type: 'bug', power: 0.5 } },
  static: { name: 'Static', info: 'Melee attackers may be paralyzed', contact: { status: 'paralysis', chance: 0.3 } },
  poisonPoint: { name: 'Poison Point', info: 'Melee attackers may be poisoned', contact: { status: 'poison', chance: 0.3 } },
  flameBody: { name: 'Flame Body', info: 'Melee attackers may be burned', contact: { status: 'burn', chance: 0.3 } },
  cuteCharm: { name: 'Cute Charm', info: 'Melee attackers may be slowed', contact: { status: 'slow', chance: 0.35 } },
  levitate: { name: 'Levitate', info: 'Floats over water and ledges; Ground moves miss', immune: ['ground'], floats: true },
  waterAbsorb: { name: 'Water Absorb', info: 'Water moves heal it instead', immune: ['water'], absorb: 0.15 },
  voltAbsorb: { name: 'Volt Absorb', info: 'Electric moves heal it instead', immune: ['electric'], absorb: 0.15 },
  flashFire: { name: 'Flash Fire', info: 'Fire moves do nothing to it', immune: ['fire'] },
  thickFat: { name: 'Thick Fat', info: 'Takes half damage from Fire and Ice', resist: { fire: 0.5, ice: 0.5 } },
  sturdy: { name: 'Sturdy', info: 'Survives one knockout hit from full HP each zone', sturdy: true, defense: 0.05 },
  intimidate: { name: 'Intimidate', info: 'Enemies hit 12% softer', intimidate: 0.12 },
  guts: { name: 'Guts', info: '+40% attack while it has a status', guts: 0.4 },
  keenEye: { name: 'Keen Eye', info: '+10% critical hit chance', crit: 0.1 },
  sniper: { name: 'Sniper', info: 'Critical hits do double damage', critPower: 2, crit: 0.04 },
  technician: { name: 'Technician', info: 'Weak moves (power 20 or less) +50%', weakBoost: { below: 20, power: 0.5 } },
  adaptability: { name: 'Adaptability', info: 'Moves of its own type +25%', sameType: 0.25 },
  runAway: { name: 'Run Away', info: '+15% speed', speed: 0.15 },
  naturalCure: { name: 'Natural Cure', info: 'Statuses wear off twice as fast', shortStatus: 0.5 },
  shedSkin: { name: 'Shed Skin', info: 'Statuses wear off twice as fast', shortStatus: 0.5 },
  magicGuard: { name: 'Magic Guard', info: 'Burn and poison do not hurt it', noTick: true },
  innerFocus: { name: 'Inner Focus', info: 'Cannot be put to sleep or frozen', noStatus: ['sleep', 'freeze'] },
  iceBody: { name: 'Ice Body', info: 'Heals 1% of its HP each second', regen: 0.01 },
  regenerator: { name: 'Regenerator', info: 'Heals 1.5% of its HP each second', regen: 0.015 },
  shellArmor: { name: 'Shell Armor', info: 'Takes 12% less damage', defense: 0.12 },
  swiftSwim: { name: 'Swift Swim', info: 'Much faster in water', swim: 0.6, speed: 0.05 },
  healer: { name: 'Healer', info: 'Heals 25% more', heal: 0.25 },
  hugePower: { name: 'Huge Power', info: '+20% attack', power: 0.2 },
  download: { name: 'Download', info: '+15% attack', power: 0.15 },
};

// Lines with their own ability. The key is the family (first form) or a single form.
export const ABILITY_OF = {
  pikachu: 'static', voltorb: 'static', electabuzz: 'static', zapdos: 'static',
  magnemite: 'sturdy', geodude: 'sturdy', onix: 'sturdy', shellder: 'shellArmor', kabuto: 'swiftSwim', omanyte: 'swiftSwim',
  gastly: 'levitate', koffing: 'levitate',
  growlithe: 'intimidate', ekans: 'intimidate', gyarados: 'intimidate', tauros: 'intimidate', magikarp: 'swiftSwim',
  snorlax: 'thickFat', munchlax: 'thickFat', seel: 'thickFat', dewgong: 'thickFat',
  lapras: 'waterAbsorb', vaporeon: 'waterAbsorb', jolteon: 'voltAbsorb', flareon: 'flashFire', ponyta: 'flashFire', vulpix: 'flashFire',
  chansey: 'naturalCure', happiny: 'naturalCure', clefairy: 'magicGuard', cleffa: 'magicGuard', jigglypuff: 'cuteCharm', igglybuff: 'cuteCharm',
  meowth: 'technician', scyther: 'technician', eevee: 'adaptability', porygon: 'download', machop: 'guts', rattata: 'guts', heracross: 'guts',
  abra: 'innerFocus', dragonite: 'innerFocus', dratini: 'shedSkin', slowpoke: 'regenerator', tangela: 'regenerator',
  horsea: 'sniper', spearow: 'sniper', mew: 'healer', magmar: 'flameBody', slugma: 'flameBody', 'nidoran-f': 'poisonPoint', 'nidoran-m': 'poisonPoint',
  ralts: 'innerFocus', riolu: 'innerFocus', lucario: 'innerFocus', mewtwo: 'innerFocus', articuno: 'iceBody', moltres: 'flameBody',
};

const BY_TYPE = {
  grass: 'overgrow', fire: 'blaze', water: 'torrent', bug: 'swarm', electric: 'static', poison: 'poisonPoint', ghost: 'levitate',
  rock: 'sturdy', steel: 'sturdy', ground: 'shellArmor', fighting: 'guts', psychic: 'magicGuard', flying: 'keenEye', normal: 'runAway',
  fairy: 'cuteCharm', ice: 'iceBody', dragon: 'shedSkin', dark: 'intimidate',
};

export function abilityOf(unit) {
  const id = unit.ability ?? ABILITY_OF[unit.id] ?? ABILITY_OF[unit.family] ?? BY_TYPE[unit.types?.[0]] ?? 'runAway';
  return ABILITIES[id] ? id : 'runAway';
}

// How a Pokemon gets about: walk, swim (water), hover or fly (over water and ledges).
export function mobilityOf(unit) {
  if (unit.moves) return unit.moves;
  if (unit.types?.includes('flying')) return 'fly';
  if (ABILITIES[abilityOf(unit)].floats) return 'hover';
  if (unit.types?.includes('water')) return 'swim';
  return 'walk';
}
