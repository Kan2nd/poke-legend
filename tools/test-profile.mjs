// Tests the save logic: levels, evolution, items and boxes. Run with: npm test
import assert from 'node:assert/strict';
import { createProfile, SAVE_KEY } from '../src/profile.js';
import { ITEMS } from '../src/content/items.js';
import { BOXES, DIFFICULTIES, EGGS, HATCH, STARTERS, STARTING_COINS, eggOdds, zonePay } from '../src/content/battle.js';
import { loadLevels, loadUnits } from './content.mjs';

const units = await loadUnits();
const levels = await loadLevels();
const allLevels = levels;
const [route1, second] = levels; // levels 1-1 and 1-2
const memory = () => {
  const map = new Map();
  return { getItem: (k) => map.get(k) ?? null, setItem: (k, v) => map.set(k, v) };
};
// A save with a starter and a few more Pokemon, as most tests need.
const ready = (options = {}) => {
  const p = createProfile({ units, levels: allLevels, storage: memory(), ...options });
  p.chooseStarter('charmander');
  for (const family of ['squirtle', 'pikachu', 'happiny']) {
    p.data.pokemon[family] = { level: 1, xp: 0, form: family, item: null, stars: 0 };
    p.data.team.push(family);
  }
  return p;
};
let passed = 0;
const test = (name, run) => {
  try { run(); passed++; } catch (error) { console.error(`FAILED: ${name}\n${error.message}`); process.exitCode = 1; }
};

test('a new save has coins, no Pokemon, and waits for a starter', () => {
  const p = createProfile({ units, levels, storage: memory() });
  assert.equal(p.data.coins, STARTING_COINS);
  assert.equal(p.data.starter, null);
  assert.deepEqual(p.owned(), []);
  assert.equal(p.chooseStarter('mewtwo'), false);
  assert.equal(p.chooseStarter(STARTERS[2]), true);
  assert.deepEqual(p.data.team, [STARTERS[2]]);
  assert.equal(p.chooseStarter(STARTERS[0]), false, 'only once');
});

test('finishing a level gives one egg; hatching it adds a Pokemon of that rarity', () => {
  const p = createProfile({ units, levels, storage: memory() });
  p.chooseStarter('charmander');
  const rewards = route1.zones.map((_, i) => p.rewardZone(route1, i, p.data.team));
  assert.equal(rewards.filter((r) => r.egg).length, 1);
  assert.equal(p.data.eggs.length, 1);
  const rarity = p.data.eggs[0].rarity;
  const got = p.hatch(0);
  assert.equal(units[got.family].rarity, rarity);
  assert.equal(got.isNew, got.family !== 'charmander');
  assert.equal(p.data.eggs.length, 0);
  assert.ok(p.data.pokemon[got.family]);
  assert.equal(p.hatch(0), null);
});

test('a duplicate gives a star and experience instead', () => {
  const p = createProfile({ units, levels, storage: memory(), random: () => 0.999 });
  p.chooseStarter('charmander');
  const epics = Object.values(units).filter((u) => u.playable && u.rarity === 'epic');
  for (const unit of epics) p.data.pokemon[unit.id] ??= { level: 1, xp: 0, form: unit.id, item: null, stars: 0 };
  p.data.eggs = [{ rarity: 'epic' }];
  const got = p.hatch(0);
  assert.equal(got.isNew, false);
  assert.equal(got.stars, 1);
  assert.equal(got.xp, EGGS.epic.xp);
});

test('egg odds improve with level and difficulty, with floors and a pity rule', () => {
  const [easy, , hard] = DIFFICULTIES;
  const sum = (odds) => Object.values(odds).reduce((a, b) => a + b, 0);
  assert.ok(Math.abs(sum(eggOdds(route1, easy)) - 1) < 1e-9);
  assert.ok(eggOdds(levels[40], easy).epic > eggOdds(route1, easy).epic);
  assert.ok(eggOdds(route1, hard).legendary > eggOdds(route1, easy).legendary);
  assert.equal(eggOdds(levels[3], easy).common, undefined, 'mini boss level');
  assert.equal(eggOdds(levels[7], easy).uncommon, undefined, 'last level of a big zone');
  const p = createProfile({ units, levels, storage: memory(), random: () => 0 });
  const eggs = Array.from({ length: HATCH.pity }, () => p.awardEgg(route1).rarity);
  assert.equal(eggs.at(-1), 'legendary');
  assert.ok(eggs.slice(0, -1).every((r) => r === 'common'));
});

test('every rarity has Pokemon, and all 151 are in some line', () => {
  const kanto = Object.values(units).filter((u) => u.dex <= '0151');
  assert.equal(kanto.length, 151);
  for (const unit of kanto) assert.ok(units[unit.family]?.playable, unit.id);
});

test('evolving needs the level; Eevee can choose', () => {
  const p = ready();
  assert.deepEqual(p.evolutions('machop'), [], 'not owned');
  assert.equal(p.evolution('machop'), null);
  assert.equal(p.evolve('charmander'), false);
  const before = p.battleStats('charmander').hp;
  p.addXp('charmander', 220); // levels 1 to 5
  assert.equal(p.evolve('charmander'), true);
  assert.equal(p.formOf('charmander').name, 'Charmeleon');
  assert.ok(p.battleStats('charmander').hp > before);
  p.data.pokemon.eevee = { level: 8, xp: 0, form: 'eevee', item: null, stars: 0 };
  assert.equal(p.evolutions('eevee').length, 3);
  assert.equal(p.evolve('eevee', 'flareon'), true);
  assert.equal(p.formOf('eevee').name, 'Flareon');
});

test('signature items only fit their own line, and one item has one holder', () => {
  const p = ready();
  p.data.items.lightBall = 1;
  p.data.items.muscleBand = 1;
  assert.equal(p.equip('squirtle', 'lightBall'), false);
  assert.equal(p.equip('pikachu', 'lightBall'), true);
  assert.equal(p.equip('squirtle', 'quickClaw'), false, 'not owned');
  p.equip('squirtle', 'muscleBand');
  p.equip('charmander', 'muscleBand');
  assert.equal(p.itemOf('squirtle'), null);
  assert.equal(p.holderOf('muscleBand'), 'charmander');
});

test('items and stars raise the stats they say', () => {
  const p = ready();
  const plain = p.battleStats('pikachu').power;
  p.data.items.lightBall = 1;
  p.equip('pikachu', 'lightBall');
  assert.ok(Math.abs(p.battleStats('pikachu').power / plain - 1.45) < 1e-9);
  p.data.items.lightBall = 2;
  assert.ok(Math.abs(p.battleStats('pikachu').power / plain - 1.54) < 1e-9);
  p.equip('pikachu', null);
  p.data.pokemon.pikachu.stars = 2;
  assert.ok(Math.abs(p.battleStats('pikachu').power / plain - 1.1) < 1e-9);
});

test('boxes cost coins, add stars, and refund at five stars', () => {
  const p = ready({ random: () => 0 });
  p.data.coins = 1000;
  const first = p.openBox('poke');
  assert.equal(first.rarity, 'common');
  assert.equal(p.data.coins, 900);
  for (let i = 0; i < 4; i++) p.openBox('poke');
  assert.equal(p.data.items[first.item], 5);
  const sixth = p.openBox('poke');
  assert.ok(sixth.refund > 0);
  assert.equal(p.data.coins, 1000 - 600 + sixth.refund);
  p.data.coins = 0;
  assert.equal(p.openBox('poke'), null);
});

test('the box pity rule guarantees a legendary', () => {
  const p = ready({ random: () => 0 });
  const master = BOXES.find((b) => b.id === 'master');
  p.data.coins = master.price * master.pity;
  const pulls = Array.from({ length: master.pity }, () => p.openBox('master').rarity);
  assert.equal(pulls.at(-1), 'legendary');
  assert.ok(pulls.slice(0, -1).every((r) => r === 'rare'));
});

test('levels and difficulties open in order, across big zones', () => {
  const p = ready();
  const [first, second] = levels;
  assert.equal(p.unlocked(levels, first.id), true);
  assert.equal(p.unlocked(levels, second.id), false);
  first.zones.forEach((_, i) => p.rewardZone(first, i, p.data.team, 'easy'));
  assert.equal(p.unlocked(levels, second.id), true);
  assert.equal(p.unlocked(levels, first.id, 'medium'), true);
  assert.equal(p.unlocked(levels, first.id, 'hard'), false);
  const nextArea = levels[8];
  assert.equal(p.unlocked(levels, nextArea.id), false);
  p.data.cleared[`${levels[7].id}:easy`] = 1;
  assert.equal(p.unlocked(levels, nextArea.id), true);
});

test('harder difficulties and later areas pay more, each with its own first-clear bonus', () => {
  const [easy, , hard] = DIFFICULTIES;
  assert.ok(zonePay(route1, 0, hard).coins > zonePay(route1, 0, easy).coins);
  assert.ok(zonePay(levels[16], 3, easy).xp > zonePay(route1, 3, easy).xp);
  const p = ready();
  const finish = (d) => route1.zones.map((_, i) => p.rewardZone(route1, i, p.data.team, d)).at(-1).firstClear;
  assert.equal(finish('easy'), true);
  assert.equal(finish('medium'), true);
  assert.equal(finish('easy'), false);
});

test('old saves keep progress; a save with none starts with a starter', () => {
  const untouched = memory();
  untouched.setItem(SAVE_KEY, JSON.stringify({ coins: 77, team: ['squirtle'], pokemon: { squirtle: { level: 1 } }, cleared: {} }));
  const fresh = createProfile({ units, levels, storage: untouched });
  assert.equal(fresh.data.starter, null);
  assert.equal(fresh.data.coins, 77);

  const played = memory();
  played.setItem(SAVE_KEY, JSON.stringify({ team: ['squirtle', 'pikachu'], pokemon: { squirtle: { level: 6 }, pikachu: { level: 3 }, machop: { level: 1 } }, cleared: { 'route1:easy': 1 } }));
  const kept = createProfile({ units, levels, storage: played });
  assert.equal(kept.data.starter, 'squirtle');
  assert.deepEqual(kept.data.team, ['squirtle', 'pikachu']);
  assert.equal(kept.owned().includes('machop'), false);
  assert.equal(kept.timesCleared('route1-8'), 1);
});

test('the save survives a reload and ignores things that no longer exist', () => {
  const storage = memory();
  const p = createProfile({ units, levels, storage });
  p.chooseStarter('pikachu');
  p.data.coins = 42;
  p.save();
  assert.equal(createProfile({ units, levels, storage }).data.coins, 42);
  storage.setItem(SAVE_KEY, JSON.stringify({ starter: 'gone', team: ['gone'], items: { gone: 1 }, eggs: [{ rarity: 'gone' }], pokemon: { squirtle: { form: 'pidgey', item: 'gone' } } }));
  const q = createProfile({ units, levels, storage });
  assert.equal(q.formOf('squirtle').name, 'Squirtle');
  assert.equal(q.itemOf('squirtle'), null);
  assert.deepEqual(q.data.team, ['squirtle']);
  assert.deepEqual(q.data.eggs, []);
  storage.setItem(SAVE_KEY, 'not json');
  assert.equal(createProfile({ units, levels, storage }).data.coins, STARTING_COINS);
});

test('moves open with levels and TMs, and can be swapped', () => {
  const p = ready();
  const before = p.movesOf('squirtle');
  assert.deepEqual(before, units.squirtle.skills);
  const locked = p.moveList('squirtle').find((m) => !m.unlocked && m.level);
  assert.equal(p.setMove('squirtle', 0, locked.move), false);
  p.data.pokemon.squirtle.level = locked.level;
  assert.equal(p.setMove('squirtle', 0, locked.move), true);
  assert.equal(p.movesOf('squirtle')[0], locked.move);
  assert.equal(p.battleStats('squirtle').skills[0], locked.move);
  // choosing a move already equipped swaps the two slots
  const [first, second] = p.movesOf('squirtle');
  p.setMove('squirtle', 0, second);
  assert.deepEqual(p.movesOf('squirtle').slice(0, 2), [second, first]);
  assert.equal(new Set(p.movesOf('squirtle')).size, 3);
});

test('a TM is bought once and only fits Pokemon able to learn it', () => {
  const p = ready();
  p.data.coins = 1000;
  assert.equal(p.moveList('charmander').some((m) => m.move === 'surf'), false);
  assert.equal(p.buyTM('surf'), true);
  assert.equal(p.buyTM('surf'), false);
  assert.equal(p.data.coins, 400);
  assert.equal(p.setMove('charmander', 0, 'surf'), false, 'a Fire type cannot surf');
  assert.equal(p.setMove('squirtle', 0, 'surf'), true);
});

test('the shop sells Pokemon you lack and restocks after a level', () => {
  const p = ready();
  const offers = p.shelf();
  assert.equal(offers.length, 6);
  assert.equal(new Set(offers.map((o) => o.family)).size, 6);
  assert.ok(offers.every((o) => !p.data.pokemon[o.family]));
  p.data.coins = 0;
  assert.equal(p.buyPokemon(offers[0].family), false);
  p.data.coins = offers[0].price;
  assert.equal(p.buyPokemon(offers[0].family), true);
  assert.equal(p.data.coins, 0);
  assert.ok(p.data.pokemon[offers[0].family]);
  assert.equal(p.shelf().length, 5);
  route1.zones.forEach((_, i) => p.rewardZone(route1, i, p.data.team));
  assert.equal(p.shelf().length, 6);
});

if (!process.exitCode) console.log(`OK: ${passed} save tests passed`);
