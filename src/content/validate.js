// Catches typos in unit, move, item and level definitions and says what to fix.
import { TYPE_COLORS } from './types.js';
import { MOVES } from './moves.js';
import { MOTIONS } from './motions.js';
import { ITEMS, RARITIES } from './items.js';
import { BOXES, STARTERS, EGGS, EGG_CONTENTS, POKEMON_SHOP } from './battle.js';
import { TMS } from './tms.js';
import { GAME_LEARNSETS } from './gameLearnsets.js';
import { ENEMIES, ROLES, enemyEntry } from './enemies.js';
import { ABILITIES, abilityOf } from './abilities.js';

const KINDS = ['hit', 'shot', 'line', 'blast', 'nova', 'warned', 'guard', 'boost', 'heal', 'healAll', 'self', 'party', 'foes'];
const STATUSES = ['burn', 'poison', 'paralysis', 'freeze', 'sleep', 'slow', 'confusion', 'bind', 'seed', 'flinch', 'drowsy', 'nightmare', 'perish', 'disable'];
const STATS = ['hp', 'power', 'speed', 'defense', 'crit', 'cooldown', 'regen', 'drain'];

export function validate(units, levels) {
  const problems = [];

  for (const [id, move] of Object.entries(MOVES)) {
    const bad = (text) => problems.push(`Move "${id}": ${text}`);
    if (!TYPE_COLORS[move.type]) bad(`unknown type "${move.type}"`);
    if (!KINDS.includes(move.kind)) bad(`unknown kind "${move.kind}"`);
    if (!MOTIONS[move.motion]) bad(`unknown motion "${move.motion}"`);
    for (const key of ['name', 'icon', 'info', 'fx']) if (!move[key]) bad(`needs "${key}"`);
    for (const key of ['power', 'range', 'cooldown']) if (typeof move[key] !== 'number') bad(`"${key}" must be a number`);
    if (move.status && !STATUSES.includes(move.status.id)) bad(`unknown status "${move.status.id}"`);
    if (move.friendly && !['nova', 'blast', 'warned', 'line'].includes(move.kind)) bad('"friendly" only fits area moves (nova, blast, warned, line)');
  }

  for (const [id, unit] of Object.entries(units)) {
    const bad = (text) => problems.push(`Unit "${id}": ${text}`);
    if (!/^\d{4}$/.test(unit.dex ?? '')) bad('"dex" must be the 4-digit Pokedex number, such as "0025"');
    if (!unit.name) bad('needs a "name"');
    if (!unit.types?.length) bad('needs "types"');
    for (const type of unit.types ?? []) if (!TYPE_COLORS[type]) bad(`unknown type "${type}"`);
    for (const key of ['hp', 'speed']) if (!(unit[key] > 0)) bad(`"${key}" must be above 0`);
    if (!MOVES[unit.basic]) bad(`unknown basic move "${unit.basic}"`);
    for (const move of unit.skills ?? []) if (!MOVES[move]) bad(`unknown move "${move}"`);
    if (unit.family) {
      if (!units[unit.family]?.playable) bad(`family "${unit.family}" must be a playable unit`);
      if (unit.skills?.length !== 3) bad('a team Pokemon needs exactly 3 skills');
    }
    if (unit.playable && unit.family !== id) bad('a playable unit is the first form, so "family" is its own name');
    for (const next of [unit.evolvesTo ?? []].flat()) {
      if (!units[next.unit]) bad(`evolves into "${next.unit}", which has no unit file`);
      // A baby may grow into the first form of another line (Pichu into Pikachu).
      else if (units[next.unit].family !== unit.family && !(unit.baby && units[next.unit].playable)) bad(`"${next.unit}" must have the same family`);
      if (!(next.level > 1)) bad('"evolvesTo.level" must be above 1');
    }
    if (unit.playable && !EGGS[unit.rarity]) bad(`needs an egg "rarity": ${Object.keys(EGGS).join(', ')}`);
    if (unit.healer && MOVES[unit.healer]?.kind !== 'heal') bad('"healer" must name a healing move');
    if (unit.ability && !ABILITIES[unit.ability]) bad(`unknown ability "${unit.ability}"`);
    if (!ABILITIES[abilityOf(unit)]) bad('has no ability');
    for (const [move, level] of unit.learn ?? []) if (!MOVES[move] || !(level >= 1)) bad(`bad "learn" entry "${move}", ${level}`);
  }

  for (const [id, item] of Object.entries(ITEMS)) {
    const bad = (text) => problems.push(`Item "${id}": ${text}`);
    if (!RARITIES[item.rarity]) bad(`unknown rarity "${item.rarity}"`);
    if (item.family && !units[item.family]?.playable) bad(`unknown family "${item.family}"`);
    for (const key of Object.keys(item.stats ?? {})) if (!STATS.includes(key)) bad(`unknown stat "${key}"`);
    if (!item.name || !item.sprite) bad('needs "name" and "sprite"');
  }
  for (const box of BOXES) {
    const total = Object.values(box.odds).reduce((s, v) => s + v, 0);
    if (Math.abs(total - 1) > 1e-6) problems.push(`${box.name}: odds add up to ${total}, not 1`);
    for (const rarity of Object.keys(box.odds)) {
      if (!Object.values(ITEMS).some((i) => i.rarity === rarity)) problems.push(`${box.name}: no ${rarity} items exist`);
    }
  }

  for (const tm of TMS) if (!MOVES[tm.move] || !(tm.price > 0)) problems.push(`TM "${tm.move}": unknown move or no price`);
  for (const id of Object.keys(units)) if (!GAME_LEARNSETS[id]) problems.push(`Unit "${id}" has no learnset: run tools/learnsets.mjs`);
  for (const [id, list] of Object.entries(GAME_LEARNSETS)) for (const [move] of list) if (!MOVES[move]) problems.push(`Learnset of ${id}: unknown move "${move}"`);
  for (const [egg, odds] of Object.entries(EGG_CONTENTS)) {
    const total = Object.values(odds).reduce((s, v) => s + v, 0);
    if (!EGGS[egg] || Math.abs(total - 1) > 1e-6) problems.push(`${egg} egg contents add up to ${total}, not 1`);
    for (const rarity of Object.keys(odds)) if (!EGGS[rarity]) problems.push(`${egg} egg: unknown rarity "${rarity}"`);
  }
  for (const rarity of Object.keys(EGGS)) if (!(POKEMON_SHOP.price[rarity] > 0)) problems.push(`Shop: no price for ${rarity}`);
  for (const id of STARTERS) if (!units[id]?.playable) problems.push(`Starter "${id}" is not a playable unit`);
  for (const rarity of Object.keys(EGGS)) {
    if (!Object.values(units).some((u) => u.playable && u.rarity === rarity)) problems.push(`No Pokemon hatches from a ${rarity} egg`);
  }
  for (const level of levels) {
    if (!(level.tier >= 1)) problems.push(`${level.name}: needs a "tier" of 1 or more`);
    if (!level.look) problems.push(`${level.name}: needs a "look"`);
    if (level.map?.length !== 2) problems.push(`${level.areaName}: needs a "map" spot [x, y]`);
    for (const zone of level.zones ?? []) {
      for (const entry of zone.enemies) {
        const { unit: id, role } = enemyEntry(entry);
        if (!units[id] && !ENEMIES[id]) problems.push(`${level.name}, ${zone.name}: there is no Pokemon file or machine enemy called "${id}"`);
        if (!ROLES[role]) problems.push(`${level.name}, ${zone.name}: unknown role "${role}"`);
      }
    }
  }
  for (const [id, enemy] of Object.entries(ENEMIES)) {
    const bad = (text) => problems.push(`Enemy "${id}": ${text}`);
    if (!enemy.dummy && !/^\d{4}$/.test(enemy.dex ?? '')) bad('"dex" must be the 4-digit Pokedex number');
    for (const type of enemy.types ?? []) if (!TYPE_COLORS[type]) bad(`unknown type "${type}"`);
    if (!MOVES[enemy.basic]) bad(`unknown basic move "${enemy.basic}"`);
    for (const move of enemy.skills) if (!MOVES[move]) bad(`unknown move "${move}"`);
    if (!['walk', 'hover', 'fly', 'swim'].includes(enemy.moves)) bad('"moves" must be walk, hover, fly or swim');
  }
  for (const [id, move] of Object.entries(MOVES)) {
    if (move.kind !== 'warned') continue;
    const shape = move.shape ?? 'circle';
    if (!['circle', 'ring', 'line', 'cone'].includes(shape)) problems.push(`Move "${id}": unknown shape "${shape}"`);
    if ((shape === 'line' || shape === 'cone') && !(move.length > 0)) problems.push(`Move "${id}": a ${shape} needs a "length"`);
    if (!(move.delay > 0)) problems.push(`Move "${id}": a warned move needs a "delay"`);
  }
  return problems;
}
