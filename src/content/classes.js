// What kind of fighter a Pokemon is. A "class" comes from the shape of its base stats (used by the
// research files too); a "role" is how it plays in this game, and gives it a signature move.
// These are this project's own rules, not an official system.

export const CLASSES = {
  tank: ['Tank', 'Takes both physical and special hits well, and does not hit very hard.'],
  'physical-wall': ['Physical Wall', 'A tank with much more Defense than Sp. Def: stops physical attackers.'],
  'special-wall': ['Special Wall', 'A tank with much more Sp. Def than Defense: stops special attackers.'],
  bruiser: ['Bruiser', 'Hits hard and is sturdy, but slow.'],
  'physical-sweeper': ['Physical Sweeper', 'Fast with high Attack.'],
  'special-sweeper': ['Special Sweeper', 'Fast with high Sp. Atk.'],
  'physical-attacker': ['Physical Attacker', 'High Attack, without being fast or sturdy enough for the groups above.'],
  'special-attacker': ['Special Attacker', 'High Sp. Atk, without being fast or sturdy enough for the groups above.'],
  'mixed-attacker': ['Mixed Attacker', 'High Attack and high Sp. Atk, fast or not.'],
  speedster: ['Speedster', 'Speed stands out more than anything else.'],
  'all-rounder': ['All-rounder', 'No stat group stands out.'],
};

// s: { hp, atk, def, spa, spd, spe }. Each stat is judged against the Pokemon's own average, so a
// young Pokemon and its evolved form are judged the same way.
export function classOf(s) {
  const mean = (s.hp + s.atk + s.def + s.spa + s.spd + s.spe) / 6;
  const bulk = (s.hp + s.def + s.spd) / 3 / mean;
  const offence = Math.max(s.atk, s.spa) / mean;
  const speed = s.spe / mean;
  const mixed = Math.min(s.atk, s.spa) / mean >= 1.1;
  if (bulk >= 1.06 && offence < 1.2) {
    if (s.def - s.spd >= 20) return 'physical-wall';
    if (s.spd - s.def >= 20) return 'special-wall';
    return 'tank';
  }
  if (bulk >= 1 && offence >= 1.15 && speed < 1 && s.spe < 100) return 'bruiser';
  if (offence >= 1.15) {
    if (mixed) return 'mixed-attacker';
    const side = s.atk >= s.spa ? 'physical' : 'special';
    return `${side}-${speed >= 1.1 || s.spe >= 100 ? 'sweeper' : 'attacker'}`;
  }
  if (speed >= 1.3) return 'speedster';
  return 'all-rounder';
}

export const ROLE_INFO = {
  healer: { name: 'Healer', info: 'Drag it onto a friend to keep them healthy' },
  tank: { name: 'Tank', info: 'Takes less damage; draws enemies to itself, taking even less while it does' },
  assassin: { name: 'Assassin', info: 'Dashes straight to its target; lands more critical hits' },
  bruiser: { name: 'Bruiser', info: 'Powers itself up, then trades blows' },
  attacker: { name: 'Attacker', info: 'Powers up its physical moves' },
  caster: { name: 'Caster', info: 'Powers up its special moves' },
  allrounder: { name: 'All-rounder', info: 'No special trick' },
};

// The role a set of base stats plays.
export function roleFor(s) {
  const cls = classOf(s);
  if (['tank', 'physical-wall', 'special-wall'].includes(cls)) return 'tank';
  if (s.spe >= 105 && ['physical-sweeper', 'special-sweeper', 'mixed-attacker', 'speedster'].includes(cls)) return 'assassin';
  if (cls === 'bruiser') return 'bruiser';
  if (cls.startsWith('physical')) return 'attacker';
  if (cls.startsWith('special')) return 'caster';
  if (cls === 'mixed-attacker') return s.atk >= s.spa ? 'attacker' : 'caster';
  return 'allrounder';
}
