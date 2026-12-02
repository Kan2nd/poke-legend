// The player's save: starter, owned Pokemon, eggs, coins, items and progress.
// Pure logic with no screen code, so it can be tested with "npm test".
import { ITEMS, RARITIES, MAX_STARS, itemStats } from './content/items.js';
import { learnset } from './content/learnsets.js';
import { TMS, canUseTM } from './content/tms.js';
import {
  BOXES, DIFFICULTIES, FORMATION, GROWTH, STARTING_COINS, STARTERS, EGGS, HATCH, POKEMON_SHOP, LEVEL_DROPS, firstClearBonus, zonePay, eggOdds,
} from './content/battle.js';

export const SAVE_KEY = 'pokemon-legend-save-v1';

// Battle stats for the training ground: any form at any level, with the moves you chose.
// Nothing here touches the save.
export function trainingStats(unit, level, skills) {
  const grown = level - 1;
  return {
    ...unit,
    skills,
    family: unit.id,
    level,
    stars: 0,
    item: null,
    bonus: { hp: 0, power: 0, speed: 0, defense: 0, crit: 0, cooldown: 0, regen: 0, drain: 0 },
    hp: Math.round(unit.hp * (1 + GROWTH.hpPerLevel * grown)),
    power: unit.power * (1 + GROWTH.powerPerLevel * grown),
  };
}

// Every move one form can ever use: its own, its earlier forms', and the TMs it can learn.
export function allMovesOf(unit, units) {
  const forms = [];
  for (let at = unit; at; at = Object.values(units).find((u) => [u.evolvesTo ?? []].flat().some((e) => e.unit === at.id))) forms.push(at);
  const moves = new Set(forms.flatMap((form) => learnset(form).map((m) => m.move)));
  for (const tm of TMS) if (canUseTM(unit, tm)) moves.add(tm.move);
  return [...moves];
}
const dexOrder = (a, b) => a.dex.localeCompare(b.dex);

export function createProfile({ units, levels = [], storage, random = Math.random }) {
  const roots = Object.values(units).filter((u) => u.playable).sort(dexOrder);
  const families = roots.map((u) => u.id);
  let data;

  const fresh = () => ({
    coins: STARTING_COINS,
    starter: null,
    team: [],
    pokemon: {}, // family -> { level, xp, form, item, stars }, only the ones you have
    caught: {}, // unit id -> true, for the Pokedex
    eggs: [], // { rarity } still to hatch
    eggPity: 0,
    items: {}, // item -> stars
    pity: {}, // box -> boxes since the last legendary
    tms: {}, // move -> true, bought once
    shelf: null, // Pokemon for sale, or null to restock
    cleared: {}, // "level:difficulty" -> times finished
  });

  const blank = (family) => ({ level: 1, xp: 0, form: family, item: null, stars: 0 });

  // Keep only what still exists, so editing content never breaks an old save.
  function tidy(saved) {
    const base = { ...fresh(), ...saved };
    // Saves from before starters let you use everything: keep the team of anyone who had progressed.
    if (!('starter' in saved)) {
      const played = Object.keys(saved.cleared ?? {}).length > 0;
      const old = saved.pokemon ?? {};
      const keep = played
        ? Object.keys(old).filter((id) => saved.team?.includes(id) || old[id].level > 1 || old[id].item)
        : [];
      base.pokemon = Object.fromEntries(keep.map((id) => [id, old[id]]));
      base.starter = keep.length ? (saved.team?.find((id) => keep.includes(id)) ?? keep[0]) : null;
      base.team = keep.length ? (saved.team ?? []) : [];
    }
    for (const [family, mine] of Object.entries(base.pokemon)) {
      if (!families.includes(family)) { delete base.pokemon[family]; continue; }
      const entry = { ...blank(family), ...mine };
      if (units[entry.form]?.family !== family) entry.form = family;
      if (!ITEMS[entry.item] || !base.items[entry.item]) entry.item = null;
      base.pokemon[family] = entry;
      base.caught[family] = base.caught[entry.form] = true;
    }
    if (!base.pokemon[base.starter]) base.starter = Object.keys(base.pokemon)[0] ?? null;
    base.team = base.team.filter((id) => base.pokemon[id]).slice(0, FORMATION.length);
    if (!base.team.length && base.starter) base.team = [base.starter];
    base.eggs = base.eggs.filter((egg) => EGGS[egg.rarity]);
    base.shelf = base.shelf?.filter((id) => families.includes(id)) ?? null;
    for (const id of Object.keys(base.items)) if (!ITEMS[id]) delete base.items[id];
    // Older saves counted clears of a whole area: give them that area's levels.
    for (const key of Object.keys(base.cleared)) {
      const [id, difficulty = 'easy'] = key.split(':');
      const inArea = levels.filter((level) => level.areaId === id);
      if (!inArea.length) continue;
      for (const level of inArea) base.cleared[`${level.id}:${difficulty}`] ??= base.cleared[key];
      delete base.cleared[key];
    }
    return base;
  }

  function load() {
    try {
      data = tidy(JSON.parse(storage.getItem(SAVE_KEY)) ?? fresh());
    } catch {
      data = fresh(); // storage unavailable or damaged
    }
  }

  function save() {
    try { storage.setItem(SAVE_KEY, JSON.stringify(data)); } catch { /* play on without saving */ }
  }

  function reset() {
    data = fresh();
    save();
  }

  // ---- your Pokemon ---------------------------------------------------------
  const owned = () => families.filter((f) => data.pokemon[f]);
  const formOf = (family) => units[data.pokemon[family]?.form ?? family];
  const itemOf = (family) => data.pokemon[family]?.item ?? null;

  function add(family, level = 1) {
    data.pokemon[family] = { ...blank(family), level };
    data.caught[family] = true;
    if (data.team.length < FORMATION.length) data.team.push(family);
  }

  function chooseStarter(family) {
    if (data.starter || !STARTERS.includes(family)) return false;
    data.starter = family;
    add(family);
    save();
    return true;
  }

  // The forms this Pokemon can turn into next (Eevee has three).
  function evolutions(family) {
    if (!data.pokemon[family]) return [];
    const next = [formOf(family).evolvesTo ?? []].flat();
    return next.map(({ unit, level }) => ({ unit: units[unit], level, ready: data.pokemon[family].level >= level }));
  }
  const evolution = (family) => evolutions(family).find((e) => e.ready) ?? evolutions(family)[0] ?? null;

  function evolve(family, unitId) {
    const next = unitId ? evolutions(family).find((e) => e.unit.id === unitId) : evolution(family);
    if (!next?.ready) return false;
    data.pokemon[family].form = next.unit.id;
    data.caught[next.unit.id] = true;
    save();
    return true;
  }

  // ---- moves ----------------------------------------------------------------
  // The forms already passed through, first to current.
  function history(family) {
    const target = formOf(family).id;
    const walk = (id, path) => {
      const here = [...path, units[id]];
      if (id === target) return here;
      for (const next of [units[id].evolvesTo ?? []].flat()) {
        const found = walk(next.unit, here);
        if (found) return found;
      }
      return null;
    };
    return walk(family, []) ?? [formOf(family)];
  }

  // Every move this Pokemon has or could get: { move, level, tm, owned, unlocked }.
  function moveList(family) {
    const mine = data.pokemon[family];
    if (!mine) return [];
    const levelled = new Map();
    for (const form of history(family)) {
      for (const { move, level } of learnset(form)) levelled.set(move, Math.min(level, levelled.get(move) ?? Infinity));
    }
    const list = [...levelled].map(([move, level]) => ({ move, level, tm: false, owned: false, unlocked: mine.level >= level }));
    for (const tm of TMS) {
      if (!canUseTM(formOf(family), tm)) continue;
      const owned = Boolean(data.tms[tm.move]);
      const entry = list.find((m) => m.move === tm.move);
      if (entry) Object.assign(entry, { tm: true, owned, unlocked: entry.unlocked || owned });
      else list.push({ move: tm.move, level: null, tm: true, owned, unlocked: owned });
    }
    return list;
  }

  // The three skills it takes into battle: your picks, topped up with its usual ones.
  function movesOf(family) {
    const open = moveList(family).filter((m) => m.unlocked).map((m) => m.move);
    const wanted = [...(data.pokemon[family]?.moves ?? []), ...formOf(family).skills, ...open];
    return [...new Set(wanted.filter((move) => open.includes(move)))].slice(0, 3);
  }

  function setMove(family, slot, move) {
    if (!moveList(family).some((m) => m.move === move && m.unlocked)) return false;
    const moves = movesOf(family);
    if (slot < 0 || slot >= moves.length) return false;
    const already = moves.indexOf(move);
    if (already >= 0) moves[already] = moves[slot]; // swap places instead of repeating
    moves[slot] = move;
    data.pokemon[family].moves = moves;
    save();
    return true;
  }

  function buyTM(move) {
    const tm = TMS.find((t) => t.move === move);
    if (!tm || data.tms[move] || data.coins < tm.price) return false;
    data.coins -= tm.price;
    data.tms[move] = true;
    save();
    return true;
  }

  // ---- Pokemon shop ---------------------------------------------------------
  function stock() {
    const shelf = [];
    const left = roots.filter((u) => !data.pokemon[u.id]);
    for (let i = 0; i < POKEMON_SHOP.shelf && shelf.length < left.length; i++) {
      let roll = random();
      let rarity = 'common';
      for (const [name, chance] of Object.entries(POKEMON_SHOP.odds)) {
        roll -= chance;
        if (roll < 0) { rarity = name; break; }
      }
      const free = left.filter((u) => !shelf.includes(u.id));
      const pool = free.filter((u) => u.rarity === rarity);
      const from = pool.length ? pool : free;
      shelf.push(from[Math.floor(random() * from.length)].id);
    }
    return shelf;
  }

  function shelf() {
    if (!data.shelf) {
      data.shelf = stock();
      save();
    }
    return data.shelf.map((family) => ({ family, rarity: units[family].rarity, price: POKEMON_SHOP.price[units[family].rarity] }));
  }

  function refreshShelf() {
    if (data.coins < POKEMON_SHOP.refresh) return false;
    data.coins -= POKEMON_SHOP.refresh;
    data.shelf = stock();
    save();
    return true;
  }

  // A bought Pokemon joins like a hatched one.
  function buyPokemon(family) {
    const offer = shelf().find((o) => o.family === family);
    if (!offer || data.pokemon[family] || data.coins < offer.price) return false;
    data.coins -= offer.price;
    add(family, newcomerLevel());
    data.shelf = data.shelf.filter((id) => id !== family);
    save();
    return true;
  }

  // Everything the battle needs to build this Pokemon: form stats with level, stars and item applied.
  function battleStats(family) {
    const mine = data.pokemon[family];
    const form = formOf(family);
    const held = mine.item ? itemStats(mine.item, data.items[mine.item]) : {};
    const bonus = { hp: 0, power: 0, speed: 0, defense: 0, crit: 0, cooldown: 0, regen: 0, drain: 0, ...held };
    const grown = mine.level - 1;
    const stars = 1 + HATCH.starBonus * mine.stars;
    return {
      ...form,
      skills: movesOf(family),
      family,
      level: mine.level,
      stars: mine.stars,
      item: mine.item,
      bonus,
      hp: Math.round(form.hp * (1 + GROWTH.hpPerLevel * grown) * (1 + bonus.hp) * stars),
      power: form.power * (1 + GROWTH.powerPerLevel * grown) * (1 + bonus.power) * stars,
      speed: form.speed * (1 + bonus.speed),
    };
  }

  function addXp(family, amount) {
    const mine = data.pokemon[family];
    const before = mine.level;
    mine.xp += amount;
    while (mine.level < GROWTH.maxLevel && mine.xp >= GROWTH.xpToNext(mine.level)) {
      mine.xp -= GROWTH.xpToNext(mine.level);
      mine.level++;
    }
    if (mine.level >= GROWTH.maxLevel) mine.xp = 0;
    return mine.level - before;
  }

  // ---- eggs -----------------------------------------------------------------
  // A newcomer starts a little behind the team, so it can be used right away.
  function newcomerLevel() {
    const levels = data.team.map((f) => data.pokemon[f].level);
    const average = levels.reduce((a, b) => a + b, 0) / (levels.length || 1);
    return Math.max(1, Math.round(average * HATCH.levelShare));
  }

  function awardEgg(level, difficultyId = 'easy') {
    const difficulty = DIFFICULTIES.find((d) => d.id === difficultyId);
    const odds = eggOdds(level, difficulty);
    let rarity = null;
    // After a long run without a legendary, the next egg is one.
    if (data.eggPity >= HATCH.pity - 1) rarity = 'legendary';
    else {
      let roll = random();
      for (const [name, chance] of Object.entries(odds)) {
        roll -= chance;
        if (roll < 0) { rarity = name; break; }
      }
    }
    rarity ??= Object.keys(odds).at(-1);
    data.eggPity = rarity === 'legendary' || rarity === 'mythical' ? 0 : data.eggPity + 1;
    const egg = { rarity };
    data.eggs.push(egg);
    return egg;
  }

  // Opens one egg. A Pokemon you already have gains a star and experience instead.
  function hatch(index = 0) {
    const egg = data.eggs[index];
    if (!egg) return null;
    data.eggs.splice(index, 1);
    const pool = roots.filter((u) => u.rarity === egg.rarity).map((u) => u.id);
    const unseen = pool.filter((id) => !data.pokemon[id]);
    const from = unseen.length && random() < HATCH.newChance ? unseen : pool;
    const family = from[Math.floor(random() * from.length)];
    const isNew = !data.pokemon[family];
    let xp = 0;
    if (isNew) {
      add(family, newcomerLevel());
    } else {
      const mine = data.pokemon[family];
      mine.stars = Math.min(HATCH.maxStars, mine.stars + 1);
      xp = EGGS[egg.rarity].xp;
      addXp(family, xp);
    }
    save();
    return { family, rarity: egg.rarity, isNew, stars: data.pokemon[family].stars, xp };
  }

  // ---- levels ---------------------------------------------------------------
  const timesCleared = (levelId, difficultyId = 'easy') => data.cleared[`${levelId}:${difficultyId}`] ?? 0;

  // A level opens after the one before it on Easy; Medium and Hard after the step below.
  function unlocked(list, levelId, difficultyId = 'easy') {
    const index = list.findIndex((l) => l.id === levelId);
    if (index < 0 || (index > 0 && !timesCleared(list[index - 1].id))) return false;
    const step = DIFFICULTIES.findIndex((d) => d.id === difficultyId);
    return step === 0 || timesCleared(levelId, DIFFICULTIES[step - 1].id) > 0;
  }

  // Paid out as soon as a zone is cleared, so leaving later keeps it. The last zone gives an egg.
  function rewardZone(level, zoneIndex, team, difficultyId = 'easy') {
    const difficulty = DIFFICULTIES.find((d) => d.id === difficultyId);
    const pay = zonePay(level, zoneIndex, difficulty);
    const last = zoneIndex === level.zones.length - 1;
    const firstClear = last && !timesCleared(level.id, difficultyId);
    const coins = pay.coins + (firstClear ? firstClearBonus(level, difficulty) : 0);
    data.coins += coins;
    const levelUps = [];
    for (const family of team) {
      if (addXp(family, pay.xp) > 0) {
        levelUps.push({ family, name: formOf(family).name, level: data.pokemon[family].level, canEvolve: Boolean(evolution(family)?.ready) });
      }
    }
    let egg = null;
    let drop = null;
    if (last) {
      data.cleared[`${level.id}:${difficultyId}`] = timesCleared(level.id, difficultyId) + 1;
      egg = awardEgg(level, difficultyId);
      drop = rollDrop(level, difficulty);
      data.shelf = null; // new Pokemon in the shop
    }
    save();
    return { coins, xp: pay.xp, firstClear, levelUps, egg, drop, bonus: firstClear ? firstClearBonus(level, difficulty) : 0 };
  }

  // A cleared level may leave a held item behind; the last level of a big zone always does.
  function rollDrop(level, difficulty) {
    const kind = level.last ? LEVEL_DROPS.final : level.step === 3 ? LEVEL_DROPS.mini : LEVEL_DROPS.level;
    if (random() > kind.chance + (LEVEL_DROPS.difficulty[difficulty.id] ?? 0)) return null;
    let roll = random();
    for (const [rarity, chance] of Object.entries(kind.odds)) {
      roll -= chance;
      if (roll < 0) return giveItem(rarity);
    }
    return giveItem(Object.keys(kind.odds)[0]);
  }

  function setTeam(team) {
    const next = team.filter((id) => data.pokemon[id]).slice(0, FORMATION.length);
    if (next.length) data.team = next;
    save();
  }

  function earn(coins) {
    data.coins += coins;
    save();
  }

  // ---- items ----------------------------------------------------------------
  const canHold = (family, item) => Boolean(data.items[item]) && (!ITEMS[item].family || ITEMS[item].family === family);

  // There is one of each item, so giving it to one Pokemon takes it from another.
  function equip(family, item) {
    if (!data.pokemon[family] || (item !== null && !canHold(family, item))) return false;
    if (item) for (const mine of Object.values(data.pokemon)) if (mine.item === item) mine.item = null;
    data.pokemon[family].item = item;
    save();
    return true;
  }

  const holderOf = (item) => owned().find((f) => data.pokemon[f].item === item) ?? null;

  function rollRarity(box) {
    const since = data.pity[box.id] ?? 0;
    if (box.pity && since >= box.pity - 1) return 'legendary';
    let roll = random();
    for (const [rarity, chance] of Object.entries(box.odds)) {
      roll -= chance;
      if (roll < 0) return rarity;
    }
    return Object.keys(box.odds)[0];
  }

  // Returns what came out, or null if there are not enough coins.
  function openBox(boxId) {
    const box = BOXES.find((b) => b.id === boxId);
    if (!box || data.coins < box.price) return null;
    data.coins -= box.price;
    const rarity = rollRarity(box);
    data.pity[box.id] = rarity === 'legendary' ? 0 : (data.pity[box.id] ?? 0) + 1;
    return giveItem(rarity);
  }

  // One random held item of a rarity; a fifth copy of one turns into coins.
  function giveItem(rarity) {
    const pool = Object.keys(ITEMS).filter((id) => ITEMS[id].rarity === rarity);
    const item = pool[Math.floor(random() * pool.length)];

    const had = data.items[item] ?? 0;
    let refund = 0;
    if (had >= MAX_STARS) {
      refund = RARITIES[rarity].refund;
      data.coins += refund;
    } else {
      data.items[item] = had + 1;
    }
    save();
    return { item, rarity, isNew: had === 0, stars: data.items[item], refund };
  }

  load();
  return {
    get data() { return data; },
    families, owned, formOf, itemOf, chooseStarter, evolutions, evolution, evolve, battleStats, addXp, awardEgg, hatch,
    timesCleared, unlocked, earn, rewardZone, setTeam, canHold, equip, holderOf, moveList, movesOf, setMove, buyTM, shelf, refreshShelf, buyPokemon, openBox, reset, save,
  };
}
