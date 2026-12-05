// Tests the save logic: levels, evolution, items and boxes. Run with: npm test
import assert from 'node:assert/strict';
import { basicOf, learnset, signatureOf, roleOf } from '../src/content/learnsets.js';
import { MOVES } from '../src/content/moves.js';
import { createProfile, SAVE_KEY } from '../src/profile.js';
import { ITEMS } from '../src/content/items.js';
import { BOXES, DIFFICULTIES, EGGS, EGG_CONTENTS, HATCH, STARTERS, STARTING_COINS, eggOdds, zonePay, GROWTH } from '../src/content/battle.js';
import { SUPPLIES, RARITIES } from '../src/content/items.js';
import { loadLevels, loadUnits } from './content.mjs';
import { createTerrain, footprint, overlaps } from '../src/terrain.js';
import { THEMES, LAYOUTS, SQUARE } from '../src/content/themes.js';
import { SCENES, sceneLayout, practiceLayout, isStructure } from '../src/content/scenes.js';
import { SHAPES, PORT_SHAPES, OPPOSITE, along, teamSpot } from '../src/content/routes.js';
import { DECOR, shapeOf } from '../src/content/decor.js';
import { FORMATION } from '../src/content/battle.js';
import { BOUNDS } from '../src/bounds.js';
import { homesFor, poolKit, wadesOf, DWELLERS } from '../src/content/habitats.js';
import { enemyEntry, ENEMIES } from '../src/content/enemies.js';
import { CANDIES, denLevels } from '../src/content/candy.js';
import { loadCampaign } from './content.mjs';
import { attackFactor, guardFactor } from '../src/content/stats.js';
import { PERKS } from '../src/content/classes.js';
import { PROLOGUE, SCENES as STORY } from '../src/content/story.js';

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
  const got = p.hatch(0);
  assert.equal(units[got.family].rarity, got.got);
  assert.equal(got.isNew, got.family !== 'charmander');
  assert.equal(p.data.eggs.length, 0);
  assert.ok(p.data.pokemon[got.family]);
  assert.equal(p.hatch(0), null);
});

test('a duplicate gives a star and experience instead', () => {
  // first roll picks the Pokemon rarity (an epic one), the next picks which
  let calls = 0;
  const p = createProfile({ units, levels, storage: memory(), random: () => (calls++ % 2 === 0 ? 0.5 : 0.999) });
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
  p.data.eggsGiven = 5; // the first egg of a game is a healer; this is about later ones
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
  p.addXp('charmander', 1640); // just short of level 16
  assert.equal(p.evolve('charmander'), false);
  p.addXp('charmander', 10);
  assert.equal(p.evolve('charmander'), true);
  assert.equal(p.formOf('charmander').name, 'Charmeleon');
  assert.ok(p.battleStats('charmander').hp > before);
  p.data.pokemon.eevee = { level: 22, xp: 0, form: 'eevee', item: null, stars: 0 };
  assert.equal(p.evolutions('eevee').length, 5);
  assert.equal(p.evolve('eevee', 'flareon'), true);
  assert.equal(p.formOf('eevee').name, 'Flareon');
});

test('evolutions happen at the levels of the games', () => {
  const at = (id) => [units[id].evolvesTo].flat()[0].level;
  assert.equal(at('charmander'), 16);
  assert.equal(at('charmeleon'), 36);
  assert.equal(at('bulbasaur'), 16);
  assert.equal(at('squirtle'), 16);
  assert.equal(at('magikarp'), 20);
  assert.equal(at('dragonair'), 55);
  for (const unit of Object.values(units)) for (const next of [unit.evolvesTo ?? []].flat()) assert.ok(next.level <= GROWTH.maxLevel, `${unit.id} can be reached`);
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

test('a young Pokemon has weak moves of its own, and learns the rest at the levels of the games', () => {
  const p = ready();
  assert.deepEqual(p.movesOf('squirtle'), ['followMe', 'bubble', 'waterGun'], 'a tank draws enemies, plus two weak attacks');
  assert.equal(p.battleStats('squirtle').basic, 'tackle');
  p.data.pokemon.squirtle.level = 7;
  assert.deepEqual(p.movesOf('squirtle'), ['followMe', 'bubble', 'waterGun'], 'the role move, then attacks first');
  assert.deepEqual(p.movesOf('charmander'), ['ember', 'metalClaw', 'growl']);
  const flame = p.moveList('charmander').find((m) => m.move === 'flamethrower');
  assert.equal(flame.level, 31);
  assert.equal(flame.unlocked, false);
  assert.equal(p.battleStats('charmander').upcoming[0].move, 'nastyPlot');
  assert.equal(p.moveList('charmander').some((m) => m.move === 'scratch'), false, 'the repeating attack is not a skill');
});

test('every Pokemon has a move to use from level 1', () => {
  for (const unit of Object.values(units)) {
    const { from } = basicOf(unit);
    const early = learnset(unit).filter((entry) => entry.level <= 1 && entry.move !== from);
    assert.ok(early.length > 0, `${unit.id} has nothing but its repeating attack`);
  }
});

test('known moves fill the slots and can be swapped', () => {
  const p = ready();
  const locked = p.moveList('squirtle').find((m) => !m.unlocked && m.level);
  assert.equal(p.setMove('squirtle', 0, locked.move), false);
  p.data.pokemon.squirtle.level = 20;
  assert.equal(p.movesOf('squirtle').length, 3);
  assert.equal(p.setMove('squirtle', 0, 'withdraw'), true);
  assert.equal(p.movesOf('squirtle')[0], 'withdraw');
  assert.equal(p.battleStats('squirtle').skills[0], 'withdraw');
  // choosing a move already equipped swaps the two slots
  const [first, second] = p.movesOf('squirtle');
  p.setMove('squirtle', 0, second);
  assert.deepEqual(p.movesOf('squirtle').slice(0, 2), [second, first]);
  assert.equal(new Set(p.movesOf('squirtle')).size, 3);
});

test('every Pokemon has a repeating attack that does damage', () => {
  for (const unit of Object.values(units)) {
    const { basic } = basicOf(unit);
    assert.ok(MOVES[basic].power > 0, `${unit.id}: ${basic}`);
    assert.ok(MOVES[basic].cooldown <= 3, `${unit.id}: ${basic} is too slow to repeat`);
  }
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

test('the first egg of a new game always holds a healer, later eggs do not have to', () => {
  for (let i = 0; i < 40; i++) {
    const p = createProfile({ units, levels, storage: memory() });
    p.chooseStarter('charmander');
    route1.zones.forEach((_, z) => p.rewardZone(route1, z, p.data.team));
    assert.equal(p.data.eggs[0].guarantee, 'healer');
    const got = p.hatch(0);
    assert.ok(units[got.family].healer, `${got.family} is a healer`);
    assert.ok(!['legendary', 'mythical'].includes(units[got.family].rarity));
    second.zones.forEach((_, z) => p.rewardZone(second, z, p.data.team));
    assert.equal(p.data.eggs[0].guarantee, undefined);
  }
  // an old save that already cleared levels does not get the gift
  const old = createProfile({ units, levels, storage: memory() });
  old.chooseStarter('charmander');
  old.data.cleared = { 'route1-1:easy': 1 };
  old.save();
  const again = createProfile({ units, levels, storage: { getItem: () => JSON.stringify((() => { const d = { ...old.data }; delete d.eggsGiven; return d; })()), setItem() {} } });
  assert.equal(again.data.eggsGiven, 1);
});

test('what hatches follows the egg contents table', () => {
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (const [egg, odds] of Object.entries(EGG_CONTENTS)) {
    const counts = {};
    const n = 3000;
    for (let i = 0; i < n; i++) {
      const p = createProfile({ units, levels, storage: memory(), random });
      p.chooseStarter('charmander');
      p.data.eggsGiven = 5;
      p.data.eggs.push({ rarity: egg });
      const got = p.hatch(0);
      counts[got.got] = (counts[got.got] ?? 0) + 1;
    }
    for (const [rarity, chance] of Object.entries(odds)) {
      const seen = (counts[rarity] ?? 0) / n;
      assert.ok(Math.abs(seen - chance) < 0.04, `${egg} egg: ${rarity} came ${(seen * 100).toFixed(1)}% of the time, expected ${chance * 100}%`);
    }
  }
  assert.ok(EGG_CONTENTS.common.common === 0.7, 'common eggs are 70% common Pokemon');
});

test('supplies are bought, used, found and sold', () => {
  const p = ready();
  assert.equal(p.supplyCount('potion'), 5, 'a new save starts with a few');
  p.data.supplies.potion = 3;
  p.data.coins = 100;
  assert.equal(p.buySupply('superPotion', 2), false, 'not enough coins');
  assert.equal(p.buySupply('potion', 2), true);
  assert.equal(p.data.coins, 100 - 2 * SUPPLIES.potion.price);
  assert.equal(p.supplyCount('potion'), 5);
  assert.equal(p.useSupply('potion'), true);
  assert.equal(p.supplyCount('potion'), 4);
  assert.equal(p.useSupply('revive'), false);
  p.addSupply('revive');
  assert.equal(p.useSupply('revive'), true);
  const coins = p.data.coins;
  assert.equal(p.sellSupply('potion', 2), 2 * SUPPLIES.potion.sell);
  assert.equal(p.data.coins, coins + 2 * SUPPLIES.potion.sell);
  assert.equal(p.sellSupply('potion', 5), false, 'cannot sell more than you have');
});

test('selling a held item gives coins and frees its holder at the last star', () => {
  const p = ready();
  p.data.items.oranBerry = 2;
  p.equip('charmander', 'oranBerry');
  const price = RARITIES[ITEMS.oranBerry.rarity].sell;
  const coins = p.data.coins;
  assert.equal(p.sellItem('oranBerry'), price);
  assert.equal(p.data.items.oranBerry, 1);
  assert.equal(p.data.pokemon.charmander.item, 'oranBerry', 'still holds it while a star is left');
  assert.equal(p.sellItem('oranBerry'), price);
  assert.equal(p.data.items.oranBerry, undefined);
  assert.equal(p.data.pokemon.charmander.item, null);
  assert.equal(p.data.coins, coins + 2 * price);
  assert.equal(p.sellItem('oranBerry'), false);
});

test('a new player gets the tutorial; anyone with a Pokemon from before does not', () => {
  const storage = memory();
  const p = createProfile({ units, levels, storage });
  assert.equal(p.data.tutorialDone, false);
  p.chooseStarter('charmander');
  assert.equal(createProfile({ units, levels, storage }).data.tutorialDone, false, 'still owed after quitting early');
  p.finishTutorial();
  assert.equal(createProfile({ units, levels, storage }).data.tutorialDone, true);

  const old = memory();
  const { tutorialDone, ...before } = p.data;
  old.setItem(SAVE_KEY, JSON.stringify(before));
  assert.equal(createProfile({ units, levels, storage: old }).data.tutorialDone, true);
});

test('nothing in a battlefield stands on another thing, a cliff, a ramp or a pond', () => {
  for (const [look, theme] of Object.entries(THEMES)) {
    LAYOUTS.forEach((layout, n) => {
      const where = `${look}, shape ${n + 1}`;
      const terrain = createTerrain(theme, layout);
      const things = [
        ...terrain.blocks.map(([x, z]) => footprint(x, z, [[0]])),
        ...terrain.trees.map((tree) => footprint(tree.x, tree.z + 0.2, theme.wall.rows)),
        ...(terrain.sign ? [footprint(...terrain.sign, theme.sign)] : []),
      ];
      things.forEach((a, i) => {
        assert.ok(!things.some((b, j) => j > i && overlaps(a, b)), `${where}: two things overlap`);
        assert.ok(!terrain.edges.some((e) => overlaps(a, e)), `${where}: something sits on an edge`);
      });
      const wanted = theme.breakables ? layout.blocks.length : 0;
      assert.equal(terrain.blocks.length, wanted, `${where}: a rock or bush found no room`);
    });
  }
});

test('every road of every field can be walked from where the team stands', () => {
  const walk = { mode: 'walk' };
  const areas = new Map(levels.map((level) => [level.areaId, level.look]));
  assert.deepEqual([...areas.keys()].sort(), Object.keys(SCENES).sort(), 'one scene per big zone');
  for (const [name, { map }] of Object.entries({ ...SHAPES, ...PORT_SHAPES })) {
    assert.equal(map.length, 10, `${name} has 10 rows`);
    map.forEach((row) => assert.equal(row.length, 16, `${name}: "${row}" is 16 squares`));
  }
  const problems = [];
  for (const [id, look] of areas) {
    const theme = THEMES[look];
    for (const name of [SCENES[id].solid, ...SCENES[id].behind.flat().map(([thing]) => thing)]) assert.ok(DECOR[name], `${id}: no decor called ${name}`);
    for (const step of [0, 1, 2, 3, 4, 5, 6, 7]) {
      for (let zone = 0; zone < 4; zone++) {
        const where = `${id}, level step ${step}, zone ${zone + 1}`;
        const layout = sceneLayout(id, zone, step);
        const terrain = createTerrain(theme, layout);
        terrain.setBlockers(terrain.blocks.map(([x, z]) => ({ x, z, radius: 0.5 })));
        const stands = (x, z) => { const k = terrain.cellAt(x, z); return !k.blocked && !k.liquid; };
        FORMATION.forEach((_, i) => {
          const [x, z] = teamSpot(layout.openings[layout.entry], i);
          if (!stands(x, z)) problems.push(`${where}: team place ${i + 1} is blocked`);
          // enemies walk in by the other roads: the team must be able to reach every mouth
          for (const [side, opening] of Object.entries(layout.openings)) {
            const mouth = along(opening, 0.8);
            const way = terrain.path(walk, { x, z }, mouth);
            const end = way.at(-1) ?? { x, z };
            if (Math.hypot(end.x - mouth.x, end.z - mouth.z) > 1) problems.push(`${where}: place ${i + 1} cannot reach the ${side} road`);
          }
        });
        // nothing stands on a road once it has left the field, and no sea covers it
        for (const opening of Object.values(layout.openings)) {
          for (let d = 1; d <= 6; d++) {
            const { x, z } = along(opening, -d);
            if (terrain.seaAt(x, z)) problems.push(`${where}: the ${opening.side} road runs into the sea`);
            if (terrain.behind.some((b) => Math.abs(b.x - x) < (b.rows[0].length * SQUARE) / 2 && z > b.z - 1 && z < b.z + 0.3)) problems.push(`${where}: something stands on the ${opening.side} road`);
          }
        }
        if (terrain.blocks.length < layout.blocks.length) problems.push(`${where}: a rock found no room`);
        if (terrain.solids.length < layout.solids.length) problems.push(`${where}: ${layout.solids.length - terrain.solids.length} ${SCENES[id].solid} found no room`);
        if (terrain.trees.length < layout.trees.length && theme.trees !== false) problems.push(`${where}: ${layout.trees.length - terrain.trees.length} trees of ${layout.trees.length} found no room`);
      }
    }
  }
  assert.deepEqual([...new Set(problems)], []);
});

test('the tutorial and training fields have their road in from the left', () => {
  for (const [look, areaId] of new Map(levels.map((level) => [level.look, level.areaId]).reverse())) {
    const layout = practiceLayout(areaId);
    assert.ok(layout, `${look}: no practice field`);
    assert.equal(layout.entry, 'W', look);
    assert.ok(layout.openings.E, look);
  }
});

test('a level is one route: you come in opposite where you left, and never go straight back', () => {
  for (const id of Object.keys(SCENES)) {
    for (let step = 0; step < 8; step++) {
      const places = [0, 1, 2, 3].map((zone) => sceneLayout(id, zone, step));
      places.forEach((place, i) => {
        const where = `${id}, level step ${step}, zone ${i + 1}`;
        assert.ok(place.openings[place.entry], `${where}: no way in`);
        assert.equal(Boolean(place.exit), i < 3, `${where}: only the last place has no way on`);
        if (place.exit) assert.ok(place.openings[place.exit] && place.exit !== place.entry, `${where}: no way on`);
        assert.ok(Object.keys(place.openings).length > 1, `${where}: no road for enemies`);
        if (i) assert.equal(place.entry, OPPOSITE[places[i - 1].exit], where);
      });
    }
  }
  const turns = new Set(Array.from({ length: 8 }, (_, step) => sceneLayout('route1', 0, step).exit));
  assert.ok(turns.size >= 3, 'levels do not all set off the same way');
});

test('every sprite keeps to its own box, and none stands over a building', () => {
  const areas = new Map(levels.map((level) => [level.areaId, level.look]));
  const problems = [];
  for (const [id, look] of areas) {
    for (let step = 0; step < 8; step++) {
      for (let zone = 0; zone < 4; zone++) {
        const layout = sceneLayout(id, zone, step);
        const terrain = createTerrain(THEMES[look], layout);
        const where = `${id}, level step ${step}, zone ${zone + 1}`;
        terrain.boxes.forEach((a, i) => {
          if (terrain.boxes.some((b, j) => j > i && overlaps(a, b))) problems.push(`${where}: two boxes overlap (${a.kind})`);
        });
        const wanted = layout.behind.filter((thing) => DECOR[thing.name].rows?.length > 2 || DECOR[thing.name].size?.[1] > 2);
        for (const thing of wanted) if (!terrain.behind.some((b) => b.name === thing.name)) problems.push(`${where}: the ${thing.name} found no room`);
      }
    }
  }
  assert.deepEqual([...new Set(problems)], []);
});

test('houses keep well back from roads and ledge ends, and boats float', () => {
  const problems = [];
  for (const [id, look] of new Map(levels.map((level) => [level.areaId, level.look]))) {
    for (let step = 0; step < 8; step++) {
      for (let zone = 0; zone < 4; zone++) {
        const where = `${id}, level step ${step}, zone ${zone + 1}`;
        const layout = sceneLayout(id, zone, step);
        const terrain = createTerrain(THEMES[look], layout);
        const built = terrain.behind.filter((thing) => isStructure(thing.name) && !thing.afloat);
        for (const thing of built) {
          const half = (thing.rows[0].length * SQUARE) / 2;
          const north = layout.openings.N;
          if (north && Math.abs(thing.x - north.x) < half + north.half + 0.8) problems.push(`${where}: the ${thing.name} crowds the top road`);
          for (const ledge of terrain.terraces) {
            for (const end of [ledge.x0, ledge.x1]) if (Math.abs(thing.x - end) < half + 0.6) problems.push(`${where}: the ${thing.name} leans over the end of a ledge`);
          }
          // no tall grass right in front of it
          const near = layout.patches.some((p) => p.x0 < thing.x + half && p.x1 > thing.x - half && p.z0 < thing.z + 1.5);
          if (near) problems.push(`${where}: grass against the ${thing.name}`);
          if (layout.pools.some((p) => p.x0 < thing.x + half - 0.6 && p.x1 > thing.x - half + 0.6 && p.z0 < thing.z + 1)) problems.push(`${where}: a pool at the door of the ${thing.name}`);
        }
        const lone = layout.picture.some((row, j) => [...row].some((ch, i) => ch === 'g' && layout.picture[j - 1]?.[i] !== 'g' && layout.picture[j + 1]?.[i] !== 'g'));
        if (lone) problems.push(`${where}: a thin strip of grass`);
        for (const boat of terrain.fixed.filter((f) => DECOR[f.name].afloat)) {
          const half = (shapeOf(boat.name)[0].length * SQUARE) / 2 - 0.15;
          const dry = [-half, 0, half].some((dx) => !layout.pools.some((p) => boat.x + dx >= p.x0 && boat.x + dx <= p.x1 && boat.z >= p.z0 && boat.z <= p.z1));
          if (dry) problems.push(`${where}: a ${boat.name} is on dry stone`);
        }
      }
    }
  }
  assert.deepEqual([...new Set(problems)], []);
});

test('no building stands in the sea, and a ship floats on it', () => {
  const problems = [];
  for (const [id, look] of new Map(levels.map((level) => [level.areaId, level.look]))) {
    if (!THEMES[look].water) continue;
    for (let step = 0; step < 8; step++) {
      for (let zone = 0; zone < 4; zone++) {
        const terrain = createTerrain(THEMES[look], sceneLayout(id, zone, step));
        for (const thing of terrain.behind) {
          const half = (thing.rows[0].length * SQUARE) / 2;
          // under its feet, from end to end and a step out at each side
          const spots = [-half - 0.4, -half, 0, half, half + 0.4].flatMap((dx) => [[thing.x + dx, thing.z - 0.1], [thing.x + dx, thing.z - thing.rows.length * SQUARE]]);
          const wet = spots.filter(([x, z]) => terrain.seaAt(x, z)).length;
          if (thing.afloat ? !terrain.seaAt(thing.x, thing.z - 0.5) : wet) problems.push(`${id}, level step ${step}, zone ${zone + 1}: ${thing.name}`);
        }
      }
    }
  }
  assert.deepEqual([...new Set(problems)], []);
});

test('the eight levels of a big zone do not repeat their middle fields', () => {
  const seen = new Set();
  for (let step = 0; step < 8; step++) seen.add(JSON.stringify([...sceneLayout('route1', 1, step).paths]) + JSON.stringify(sceneLayout('route1', 1, step).patches));
  assert.ok(seen.size >= 7, `only ${seen.size} different fields`);
});

test('no tree of a wall stands where it would cover a ledge', () => {
  const rows = THEMES.route.wall.rows; // three squares tall
  const terrain = createTerrain(THEMES.route, { terraces: [{ x0: -9.6, x1: -1, z0: -9, z1: -3.2, ramps: [] }] });
  const ledge = terrain.terraces[0];
  for (const gap of [0, 1, 2, 3]) assert.equal(terrain.border(-12, ledge.z1 + gap, rows), false, `${gap} in front of the ledge`);
  assert.equal(terrain.border(-12, ledge.z1 + 4.5, rows), true, 'well clear in front');
  assert.equal(terrain.border(-12, ledge.z1 - 2, rows), true, 'up on the ledge');
});

test('dev mode opens every level and lends Pokemon, then takes them back', () => {
  const storage = memory();
  const p = createProfile({ units, levels, storage });
  p.chooseStarter('charmander');
  const last = levels.at(-1).id;
  assert.equal(p.unlocked(levels, last, 'hard'), false);
  assert.equal(p.lendAll(true), false, 'only in dev mode');
  p.setDev(true);
  assert.equal(p.unlocked(levels, last, 'hard'), true);
  p.lendAll(true);
  assert.ok(p.owned().length > 100);
  assert.equal(p.data.pokemon.mew.level, 50);
  assert.equal(Boolean(p.data.caught.mew), false, 'lent Pokemon are not caught');
  p.setTeam(['mew', 'charmander']);
  // still there after loading, and still not caught
  const again = createProfile({ units, levels, storage });
  assert.ok(again.data.pokemon.mew.dev);
  assert.equal(Boolean(again.data.caught.mew), false);
  again.setDev(false);
  assert.deepEqual(again.owned(), ['charmander']);
  assert.deepEqual(again.data.team, ['charmander']);
  assert.equal(again.unlocked(levels, last), false);
});

test('Johto opens when the last Kanto level has been cleared', () => {
  const p = createProfile({ units, levels, storage: memory() });
  p.chooseStarter('charmander');
  const first = levels.find((level) => level.region === 'Johto');
  assert.equal(first.id, 'route29-1');
  assert.equal(p.unlocked(levels, first.id), false);
  p.data.cleared[`${levels[levels.indexOf(first) - 1].id}:easy`] = 1;
  assert.equal(p.unlocked(levels, first.id), true);
});

test('Johto: cross-generation evolutions, and babies grow into the Kanto lines', () => {
  const p = createProfile({ units, levels, storage: memory() });
  p.chooseStarter('charmander');
  p.data.pokemon.zubat = { level: 36, xp: 0, form: 'golbat', item: null, stars: 0 };
  assert.equal(p.evolve('zubat'), true);
  assert.equal(p.formOf('zubat').name, 'Crobat');
  p.data.pokemon.pichu = { level: 22, xp: 0, form: 'pichu', item: null, stars: 0 };
  assert.equal(p.evolve('pichu'), true);
  assert.equal(p.evolve('pichu'), true);
  assert.equal(p.formOf('pichu').name, 'Raichu');
  p.save();
  assert.equal(p.battleStats('pichu').family, 'pichu');
});

test('a grown-up baby keeps its form after loading', () => {
  const storage = memory();
  const p = createProfile({ units, levels, storage });
  p.chooseStarter('charmander');
  p.data.pokemon.magby = { level: 30, xp: 0, form: 'magby', item: null, stars: 0 };
  p.evolve('magby');
  assert.equal(createProfile({ units, levels, storage }).formOf('magby').name, 'Magmar');
});

test('roles bring a signature move: tanks draw, assassins dash, attackers power up', () => {
  const sig = (id) => signatureOf(units[id]).map(([move]) => move);
  assert.equal(roleOf(units.blastoise), 'tank');
  assert.deepEqual(sig('squirtle'), ['followMe']);
  assert.deepEqual(sig('chikorita'), ['ragePowder']);
  assert.deepEqual(sig('scyther'), ['extremeSpeed']);
  assert.deepEqual(sig('gastly'), ['shadowSneak']);
  assert.deepEqual(sig('charmander'), ['nastyPlot']);
  for (const id of Object.keys(units)) for (const move of sig(id)) assert.ok(MOVES[move], `${id}: ${move}`);
  assert.equal(MOVES.shadowSneak.dash, true);
  assert.equal(MOVES.flamethrower.special, true);
  assert.equal(Boolean(MOVES.tackle.special), false);
});

test('water, lava and the air have their own dwellers, who fight from afar', () => {
  const defOf = (id) => units[id] ?? ENEMIES[id];
  for (const [areaId, list] of Object.entries(DWELLERS)) {
    const look = levels.find((l) => l.areaId === areaId).look;
    for (const id of list) {
      assert.ok(units[id], `${areaId}: no Pokemon called ${id}`);
      assert.ok(wadesOf(units[id]).includes(THEMES[look].pools), `${areaId}: ${id} cannot live in its ${THEMES[look].pools}`);
    }
  }
  const wave = ['growlithe', 'magmar', 'zubat', 'charmander'].map(enemyEntry);
  const homes = homesFor(wave, { defOf, liquid: 'lava', areaId: 'cinnabar-volcano', limit: 2 });
  assert.deepEqual(homes.map((h) => h.home), ['pool', 'pool', 'air', null], 'two lurk, the flier flies, the rest walk');
  // a wave with nobody for the pool lends it one of the zone's own, and stays the same size
  const dry = homesFor(['meowth', 'rattata'].map(enemyEntry), { defOf, liquid: 'water', areaId: 'mt-moon', limit: 1 });
  assert.equal(dry.length, 2);
  assert.equal(dry.filter((h) => h.home === 'pool').length, 1);
  // a boss stays on land
  assert.equal(homesFor([enemyEntry({ unit: 'magmar', boss: true })], { defOf, liquid: 'lava', areaId: 'cinnabar-volcano' })[0].home, null);
  for (const unit of Object.values(units)) {
    for (const liquid of wadesOf(unit)) {
      const kit = poolKit(unit, liquid);
      for (const id of [kit.basic, ...kit.skills]) assert.ok(['shot', 'line', 'blast', 'warned'].includes(MOVES[id].kind), `${unit.name} in ${liquid}: ${id} does not reach`);
    }
  }
});

test('a lurker never leaves its pool', () => {
  const layout = sceneLayout('cinnabar-volcano', 0, 0);
  const terrain = createTerrain(THEMES.volcano, layout);
  const spots = terrain.dwellSpots();
  assert.ok(spots.length, 'the first lava field has room in it');
  const way = { mode: 'dwell', wades: ['lava'], home: 'lava' };
  const reached = terrain.path(way, spots[0], { x: 0, z: 0 });
  for (const point of reached) assert.equal(terrain.cellAt(point.x, point.z).liquid, 'lava');
});

const dens = denLevels((await loadCampaign()).areas);

test('Candy Dens are playable levels that open as you clear levels', () => {
  const p = ready();
  for (const den of dens) {
    assert.ok(SCENES[den.areaId] && THEMES[den.look], `${den.name}: no scenery`);
    for (const raw of den.zones[0].enemies) assert.ok(units[enemyEntry(raw).unit], `${den.name}: no Pokemon ${enemyEntry(raw).unit}`);
    for (const kind of Object.keys(den.drop)) assert.ok(CANDIES[kind], `${den.name}: no candy ${kind}`);
  }
  assert.equal(p.denOpen(dens[0]), false, 'closed until a level is cleared');
  route1.zones.forEach((_, i) => p.rewardZone(route1, i, p.data.team));
  assert.equal(p.denOpen(dens[0]), true);
  assert.equal(p.denOpen(dens[3]), false);
});

test('winning a den pays candy, and candy levels up one Pokemon', () => {
  const p = ready();
  p.rewardDen(dens[0]);
  assert.equal(p.candyCount('s'), dens[0].drop.s);
  const before = p.data.pokemon.charmander.level;
  const ate = p.useCandy('charmander', 's', 3);
  assert.equal(ate.used, 3);
  assert.ok(p.data.pokemon.charmander.level > before);
  assert.equal(p.candyCount('s'), dens[0].drop.s - 3);
  assert.equal(p.data.pokemon.squirtle.level, 1, 'only the one that ate it');
  assert.equal(p.useCandy('charmander', 'xl'), null, 'none to eat');
  assert.equal(p.useCandy('charmander', 'cake'), null);
  p.data.pokemon.charmander.level = GROWTH.maxLevel;
  assert.equal(p.useCandy('charmander', 's'), null, 'nothing is wasted at the top level');
});

test('HP and strength follow the base stats of the games', () => {
  assert.ok(units.snorlax.hp > units.pikachu.hp * 2);
  assert.ok(units.machamp.power > units.magikarp.power * 2);
  assert.ok(units.machamp.power > units.pidgey.power);
  assert.ok(units.charmeleon.hp > units.charmander.hp && units.charmeleon.power > units.charmander.power);
  assert.ok(units.chansey.hp < units.snorlax.hp * 1.1, 'very high base HP counts for less');
  // a move on the weaker side hits for less, and high Defense takes less of a physical hit
  assert.ok(attackFactor(units.alakazam.dex, false) < attackFactor(units.alakazam.dex, true));
  assert.ok(guardFactor(units.onix.dex, false) < 0.8 && guardFactor(units.onix.dex, true) > 1.2);
});

test('roles change how much punishment a Pokemon stands', () => {
  assert.equal(roleOf(units.squirtle), 'tank');
  assert.equal(roleOf(units.pikachu), 'assassin');
  assert.ok(PERKS.tank.hp > 1.2 && PERKS.tank.taken < 1 && PERKS.tank.dealt < 1);
  assert.ok(PERKS.assassin.hp < 0.8 && PERKS.assassin.crit >= 0.15);
  assert.ok(units.squirtle.hp > units.pikachu.hp * 1.5);
});

test('every big zone has its scenes, and a scene is told once', () => {
  assert.ok(PROLOGUE.length);
  for (const area of new Set(levels.map((l) => l.areaId))) {
    assert.ok(STORY[area]?.intro.length && STORY[area]?.outro.length, area);
    for (const [speaker, text, unit] of [...STORY[area].intro, ...STORY[area].outro]) assert.ok(speaker && text && (!unit || units[unit]), `${area}: ${text}`);
  }
  const p = ready();
  assert.equal(p.hasSeen('prologue'), false);
  p.markSeen('prologue');
  assert.equal(p.hasSeen('prologue'), true);
});

if (!process.exitCode) console.log(`OK: ${passed} save tests passed`);
