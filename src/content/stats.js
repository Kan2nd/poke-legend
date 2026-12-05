// A Pokemon's numbers in battle, worked out from the games' base stats (baseStats.js) and its role
// (classes.js), so what makes it strong or weak in the games does so here too.
import { BASE_STATS, ROLE_OF } from './baseStats.js';
import { PERKS } from './classes.js';

const HP_FLOOR = 180; // so that a young Pokemon still lasts a few hits
const HP_PER_BASE = 3.4;
const HP_SOFT = 100; // base HP past this counts for less, or Chansey would out-last every tank
const HP_PER_BASE_PAST = 1.2;
const NEUTRAL_GUARD = 75; // the Defense or Sp. Def at which a hit lands as written

const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
// How hard a stat of Attack or Sp. Atk hits.
const force = (stat) => 0.3 + stat / 135;

// hp: its role included. power: its better attacking side. mend: how its heals compare with that.
// haste: how quickly its moves come round.
export function combatStats(unit) {
  const base = BASE_STATS[unit.dex];
  if (!base) return null;
  const [hp, atk, def, spa, spd, spe] = base;
  const role = unit.role ?? ROLE_OF[unit.id] ?? (unit.healer ? 'healer' : 'allrounder');
  const power = force(Math.max(atk, spa));
  return {
    hp: Math.round((HP_FLOOR + HP_PER_BASE * Math.min(hp, HP_SOFT) + HP_PER_BASE_PAST * Math.max(0, hp - HP_SOFT)) * (PERKS[role].hp ?? 1)),
    power: Math.round(power * 1000) / 1000,
    mend: force(Math.max(spa, spd)) / power,
    haste: clamp((spe / 75) ** 0.2, 0.85, 1.15),
  };
}

// A move uses one side of its user: the weaker side hits for less.
export function attackFactor(dex, special) {
  const base = BASE_STATS[dex];
  if (!base) return 1;
  const [, atk, , spa] = base;
  return Math.max(0.55, force(special ? spa : atk) / force(Math.max(atk, spa)));
}

// ... and meets one side of its target's guard: high Defense shrugs off physical moves, and so on.
export function guardFactor(dex, special) {
  const base = BASE_STATS[dex];
  if (!base) return 1;
  return clamp(Math.sqrt(NEUTRAL_GUARD / Math.max(1, base[special ? 4 : 2])), 0.55, 1.5);
}
