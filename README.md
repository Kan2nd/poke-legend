# Pokemon Legend

A 2.5D battle game: the party combat of *Legend of Roland* with Pokémon sprites and scenery, in the browser.

> **This is a free fan game, made for fun.** It is not for sale and has no ads or donations, and it is not
> affiliated with, endorsed or sponsored by Nintendo, Game Freak, Creatures or The Pokémon Company.
> Pokémon and the names of Pokémon, moves and places are trademarks of their owners. No copyright or
> ownership is claimed over any of it: the Pokémon sprites, move effects, map tiles, sounds and item
> pictures are other people's work (Route 29's village scenery is *Serene Village* by LimeZu, CC BY 4.0).
> Everything used is credited in [`CREDITS.md`](CREDITS.md) and still under its own terms. Only the game
> code and its original drawings (menus, title scene, icons) are by the author. If you own something here
> and want it removed, open an issue and it will be taken down.

## Screenshots

| | |
|---|---|
| ![The main menu: Celadon after rain, with the team on the pavement](docs/screenshots/title-celadon.png) | ![The main menu: a campfire on Route 1](docs/screenshots/title-campfire.png) |
| The main menu changes between four night scenes your own team stands in | A campfire on Route 1, with an Oddish, a Hoothoot and a Sentret come to watch |
| ![A Hard battle at Lavender: night sky, the tower, grown foes](docs/screenshots/battle-lavender.png) | ![A battle at Olivine Harbor at sunset](docs/screenshots/battle-olivine.png) |
| Lavender on Hard: the wild Zubat has grown into a Crobat | Olivine Harbor at sunset, the lighthouse sweeping the sea |

![A battle on Route 29, New Bark's turbines turning on the hills](docs/screenshots/battle-route29.png)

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

First time on another computer: `npm install`, then `npm run assets` if `public` is empty, and
`node tools/fetch-sounds.mjs` if `public/sounds` is.

http://localhost:5173/sprites.html shows every piece of scenery on its own with its box: look there before
using a new one. In a battle under `npm run dev`, press B to draw each thing's box on the field.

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

- **Start:** press **New game** on the main menu and pick Bulbasaur, Charmander, Squirtle or Pikachu.
  Enemies are weaker while your team is smaller than four.
- **Tutorial:** before your first level, a short scene with Prof. Oak and a practice battle teach attacking,
  moves, tall grass, breakable scenery, potions and red zones. Your Pokémon cannot faint in it, potions are
  free and it changes nothing in the save. You can skip it, or play it again from **How to play**. Then
  level 1-1 starts. A save that already has a Pokémon counts as having seen it.
- **Enemies:** normal wild Pokémon chosen for each place (a few machine ones too), so type advantage
  works. Small ones only use a slow, easy-to-see basic attack. Big ones add one skill, mini bosses two and
  bosses three. Every skill shows a red shape on the floor first (circle, ring, line or cone, whatever
  kind of move it is); whoever is still inside when it fills up is hit.
- **Waves:** each place of a level sends its enemies in two or three waves. They walk in along the roads,
  and there is a short lull after each wave is beaten, so you can reach the grass, break a rock or heal.
  The preview on the level path (Waves and rewards) lists every wave, the types you will meet and the
  rewards.
- **Area moves:** Earthquake, Magnitude, Surf, Explosion and Self-Destruct (and the enemy Quake) hit every
  Pokémon inside their circle, your own too (not the user). The move button says "hits friends too".
- **Abilities:** every Pokémon has one (Blaze, Static, Levitate, Intimidate, Sturdy and so on), shown on
  the Team screen.
- **Ground:** some fields have raised ledges. You can hop down a ledge but only climb up by its ramp;
  firing down from a ledge hits 15% harder. Pools of water (or lava) stop walkers; Flying Pokémon and
  those with Levitate float over, Water types swim, and Fire and Rock types cross lava.
- **Where enemies hide:** some live out of melee reach, so pick the team for the place.
  - *In a pool:* Water types lurk in water, Fire and Rock types in lava, and attack from there. Melee can
    only touch them if its user crosses that pool or floats. Ranged moves always reach.
  - *In the air:* Flying types stay up high and swoop low for a moment after attacking.
  - The level screen and **Waves and rewards** say what a level has ("Out of melee reach"), and a label
    over each such enemy says "In water", "In lava" or "Up high".
  - Nobody gets stuck: a lurker left unhurt for 30 seconds comes ashore (8 if your team cannot reach it).
- **Candy Dens:** on the main menu. Three short waves, repeatable, that pay EXP Candy: S (60 XP),
  M (200), L (600) and XL (1800). Feed candy to any Pokémon on the Team screen. The four dens open after
  1, 8, 32 and 64 different levels cleared.
- **Comforts:** a **1×/2×** button (or F) doubles the battle speed and is remembered. The pause card
  has Resume, Restart battle and Leave. The Team screen sorts by level, name or type. A loading screen
  shows while the game builds, starts or fetches a battle's pictures.
- **Training ground:** on the main menu. Any of the 258 Pokémon at any level with any of its moves, against
  dummies that never fall; pick the dummies' types, see damage per second and every hit. Nothing is saved.
- **Eggs:** every cleared level gives one; the first egg of a new game always holds a healer. An egg's
  rarity gives odds, not a promise: a Common egg is 70% Common Pokémon, 22% Uncommon, 7% Rare and 1% Epic
  (all six tables are on the Eggs screen and in `EGG_CONTENTS`). Better eggs come from later levels and harder difficulties;
  level 4 of a big zone never gives Common, level 8 gives Rare or better, and 40 eggs without a
  Legendary guarantees one. A duplicate adds a star (+5% HP and attack) and experience.
- **Pokémon:** everything of Kanto and Johto (#1 to #251) can be had, plus a few relatives (Happiny, Riolu,
  Ralts, Munchlax and so on). Johto's baby Pokémon grow into the Kanto lines (Pichu into Pikachu).
- **Stats:** HP and damage come from the games' base stats (our own formulas, in `src/content/stats.js`).
  - **HP** grows with base HP (past 100 it counts for less, so Chansey does not out-last every tank).
  - **Attack** sets how hard physical moves hit, **Sp. Atk** how hard special moves do.
  - **Defense** and **Sp. Def** set how much of a physical or special hit is taken. Pointing at an enemy says
    when its guard against your move is weak or tough.
  - **Speed** makes moves come round sooner or later; a healer's healing also uses its Sp. Def.
  - The Team screen shows what they come to: HP, physical and special hit, share of each hit taken.
- **Roles:** every Pokémon is one of these (on its card and the Team screen), worked out from its base stats.
  Enemies have them too.

  | Role | Good | Bad |
  |---|---|---|
  | Tank | +35% HP, takes 20% less, foes go for it first | Deals 15% less |
  | Assassin | +20% critical hits at ×1.9, +25% against foes under half HP, walks faster | 25% less HP |
  | Bruiser | +15% HP, heals 15% of its melee damage | Must get close |
  | Attacker | Physical moves +20% | No defensive trick |
  | Caster | Special moves +20%, moves come round 12% faster | 15% less HP |
  | Healer | Heals 15% more | Hits softly |
  | All-rounder | +5% HP, deals 7% more, takes 7% less | No speciality |

  Each role also brings a move of its own: tanks Follow Me or Rage Powder, assassins a dashing strike
  (Shadow Sneak, Quick Attack, Extreme Speed), attackers a setup move such as Swords Dance.
- **Roles you can see:** a slash when an assassin strikes a foe under half HP, a shield when a tank is hit
  while drawing foes, red beads flowing back to a bruiser that heals from a melee hit, and a green ring
  under whoever your healer is looking after.
- **Speed changes:** raising Speed (Agility and the like) makes a Pokémon walk, wind up and strike faster.
- **Story:** a star broke apart over Mt. Silver, and the strongest Pokémon of each big zone has been
  unsettled by a piece of it. You calm them, Kanto then Johto. A short scene plays the first time you set out
  in a big zone and when you first clear it; **Story** on the level path tells that zone's again. Enter or a
  click turns the page, Esc skips. The story is this project's own (`src/content/story.js`).
- **Main menu:** a title screen with your team on it. Adventure, Team, Bag and Shop on the left; Pokédex,
  Eggs, Training, How to play and Erase save on the right.
- **Adventure:** two maps, Kanto and then Johto, with eight big zones each (the buttons in the map's lower
  left switch between them). Click one, then **Enter** (or click it again). Inside
  is a path of eight levels with arrows between them. Pick a level and a difficulty, then **Start**.
  Your team stands at the bottom left: click one of them, or **Team**, to change it and come back.
  The compass goes back to the world map, and Escape goes one screen back. Each big zone is a themed place with 8 levels, and
  each level is 4 zones you travel through (128 levels, 512 zones). Level 4 of each has a mini boss and
  level 8 the big zone's boss. Between zones the team rests a little, fainted Pokémon come back with a
  quarter of their HP, and you press **Go to next zone**.
- **Battlefields:** every field is built round a road. The four places of a level are one route: you leave
  by one side (left, right, top or bottom, shown by the arrow on **Go to next zone**) and come into the
  next place by the opposite side. Enemies only ever walk in along the other roads, from out of sight.
  The last place is a crossroads with the boss. Each big zone fills the ground beside the road its own
  way (ledges, ponds, grass, graves, crystals) and puts its own houses, towers or caves behind.
  Vermilion and Olivine Harbor are planned port towns built from Emerald's art, with paved streets, stone
  quays over lower water, causeways and moored boats.
- **Dev mode:** in the lower left of the main menu. It opens every level and difficulty, and **Unlock all
  Pokémon** lends you every one you lack at level 50 (they do not count as caught). Turning it off takes the
  lent ones back; levels cleared meanwhile stay cleared.
- **Opening up:** clearing a level on Easy opens the next one, and the last level opens the next big
  zone. Every level has Easy, Medium and Hard; each harder one opens after clearing the one before.
- **Potions:** you carry them (Potion, Super Potion, Revive), bought in the Shop, found in rocks and bushes.
  Drag one from the tray at the top left of a fight onto a Pokémon or its card. They are not per Pokémon any
  more. **Bag** sells held items (one star at a time) and spare potions.
- **Rewards:** each cleared zone pays coins and XP at once, so leaving or losing keeps them. Winning a
  level shows each reward as its own card: coins, first-clear bonus, coins from rocks, EXP, level-ups,
  the egg, a held item (30% chance, 60% on level 4, always on level 8; more on Medium and Hard) and what it
  opened up.
- **Evolution:** reach the level, then press Evolve on the Team screen. Levels are the ones from the games
  (Charmeleon at 16, Charizard at 36). Stone, trade and friendship evolutions, which have no level there,
  get a fitting one (Raichu at 22, trade evolutions at 36 to 40). The top level is 80.
- **Moves:** each Pokémon learns the moves of the games at the levels of the games (FireRed and
  LeafGreen). It repeats one attack by itself, usually one it knows from level 1, and has up to three more
  that you use. On the Team screen click a slot (Q, W or E), then a move.
  - So that a young one is not left with nothing, it also has up to two **weak attacks of its own from level
    1** (Charmander: Ember and Metal Claw), picked from its default moves and then from its list. Healers
    also start with Life Dew. A slot still empty says what comes next ("Tail Whip at Lv 4").
  - If the repeating attack cannot affect a foe at all (Thunder Shock on a Ground type), it still lands
    weakly, like Struggle.
  - Enemies do not use these lists; they keep their few simple attacks.
- **Shop:** Pokémon for coins (six on the shelf, changed after each cleared level or for 50 coins), TMs
  (buy once, any Pokémon able to learn it can use it) and item boxes.
- **Items:** one held item per Pokémon, four rarities, and one legendary signature item per line.
- **Boxes:** bought with coins earned in the game, never real money. The odds are shown on screen.
- **Saving:** automatic, into `save\save.json` (see Play). "Erase save" is on the main menu.

| Big zone | Boss (level 8) |
|---|---|
| 1 Route 1 | Pidgeot |
| 2 Viridian Forest | Beedrill |
| 3 Mt. Moon | Onix |
| 4 Cerulean Cape | Gyarados |
| 5 Vermilion Harbor | Electabuzz |
| 6 Lavender Tower | Gengar |
| 7 Cinnabar Volcano | Moltres |
| 8 Victory Road | Dragonite |
| 9 Route 29 | Noctowl |
| 10 Union Cave | Steelix |
| 11 Ilex Forest | Heracross |
| 12 Burned Tower | Entei |
| 13 Olivine Harbor | Ampharos |
| 14 Lake of Rage | Gyarados |
| 15 Ice Path | Suicune |
| 16 Mt. Silver | Tyranitar |

Types matter: bring Water for the volcano, Ground for the harbor, Ice or Rock for Victory Road. Normal
attacks do nothing to the Ghosts of Lavender Tower.

## Controls in battle

- Drag a Pokémon (or its card) onto an enemy to attack: melee goes to it, ranged fires from a distance.
- Drag it onto the floor to move. With one selected, a click on an enemy or the floor does the same.
- A Pokémon with no order fights back at the first enemy that attacks it.
- **Healers** (Happiny line, Clefairy line, Jigglypuff line, Mew, and a few others): select one and pick a
  face under **Who to heal**; it keeps healing that friend, walking over if needed, and its healing skill
  goes there too. **Auto** looks after whoever is hurt the most. You can also drag it onto a friend or their
  card. Drag it onto an enemy to attack instead.
- A white ring marks the selected Pokémon and a gold dashed one the enemy you point at. Enemies stand
  still while they charge a skill.
- Keys 1–4 select (the number is on each card), Q W E use moves. An attack move with no target waits for you to click one (Esc or right-click cancels).
- Point at an enemy to see how well your attack works on it. Step out of red shapes before they fill.
- Each move shows its type's symbol, whether it is Physical, Special or a Status move, and its power.
- While you pick a target time slows and the field dims; when your skill goes off it goes darker still.
- Each move has its own recorded sound, and so do hits, healing and fainting. M or the speaker button mutes.
- **Rocks, bushes and posts** can be attacked like an enemy. Breaking one gives a few coins and sometimes
  a potion. Pokémon walk round them.
- **Tall grass** half hides whoever stands in it: they take 20% less damage and walk a little slower.
  Fire moves burn it away.
- Potions: drag one from the tray at the top left onto a Pokémon. Space pauses (Resume, Restart battle or
  Leave); F or the 1×/2× button changes the speed.
- **Moves act like themselves:** Dig goes underground (nothing can hit it there) and bursts up under the
  target, punches draw back and drive in, bites snap, claws rake across, tail moves spin, Vine Whip lashes
  from where it stands, Surf rides a wave.

## Pokémon research

[`research/`](research/README.md) has one page for every Pokémon (all 1025), the physical, special and status
moves, class lists (tanks, walls, sweepers, healers and so on) and top-50 rankings. It is for looking things
up; the game does not read it. To make it again: `node tools/research.mjs <folder with PokeAPI's .csv files>`
(the files it needs are listed at the top of `tools/research.mjs`).

## Add or change things

Everything you would tweak is in `src/content`.

| Want to | Do this |
|---|---|
| Change a Pokémon's speed, types, moves or evolution level | Edit its file in `units/` |
| How base stats turn into HP, damage and guard | `src/content/stats.js` |
| What each role does in battle | `PERKS` in `classes.js` |
| The story and who says what | `src/content/story.js` |
| The routes and town names on the world maps | `MAPS` in `src/worldmap.js` |
| Add a Pokémon | Add unit file(s), run `npm run assets`, and give a new team line a signature item |
| Add or rebalance a move | Edit `moves.js` or `gameMoves.js` (the moves added for the learn lists) |
| Change which moves a Pokémon learns, or when | Add `learn: [['hydroPump', 8]]` (move, level) to its unit file; `gameLearnsets.js` is generated |
| Make the learn lists again from the games' data | `node tools/learnsets.mjs <folder with PokeAPI's moves.csv and pokemon_moves.csv>` |
| How many weak attacks a young Pokémon starts with, and how weak | `STARTING_ATTACKS`, `WEAK` and `FAIR` in `learnsets.js` |
| Strength of the Struggle hit | `STRUGGLE` in `battle.js` |
| How long stat changes, screens and weather last | The top of `src/moveRules.js` |
| Add or reprice a TM | Edit `tms.js` |
| Shop prices and shelf size | `POKEMON_SHOP` in `battle.js` |
| Breakable objects, grass strength, loot | `BREAKABLES`, `GRASS` and `LOOT` in `themes.js` |
| Move a big zone on the map | Its `map: [x, y]` in `areas/` |
| Change how a move looks | Its `fx` in `moves.js`, using effects named in `fx.js` |
| Change how the body moves | Its `motion` in `moves.js`, from `motions.js` |
| Add an item | Add a line to `items.js` |
| Difficulty, egg odds, starters, pay, XP, item drops, boxes, potions, melee distance | Edit `battle.js` |
| How slow fights are (move time, recharge, warning time, shot speed) | `PACE` in `battle.js` |
| What the tutorial says, asks for and sends | `src/tutorial.js` |
| Change which Pokémon a place sends, and in what waves | The area file in `areas/` (a wave is a list of names; `{ unit, role: 'big' }`, `'mini'`, `{ unit, boss: true }`) |
| Strength of small, big, mini and boss enemies, wave timing | `ROLES` in `enemies.js`; `WAVES` and `RULES` in `battle.js` |
| How a move looks | `looks.js` (sheets from `fx.js`; no two moves share a look) |
| Make an area move hurt friends | `friendly: true` on the move in `moves.js` |
| Egg contents, potion prices and effects, item sell prices | `EGG_CONTENTS` in `battle.js`; `SUPPLIES` and `RARITIES` in `items.js` |
| Give a Pokémon another ability | `ability: 'levitate'` in its unit file, or `ABILITY_OF` in `abilities.js` |
| The road shapes, and which side each place is left by | `SHAPES`, `PORT_SHAPES` and `ROUTES` in `src/content/routes.js` (one character per map square) |
| What lies beside the road | `corners` of the big zone in `scenes.js`. Read `MAP-RULES.md` first, then look at every field |
| What stands behind a field | `behind` in `scenes.js`, with things from `decor.js` (map squares, or drawn in `src/pixelart.js`). Copy a building's squares from a real town map, never pick them by eye |
| Move sounds, and the slow moment | `src/sound.js`; `src/focus.js` (how slow, how dark, how long) |
| A Pokémon's role | `role: 'assassin'` in its unit file, or `roleFor` in `classes.js` |
| Base stats and which moves are special | `node tools/stats.mjs <folder with PokeAPI's .csv files>` (writes `baseStats.js`) |
| Ledge height and colour, ponds on or off | `ledgeHeight`, `cliff` and `pools` in a theme (`themes.js`) |
| Candy values, the dens, their waves, drops and when they open | `src/content/candy.js` |
| Who lives in each zone's pools, and how many lurk at once | `DWELLERS` and `MAX_LURKERS` in `src/content/habitats.js` |
| How long a lurker waits, and how a flier swoops | `ASHORE`, `SOAR` and `SWOOP_SECONDS` in `src/game.js` |
| The loading screen's tips | `TIPS` in `src/loading.js` |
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
  evolvesTo: { unit: 'charmeleon', level: 16 }, // leave out on the last form
  speed: 3.2,               // walking speed (HP and strength come from baseStats.js)
  basic: 'scratch',         // attack it repeats, if it knows it at level 1 (see Moves above)
  skills: ['ember', 'metalClaw', 'dragonClaw'], // its default moves: used as an enemy, the weak ones from level 1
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
- Also: confusion (may hurt itself), binding and Leech Seed (drain HP), flinch, drowsiness (Yawn), nightmare,
  Perish Song and a sealed move.
- Attack, Defense, Speed, Accuracy, Evasion and critical rate can be raised or lowered, up to three steps of
  25%, for 14 seconds.
- Light Screen, Reflect, Safeguard and Mist protect your side for a while. Rain, sunshine, sandstorm and the
  two Sport moves change the strength of some types (shown by a banner, not on the field).
- Moves with rules of their own include Protect, Substitute, Counter, Metronome, Mimic, Spikes, Teleport,
  one-hit knockouts and Transform, which takes the foe's looks, types and moves until the next place.

## Code

| File | What it holds |
|---|---|
| `src/game.js` | Movement, body motions, combat, abilities, enemies, warned skills, zones and training |
| `src/terrain.js`, `src/bounds.js` | Ledges, ramps, pools, who may go where, and finding a way round them |
| `src/shore.js` | The edges and flow of water, lava and ice |
| `src/flourish.js` | How a Pokémon's body hops, lands, cheers, breathes and falls |
| `src/content/habitats.js`, `candy.js` | Who lurks where; EXP Candy and the dens |
| `src/loading.js`, `public/loading.css` | The loading screen (also shown by the launcher while it builds) |
| `src/polish.js`, `src/polish.css` | Click effects, screen transitions, notes after an action, coin counting, pause card |
| `src/training.js` | The training ground's damage panel |
| `src/supplies.js` | The potion tray and dragging potions onto Pokémon |
| `src/moveRules.js` | Stat changes, screens, weather, spikes and the moves with rules of their own |
| `src/content/learnsets.js` | Which moves a Pokémon knows at a level, and the one it repeats |
| `src/content/looks.js` | What every move looks like |
| `src/effects.js` | Plays the move effects |
| `src/classFx.js`, `src/vendor/pixelfx/` | The role effects (slash, shield, drain, healer's ring), drawn live with pixelfx |
| `src/content/routes.js` | Road shapes, openings, routes through a level and where the team stands |
| `src/content/scenes.js`, `decor.js`, `src/pixelart.js` | Each big zone's battlefields and background things |
| `src/arena.js`, `src/tiles.js` | Scenery from map tiles: ledges, pools, swaying grass, trees, and the camera |
| `src/horizon.js`, `src/backdrop.js`, `src/pixelpaint.js` | The painted sky over open fields (which places get one, and why, is at the top of `horizon.js`), the far ridge behind closed ones, and the small pixel-painting toolkit they share |
| `src/paths.js` | Paints the paths, with their edges and corners |
| `public/art/serene/` | The village picture sheet used by Route 29 (`npm run assets` does not fetch it; keep it) |
| `src/sound.js`, `src/focus.js`, `src/symbols.js` | Playing the recorded sounds, the slow moment, type and category symbols |
| `src/pictures.js`, `src/catalog.js`, `sprites.html` | Building a scenery picture, and the page that shows them all |
| `src/profile.js` | Starter, eggs, levels, evolution, items, unlocking and the save |
| `src/menu.js` | Menu screens and their clicks |
| `src/screens.js`, `src/screens.css` | Main menu, world maps and level path |
| `src/worldmap.js`, `src/titlescenes.js`, `src/mapfx.js`, `src/buddy.js` | Their pictures, the four night scenes behind the main menu (your team is drawn into them), the glints on the sea and the small animated Pokémon |
| `src/style.css`, `src/menus.css`, `src/pixelui.css` | The look of every screen (colours and card style at the top of `style.css`), battle HUD, menus; `pixelui.css` (loaded last) gives the battle screen its square pixel frames |
| `src/ui.js`, `src/icons.js`, `src/orders.js` | Battle HUD |
| `src/sprites.js` | Loading and animating the Pokémon sprite sheets |
| `tools/`, `src/launcher.js` | The play launcher and file save, picture downloads, content check, save tests, app icons |
| `public/sw.js`, `public/manifest.webmanifest`, `public/icons/` | Installable app: offline files, name, icons |
