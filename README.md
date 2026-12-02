# Pokemon Legend

A 2.5D battle game: the party combat of *Legend of Roland* with Pokémon sprites and scenery, in the browser.

> **This is a free fan game, made for fun.** It is not for sale and has no ads or donations, and it is not
> affiliated with, endorsed or sponsored by Nintendo, Game Freak, Creatures or The Pokémon Company.
> Pokémon and the names of Pokémon, moves and places are trademarks of their owners. No copyright or
> ownership is claimed over any of it: the Pokémon sprites, the map tiles and the item pictures are
> other people's work, credited in [`CREDITS.md`](CREDITS.md) and still under their own terms. Only the game
> code and its original drawings (menus, title scene, icons) are by the author. If you own something here
> and want it removed, open an issue and it will be taken down.

## Play

From the project folder (after `npm install` the first time):

```powershell
npm run play
```

Or double-click `Play Pokemon Legend.bat`. The first start after a change builds the game (a few
seconds), then it opens in its own window (Microsoft Edge) at http://localhost:5180. Close the window, or
press **Quit game** on the main menu, and the game server stops a few seconds later.

**Save file:** `save\save.json`, written as you play. `save\save.backup.json` is a copy of it from the
last time you started the game. To go back to that, close the game and copy the backup over `save.json`.
To keep your own backup, copy the `save` folder.

## Develop

`npm run dev` and open http://localhost:5173. It does not stop by itself (Ctrl+C), and it keeps progress
in the browser, **not** in `save\save.json`. To try it on a phone on the same Wi-Fi, use
`npm run dev -- --host` and open the "Network" address it prints (anyone on that network can then open it).

First time on another computer: `npm install`, then `npm run assets` if `public` is empty.

## Install on Windows

Double-click **Install on Windows.bat** (or run `powershell -File install\install-windows.ps1`). It puts
**Pokemon Legend** with its Poké Ball icon on the Desktop and in the Start menu. Opening it starts the game
with no black console window, in its own Edge window; closing that window stops everything. Your save stays
in `save\save.json`. To remove the shortcuts: `powershell -File install\install-windows.ps1 -Remove`.
If something does not start, the reason is in `.tmp\play.log`. The game files stay in this folder, so do
not move it without making the shortcuts again.

## Install on a phone

Not done yet; the plan for an Android app file is in `LOG.md` (waiting for the go-ahead to download the
Android build tools). The built game is a web app with a manifest, icons and an offline cache (used only when
it is hosted; with the play launcher the save is a file and no offline copy is made). A phone can install
it from the browser menu (Android: "Install app"; iPhone: Share, "Add to Home Screen") but only from an
https address, which means hosting the built `dist` folder somewhere. The art belongs to Nintendo and the
sprite artists, so that would put it on a public site; app stores are not an option.

## How much of the computer it uses

The game runs on one thread. In a fight it draws at most 60 frames a second even on a 120 or 144 Hz
screen, and only a few a second in a menu or when paused. It asks for the low-power graphics chip and at most
1.5 pixels per screen pixel. The first build after a change uses about 4 threads, not all of them (set
`POKEMON_THREADS` to change it); the Edge window's own helper processes are Edge's.

## How the game works

- **Start:** press **New game** on the main menu and pick Bulbasaur, Charmander, Squirtle or Pikachu; you
  go straight into level 1-1 with just that Pokémon. Enemies are weaker while your team is smaller than four.
- **Enemies:** machine Pokémon (Klink, Magnemite, Porygon, Golett and others). Small ones only use a
  slow, easy-to-see basic attack. Big ones add one skill, mini bosses two and bosses three. Every skill
  shows a red shape on the floor first (circle, ring, line or cone); whoever is still inside when it fills
  up is hit.
- **Abilities:** every Pokémon has one (Blaze, Static, Levitate, Intimidate, Sturdy and so on), shown on
  the Team screen.
- **Ground:** some fields have raised ledges. You can hop down a ledge but only climb up by its ramp;
  firing down from a ledge hits 15% harder. Pools of water (or lava) stop walkers; Flying Pokémon and
  those with Levitate float over, Water types swim (Fire types wade through lava).
- **Training ground:** on the main menu. Any of the 159 Pokémon at any level with any of its moves, against
  dummies that never fall; pick the dummies' types, see damage per second and every hit. Nothing is saved.
- **Eggs:** every cleared level gives one. Its rarity (Common, Uncommon, Rare, Epic, Legendary,
  Mythical) decides which Pokémon can hatch. Better eggs come from later levels and harder difficulties;
  level 4 of a big zone never gives Common, level 8 gives Rare or better, and 40 eggs without a
  Legendary guarantees one. A duplicate adds a star (+5% HP and attack) and experience.
- **151:** all of Kanto can be hatched, plus a few relatives (Happiny, Riolu, Ralts, Munchlax and so on).
- **Main menu:** a title screen with your team on it. Adventure, Team, Bag and Shop on the left; Pokédex,
  Eggs, Training, How to play and Erase save on the right.
- **Adventure:** a map of Kanto with eight big zones. Click one, then **Enter** (or click it again). Inside
  is a path of eight levels with arrows between them. Pick a level and a difficulty, then **Start**.
  Your team stands at the bottom left: click one of them, or **Team**, to change it and come back.
  The compass goes back to the world map, and Escape goes one screen back. Each big zone is a themed place with 8 levels, and
  each level is 4 zones you travel through (64 levels, 256 zones). Level 4 of each has a mini boss and
  level 8 the big zone's boss. Between zones the team rests a little, fainted Pokémon come back with a
  quarter of their HP, and you press **Go to next zone**.
- **Opening up:** clearing a level on Easy opens the next one, and the last level opens the next big
  zone. Every level has Easy, Medium and Hard; each harder one opens after clearing the one before.
- **Rewards:** each cleared zone pays coins and XP at once, so leaving or losing keeps them. Winning a
  level shows each reward as its own card: coins, first-clear bonus, coins from rocks, EXP, level-ups,
  the egg, a held item (30% chance, 60% on level 4, always on level 8; more on Medium and Hard) and what it
  opened up.
- **Evolution:** reach the level, then press Evolve on the Team screen.
- **Moves:** every Pokémon has a basic attack and three skills you choose. It learns more as it levels:
  on the Team screen click a slot (Q, W or E), then a move.
- **Shop:** Pokémon for coins (six on the shelf, changed after each cleared level or for 50 coins), TMs
  (buy once, any Pokémon able to learn it can use it) and item boxes.
- **Items:** one held item per Pokémon, four rarities, and one legendary signature item per line.
- **Boxes:** bought with coins earned in the game, never real money. The odds are shown on screen.
- **Saving:** automatic, into `save\save.json` (see Play). "Erase save" is on the main menu.

| Big zone | Boss (level 8) |
|---|---|
| 1 Route 1 | Magnezone |
| 2 Viridian Forest | Genesect |
| 3 Mt. Moon | Regirock |
| 4 Cerulean Cape | Iron Bundle |
| 5 Vermilion Harbor | Iron Hands |
| 6 Lavender Tower | Gholdengo |
| 7 Cinnabar Volcano | Iron Moth |
| 8 Victory Road | Registeel |

Types matter. Most machines are Steel or Electric: Fire, Fighting and Ground hit them hard. In Lavender
Tower, Normal attacks do nothing to the Ghost-type Golett line and Gholdengo.

## Controls in battle

- Drag a Pokémon (or its card) onto an enemy to attack: melee goes to it, ranged fires from a distance.
- Drag it onto the floor to move. With one selected, a click on an enemy or the floor does the same.
- A Pokémon with no order fights back at the first enemy that attacks it.
- **Healers** (Happiny line, Clefairy line, Jigglypuff line, Mew): drag one onto a friend or the friend's
  card and it keeps healing them, walking over if needed. Drag it onto an enemy to attack instead.
- Keys 1–4 select, Q W E use moves. An attack move with no target waits for you to click one (Esc or right-click cancels).
- Point at an enemy to see how well your attack works on it. Step out of red shapes before they fill.
- **Rocks, bushes and posts** can be attacked like an enemy. Breaking one gives a few coins and sometimes
  a potion. Pokémon walk round them.
- **Tall grass** half hides whoever stands in it: they take 20% less damage and walk a little slower.
  Fire moves burn it away.
- Potions: the flask button on each card. Space pauses; "Leave to menu" shows while paused.

## Add or change things

Everything you would tweak is in `src/content`.

| Want to | Do this |
|---|---|
| Change a Pokémon's HP, speed, types, moves or evolution level | Edit its file in `units/` |
| Add a Pokémon | Add unit file(s), run `npm run assets`, and give a new team line a signature item |
| Add or rebalance a move | Edit `moves.js`, then give its id to a unit |
| Change which moves a Pokémon can learn | Add `learn: [['hydroPump', 8]]` to its unit file, or edit `learnsets.js` |
| Add or reprice a TM | Edit `tms.js` |
| Shop prices and shelf size | `POKEMON_SHOP` in `battle.js` |
| Breakable objects, grass strength, loot | `BREAKABLES`, `GRASS` and `LOOT` in `themes.js` |
| Move a big zone on the map | Its `map: [x, y]` in `areas/` |
| Change how a move looks | Its `fx` in `moves.js`, using effects named in `fx.js` |
| Change how the body moves | Its `motion` in `moves.js`, from `motions.js` |
| Add an item | Add a line to `items.js` |
| Difficulty, egg odds, starters, pay, XP, item drops, boxes, potions, melee distance | Edit `battle.js` |
| Change an enemy, or which enemies a big zone uses | `enemies.js` (`ENEMIES`, `ROLES`, `AREA_ROBOTS`) |
| Give a Pokémon another ability | `ability: 'levitate'` in its unit file, or `ABILITY_OF` in `abilities.js` |
| Where grass, ledges, ponds, trees and rocks go | `LAYOUTS` in `themes.js`, counted in map squares (column -8 to 7, row -5 to 4) |
| Ledge height and colour, ponds on or off | `ledgeHeight`, `cliff` and `pools` in a theme (`themes.js`) |
| Change a level or add a big zone | Edit or copy a file in `areas/` (`order` places it; strength rises with the order and level). Enemies are names from `enemies.js`; `{ unit: 'klang', role: 'mini' }` makes a mini boss, `{ unit, boss: true }` the boss |
| Add scenery | Copy a theme in `themes.js` and use its name as a big zone's `look` |

Every Pokémon is one file per form (the file name is its id):

```js
export default {
  dex: '0004',              // 4-digit Pokédex number, decides which sprites are downloaded
  name: 'Charmander',
  types: ['fire'],
  family: 'charmander',     // the first form's id; level, item and team slot belong to it
  playable: true,           // first form only: can hatch from an egg
  rarity: 'epic',           // of that egg
  color: '#ff8a3d',
  evolvesTo: { unit: 'charmeleon', level: 5 }, // leave out on the last form
  hp: 280,
  speed: 3.2,
  power: 0.72,              // attack and healing multiplier
  basic: 'scratch',         // attack it repeats; range above 1.5 makes it "Ranged"
  skills: ['ember', 'metalClaw', 'dragonClaw'], // the three it starts with
};
```

A healer adds `healer: 'softHeal'`. A Pokémon with several evolutions lists them in `evolvesTo`.
Optional: `ability` (an id from `abilities.js`) and `moves` (`walk`, `swim`, `hover` or `fly`); without them
the ability comes from its line or type, and Flying types fly, Levitate floats and Water types swim.

After changing content:

```powershell
npm run assets
```

```powershell
npm run check
```

```powershell
npm test
```

`check` names any typo, missing picture or unknown id. `test` covers levels, evolution, items, boxes,
unlocking and saving.

## Battle rules

- All 18 types: super effective (×2, ×4), not very effective (×½, ×¼) and no effect.
- Critical hits (1 in 16, 1.5× damage).
- Statuses: burn and poison drain HP; paralysis and slow halve speed; freeze and sleep stop the target
  (a hit wakes a sleeper). Bosses shake off sleep and freeze sooner.

## Code

| File | What it holds |
|---|---|
| `src/game.js` | Movement, body motions, combat, abilities, enemies, warned skills, zones and training |
| `src/terrain.js`, `src/bounds.js` | Ledges, ramps, pools, who may go where, and finding a way round them |
| `src/training.js` | The training ground's damage panel |
| `src/effects.js` | Plays the move effects |
| `src/arena.js`, `src/tiles.js` | Scenery from map tiles: ledges, pools, swaying grass, trees, and the camera |
| `src/profile.js` | Starter, eggs, levels, evolution, items, unlocking and the save |
| `src/menu.js` | Menu screens and their clicks |
| `src/screens.js`, `src/screens.css` | Main menu, Kanto map and level path |
| `src/worldmap.js`, `src/titleart.js`, `src/buddy.js` | Their pictures and the small animated Pokémon |
| `src/style.css`, `src/menus.css` | The look of every screen (colours and card style at the top of `style.css`), battle HUD, menus |
| `src/ui.js`, `src/icons.js`, `src/orders.js` | Battle HUD |
| `src/sprites.js` | Loading and animating the Pokémon sprite sheets |
| `tools/`, `src/launcher.js` | The play launcher and file save, picture downloads, content check, save tests, app icons |
| `public/sw.js`, `public/manifest.webmanifest`, `public/icons/` | Installable app: offline files, name, icons |
