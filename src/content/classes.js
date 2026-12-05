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

// What a role does in battle. The game applies these to both sides, on top of each Pokemon's own
// stats. hp: share of its HP; taken / dealt: of every hit; physical / special: of that kind of
// move; crit: added chance; critPower: what a critical hit is worth; finish: extra damage to a foe
// under half HP; drain: share of melee damage healed; haste: moves come round faster; walk: moves
// faster; heal: of its healing; lure: how much nearer it seems to foes picking a target.
export const PERKS = {
  tank: { hp: 1.35, taken: 0.8, dealt: 0.85, lure: 0.55 },
  assassin: { hp: 0.75, crit: 0.2, critPower: 1.9, finish: 0.25, walk: 1.2 },
  bruiser: { hp: 1.15, drain: 0.15 },
  attacker: { physical: 1.2 },
  caster: { hp: 0.85, special: 1.2, haste: 1.12 },
  healer: { heal: 1.15 },
  allrounder: { hp: 1.05, taken: 0.93, dealt: 1.07 },
};

export const ROLE_INFO = {
  healer: { name: 'Healer', info: 'Heals 15% more. Pick who it looks after', good: 'Heals · +15% healing', bad: 'Hits softly' },
  tank: { name: 'Tank', info: '+35% HP, takes 20% less, and foes go for it first', good: '+35% HP · takes 20% less · draws foes', bad: 'Deals 15% less' },
  assassin: { name: 'Assassin', info: 'Frail but deadly: dashes in, often crits, finishes off the hurt', good: '+20% crits at ×1.9 · +25% vs foes under half HP · fast', bad: '25% less HP' },
  bruiser: { name: 'Bruiser', info: '+15% HP and heals from the melee damage it deals', good: '+15% HP · heals 15% of melee damage', bad: 'Must get close' },
  attacker: { name: 'Attacker', info: 'Physical moves hit 20% harder', good: '+20% physical damage', bad: 'No defensive trick' },
  caster: { name: 'Caster', info: 'Special moves hit 20% harder and return sooner, but it is fragile', good: '+20% special damage · 12% faster moves', bad: '15% less HP' },
  allrounder: { name: 'All-rounder', info: 'A little better at everything', good: '+5% HP · deals 7% more · takes 7% less', bad: 'No speciality' },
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
