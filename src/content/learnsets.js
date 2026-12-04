// What each Pokemon learns and at what level: the same as in the real games (gameLearnsets.js,
// made by tools/learnsets.mjs), plus a couple of weak attacks of its own that it has from the
// start, so a young one is not left with nothing to use. To change one Pokemon, add to its
// unit file:
//     learn: [['hydroPump', 8], ['iceBeam', 15]],     // [move, level]
// An entry there adds a move, or changes the level of one it already gets.
//
// The attack a Pokemon repeats by itself is one it knows from level 1. The other three slots
// are filled from the rest of what it has learned.
import { MOVES } from './moves.js';
import { GAME_LEARNSETS } from './gameLearnsets.js';
import { ROLE_OF } from './baseStats.js';

const sorted = (known) => [...known].map(([move, level]) => ({ move, level })).sort((a, b) => a.level - b.level);

// The games' own list, [{ move, level }], lowest level first.
function gameList(unit) {
  const known = new Map(GAME_LEARNSETS[unit.id] ?? []);
  for (const [move, level] of unit.learn ?? []) known.set(move, level);
  return sorted(known);
}

const STARTING_ATTACKS = 2; // attacks to use from level 1, besides the repeating one
const WEAK = 45; // the most a starting attack should hit for
const FAIR = 50; // allowed only for a Pokemon with nothing weaker
const WEAK_PER_SECOND = 15; // and, for its recharge time, no more than this
const PLAIN = new Set(['hit', 'shot', 'line', 'blast', 'nova']); // not the big warned ones like Thunder
const SPECIAL = ['friendly', 'fixed', 'ohko', 'faints', 'recoil', 'borrow', 'later', 'whileAsleep', 'asleepOnly', 'stored', 'windup', 'transform'];
const strength = (id) => MOVES[id].power * (MOVES[id].times ?? 1);
const plainAttack = (id) => PLAIN.has(MOVES[id].kind) && strength(id) >= 10 && !SPECIAL.some((flag) => MOVES[id][flag]);
const usable = (id) => plainAttack(id) && strength(id) <= FAIR && strength(id) / MOVES[id].cooldown <= WEAK_PER_SECOND;

// The weak moves a Pokemon gets early: attacks from its own default moves (`skills`) first,
// then from further down the games' list. A healer also gets its milder heal.
function startingMoves(unit) {
  const list = gameList(unit);
  const { basic, from } = basicOf(unit);
  const taken = new Set([MOVES[basic].name, from && MOVES[from].name]);
  const have = list.filter((e) => e.level <= 1 && e.move !== from && usable(e.move)).length;
  const pool = [...new Set([...(unit.skills ?? []), ...list.map((e) => e.move)])]
    .filter((id) => usable(id) && !taken.has(MOVES[id].name) && !list.some((e) => e.move === id && e.level <= 1));
  const weak = pool.filter((id) => strength(id) <= WEAK);
  const fair = pool.filter((id) => strength(id) > WEAK).sort((a, b) => strength(a) - strength(b));
  const attacks = [...weak, ...fair].slice(0, Math.max(0, STARTING_ATTACKS - have));
  // Nothing mild at all (Ralts): the mildest of its own, so it still has an attack to use.
  if (!have && !attacks.length) {
    const own = (unit.skills ?? []).filter((id) => plainAttack(id) && !taken.has(MOVES[id].name)).sort((a, b) => strength(a) - strength(b));
    attacks.push(...own.slice(0, 1));
  }
  const heal = unit.healer && (unit.skills ?? []).find((id) => MOVES[id].kind === 'healAll');
  return heal ? [heal, ...attacks] : attacks;
}

export const roleOf = (unit) => unit.role ?? ROLE_OF[unit.id] ?? 'allrounder';

// The move that goes with a unit's role, on top of what the games teach it: [[move, level]].
// The first is the one it takes into battle unless you pick otherwise.
export function signatureOf(unit) {
  const role = roleOf(unit);
  const is = (...types) => types.some((t) => unit.types?.includes(t));
  if (role === 'tank') return [[is('bug', 'grass') ? 'ragePowder' : 'followMe', 1]];
  if (role === 'assassin') {
    const dash = is('ghost', 'dark', 'poison') ? 'shadowSneak' : is('water') ? 'aquaJet' : is('fighting') ? 'machPunch' : 'quickAttack';
    // (One that already repeats Quick Attack gets Extreme Speed right away.)
    if (dash === 'quickAttack' && basicOf(unit).from === 'quickAttack') return [['extremeSpeed', 1]];
    return dash === 'quickAttack' ? [[dash, 1], ['extremeSpeed', 24]] : [[dash, 1]];
  }
  if (role === 'attacker' || role === 'bruiser') return [[is('dragon') ? 'dragonDance' : 'swordsDance', 8]];
  if (role === 'caster') return [[is('psychic', 'fairy', 'water', 'ice') ? 'calmMind' : 'nastyPlot', 8]];
  return [];
}

// Everything a unit can know by level, [{ move, level }], lowest level first.
export function learnset(unit) {
  const known = new Map(gameList(unit).map((e) => [e.move, e.level]));
  for (const move of startingMoves(unit)) known.set(move, 1);
  for (const [move, level] of signatureOf(unit)) known.set(move, Math.min(level, known.get(move) ?? level));
  return sorted(known);
}

const BASIC = { power: 14, cooldown: 1.3 };
const attacks = (move) => (move.kind === 'hit' || move.kind === 'shot') && move.power > 1;
const quickEnough = (move) => move.cooldown <= 2 && !move.dash;

// A stronger move used as the repeating attack becomes a light, quick version of itself.
function asBasic(id) {
  const move = MOVES[id];
  if (quickEnough(move)) return id;
  const name = `${id}Basic`;
  if (!MOVES[name]) {
    const { status, times, windup, selfStatus, later, dash, ...plain } = move;
    MOVES[name] = { ...plain, ...BASIC, ...(dash && { range: 0.7 }), shake: false, of: id };
  }
  return name;
}

// The repeating attack of a unit, and the learnset move it stands for (or null).
export function basicOf(unit) {
  const early = gameList(unit).filter((entry) => entry.level <= 1 && attacks(MOVES[entry.move]));
  // A dash is kept for a skill slot if there is anything else to repeat.
  const still = early.filter((entry) => !MOVES[entry.move].dash);
  const first = still.length ? still : early;
  const usual = MOVES[unit.basic];
  // Its usual one if it really knows that from the start.
  const same = first.find((entry) => MOVES[entry.move].name === usual?.name);
  if (same) return { basic: unit.basic, from: same.move };
  if (first.length) {
    const entry = first.sort((a, b) => MOVES[a.move].cooldown - MOVES[b.move].cooldown)[0];
    return { basic: asBasic(entry.move), from: entry.move };
  }
  // No attack at all at level 1 (Abra, Magikarp, Ditto...): it keeps a plain one so it can fight.
  return { basic: unit.basic, from: null };
}

// Which three moves to take when you have not picked them: attacks first, the latest learned first.
export function autoSkills(known) {
  const rank = (entry) => (MOVES[entry.move].power > 0 ? 1 : 0);
  return [...known].sort((a, b) => rank(b) - rank(a) || (b.level ?? 0) - (a.level ?? 0)).map((entry) => entry.move).slice(0, 3);
}
