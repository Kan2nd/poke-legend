# Progress log: Pokemon Legend

Newest first. Add an entry after each change. How to run and play is in `README.md`.

## Where it stands (2026-12-02)

The game is stopped. Start it with `npm run play` (or `Play Pokemon Legend.bat`); it now runs at
http://localhost:5180. Progress is in `save\save.json`: Charmander and Meowth (both Lv 2), 41 coins,
level 1-1 cleared on Easy.

**Open question, not answered:** download official Pokémon artwork for the main menu characters
(PokeAPI sprite collection on GitHub, up to about 160 images, roughly 30 MB estimated)?

One look for every screen; title-screen main menu, Kanto map and level paths; machine Pokémon enemies
with warned skills and mini bosses; abilities; ledges, ramps and pools with flying and swimming; standing
tall grass; reward cards and item drops; a training ground; starter, eggs and all 151 Kanto Pokémon;
8 big zones of 8 levels, Easy/Medium/Hard; evolution, move lists, TMs, shop, items, boxes and a save
file; installable as an app. You have not said how the newest version feels.

**Not done yet**
- Sound.
- Dynamax (suggested at the idea stage).

**Not verified**
- That `npm run play` opens the Edge window on your screen, and that closing it with X stops the server
  (the Quit button and a closed connection were tested).
- Offline play of a hosted copy: the browser built into Claude blocks service workers, so the offline
  cache never ran in a test.
- Balance with the machine enemies (only checked that levels can be cleared).
- Touch on a real phone.
- How balance and pace feel to a human, especially Medium and Hard.

## 2026-12-02: put on GitHub

**Asked for:** push everything to https://github.com/Kan2nd/poke-legend and say it is just a free fan game.

**Done**
- Pushed to the `main` branch (3,795 files, the repo was empty). The repository page is public.
- README now opens with a notice: free fan game, not for sale, not affiliated with Nintendo, Game Freak,
  Creatures or The Pokémon Company, no ownership claimed, art credited in CREDITS.md, will be removed on
  request.
- Left out of the repo: `node_modules`, `dist`, `.tmp`, `.npm-cache`, `.npmrc` (a path on this computer),
  `.claude` (editor settings) and `save/` (your progress). They are in `.gitignore`.
- Added `.gitattributes` so pictures are never changed as text.

**Choices made without asking:** the exclusions above; no licence file was added, so the code is under
default copyright (all rights reserved) until you pick one; the commits use your git identity.

**Not changed:** the notice states intent; it does not give permission to use the art. The Pokémon sprites
(PMD SpriteCollab, non-commercial licence with credit), FireRed tiles and item pictures can still be taken
down by their owners.

## 2026-12-02: lighter on the computer, Windows install

**Asked for:** make it installable on Android, iOS and Windows; do not use all the core threads, only
what is needed.

**Found:** the game is one JavaScript thread (about 1 ms of work per frame). The only burst across all
threads was the build step: 62 threads at its peak. It drew every screen refresh (144 a second on fast
screens), used the RTX 3050 and a pixel ratio up to 2.

**Done**
- Fight frames capped at 60 a second whatever the screen; menus and pause at 10; the little animated
  Pokémon in menus at 30, none in a fight.
- Graphics: low-power chip (Intel Iris Xe confirmed in the test), pixel ratio at most 1.5.
- Build: `tools/limits.mjs` limits it to a fifth of the threads (4 here); peak 62 to 28, same 1.5 s.
- Windows: `Install on Windows.bat` makes Desktop and Start menu shortcuts with a Poké Ball icon that start
  the game with no console window (`install/`). Tested into a scratch folder and with a hidden start that
  served the game, started only once on a second click, and stopped on Quit.
- The offline cache is now used only on a hosted copy, so the saved-to-file progress cannot split.
- Not done: Android and iPhone (see below).

**Phones, decided but on hold:** you chose a private Android app file (APK) and, when asked, said "not now"
to the downloads, so nothing was downloaded. When you want it, the plan is: Capacitor 8 (needs Node 22+, which
you have) wrapping the `dist` folder; Java 21 (Temurin, about 220 MB; your Java 25 on E: is too new for
Android's build tool and stays untouched); Android command-line tools (154 MB), platform 36 and build tools
(about 150 MB); Gradle and its libraries (about 1 GB); all into this folder on D: with Gradle's cache moved
here too, plus accepting Google's Android SDK license. About 1.5 to 2 GB in all. The Android back button
would go one screen back (`@capacitor/app`), the screen would be landscape and full screen, and the result
is a debug-signed APK to copy to the phone (allow "install unknown apps"). Saving would stay in the app's
own storage. iPhone needs a Mac and cannot be done here.

**Not tested:** a double-click of the shortcut on your Desktop (I did not create any outside this folder);
the 60 fps cap on a real 144 Hz screen (simulated only; this pane runs at 31 fps).

## 2026-12-02: fields laid out like FireRed routes, real rocks and grass

**Asked for:** the grass and rocks looked wrong; use GBA Pokémon maps to see what goes where, and crop
the rocks properly.

**Done**
- Read FireRed's own Route 3, 9, 22 and 25 maps (pret/pokefirered) to see how they are built: grass in
  rectangles on the square grid, often under a ledge or against trees; ledges as long lines with a gap or
  two; small square ponds; single trees in the field; rocks and cut-trees in narrow places.
- The four field shapes are redone that way, counted in map squares.
- Rocks, small trees and boulders are now FireRed's own Rock Smash rock, Cut tree and Strength boulder
  sprites (properly see-through), and play their own breaking frames.
- Tall grass: one tuft per map square on the grid, no more scattered blades or dark squares; stepping in
  plays FireRed's grass-shaking animation; swimmers make FireRed's ripples.
- Gaps in ledges are stone steps in the ledge's colours (were a pale see-through block).
- Single trees in the field are solid; walkers go round them.
- Downloaded 6 small pictures (about 2 KB) into public/fx/gba; `npm run assets` fetches them too.

**Tested**
- Content check, save tests and build pass. Looked at Route 1 (two layouts), Cerulean Cape and Mt. Moon
  fields in the browser; broke a rock and watched its frames.

## 2026-12-02: machine enemies, ledges and water, new look, training, rewards, app

**Asked for:** a better UI everywhere; each win reward as its own card; grass as standing objects and a
more 2.5D world with height; robot enemies (machine Pokémon, chosen by you) with simple, clear attacks,
small and big ones, mini bosses with red attack zones; abilities for Pokémon; ledges on mountain and forest
maps; water that walkers cannot enter, fliers cross and Water types swim; more space between fighters;
a training zone with every Pokémon and move against dummies; optimisation and all platforms (you chose an
installable web app).

**Done**
- 35 machine enemies (robot sprites downloaded, about 30 Pokémon, a few MB): small, big, mini boss, boss.
  All 64 levels now use them; level 4 of each big zone has a mini boss, later levels add more.
  The old wild-Pokémon zone lists were replaced (the files were regenerated by a script).
- 34 new moves for them: slow, large basic attacks and warned skills in four shapes (circle, ring, line, cone)
  that fill up and blink before landing; bosses add a storm on everyone below half HP.
- Abilities for every Pokémon (31 kinds), shown on the Team and Training screens.
- Ledges with cliff faces, ramps and a hop when dropping down; pools of water or lava; pathfinding round
  ledges, water and rocks; fliers bob above the ground, swimmers sit low with a water line and ripples.
- Tall grass is now rows of standing blades that sway and part around whoever walks in; fire still burns it.
- Foes keep a gap (melee is used from 1 unit away), so moves are not hidden behind their user.
- Win screen: each reward is a card turned over one after another; held-item drops added.
- Training ground with search, type filter, level slider, every move, dummies of any type, damage log.
- New look for every screen: cream cards with navy outline, red title bars, gold action buttons.
- Faster: trees drawn in a few batches, the field redrawn 4 times a second behind menus, lower resolution
  on small screens; `npm run play` serves a built copy instead of the development server.
- Installable app: manifest, icons, offline cache.

**Choices made without asking**
- Which machine Pokémon each big zone uses and its bosses; their numbers.
- Ability for each line; ledge heights; item-drop odds; melee distance 1.0; +15% from high ground.
- Fire types may wade through lava; the training ground ignores your save.
- The play launcher moved to port 5180 so it never shares cached files with `npm run dev` (5173).

**Tested**
- Content check (159 units, 35 enemies, 133 moves), 17 save tests, build.
- In the browser: main menu, Kanto map, level path, battle HUD, swimming and shore stopping, a flier over
  water, the red ring warning, the training ground and its log, the reward cards, phone and wide sizes;
  `npm run play` built and served the game on a copy of your save and stopped on Quit.

## 2026-12-02: play command, stops on exit, save file

**Asked for:** stop the game for now, log everything, give a command to start it, and have it stop when
you exit while keeping the save.

**Done**
- `npm run play` and `Play Pokemon Legend.bat`: start the server and open the game in its own window.
- The server stops about 8 seconds after the window is closed, at once with the new **Quit game** button.
- Progress is a file, `save\save.json`, with a backup copy made at each start. A red notice appears if
  saving ever fails.
- Your progress from the browser tab was copied into `save\save.json`.
- Stopped the running test server and closed the game tab.

**Choices made without asking**
- A save file instead of browser storage. `npm run dev` still uses browser storage, so the two do not share
  progress.
- If you also played in another browser, that progress was not copied.

**Tested** (on a copy of the save)
- Reading, writing, refusing a bad or outside write, backup, reload keeps running, stop after the
  connection closes, Quit button. The real save file was not changed by testing.

## 2026-12-02: main menu, zone map and level path

**Asked for:** a real main menu like a normal game, as in the Legend of Roland screenshots but Pokémon;
the second picture for choosing a big zone and the third for choosing a level, with small Pokémon and a
button to adjust the team there.

**Done**
- Main menu: full-screen Kanto sunset with your team standing on it, logo, coins, four buttons on each
  side and a tip. A new player sees New game and How to play.
- New "How to play" screen.
- Zone map: parchment frame, wooden banner, clouds, each big zone an island with its boss, padlocks on
  locked ones, a Poké Ball pointer and an Enter button.
- Level path: a map per big zone with eight levels joined by arrows, medals for cleared difficulties,
  compass and home buttons, Start button.
- Your team stands at the bottom left; clicking one (or Team) opens the Team screen and Back returns.
- All pictures are drawn from the files already in the project; nothing new was downloaded.

**Choices made without asking**
- The art behind the menu is drawn by code (pixel style), not an illustration.
- Starting a new game still goes from the starter choice straight into 1-1.

**Tested** (in a separate browser tab with saving switched off)
- Main menu, zone map and level path at desktop, small-window and phone sizes; no console errors.
- Team from the level path and back; Escape from level path to map.

## 2026-12-02: grass, breakable objects, move lists, shop, GBA look

**Asked for:** grass and rocks that you can go into and destroy; an adjustable list of moves per Pokémon;
a shop for Pokémon and TMs; better egg and winning screens in a GBA / Pokédex theme; the big zones on a
Kanto map.

**Done**
- Tall grass covers whoever stands in it (20% less damage, a little slower); fire burns it.
- Rocks, bushes and posts can be attacked, give coins and sometimes a potion, and block the way.
- Each Pokémon learns more moves by level; pick the three on the Team screen.
- Shop with Pokémon, 27 TMs and item boxes.
- Pokédex-style menus, egg shaking and cracking, a win screen with the team hopping.
- Kanto world map built from FireRed tiles.
- Fixed: nothing can advance past the last zone of a level.

**Choices made without asking**
- Shop prices, a shelf of six, 50 coins to change it; TMs are bought once and reused.
- Grass bonuses (20% less damage, 15% slower), rock and bush loot (4 to 10 coins, 15% potion).

**Tested**
- 17 save tests and the content check pass; the build succeeds.
- In the browser: bought a Pokémon and a TM, changed a move slot, clicked a rock and broke it, burned
  the grass under an enemy, cleared all four zones of 1-1 (by weakening enemies from the console) to the
  win screen.
- Not checked: these on a real phone; the balance of shop prices and grass.

## 2026-12-02: starter, eggs, healers, first 151

**Asked for:** a healer's basic action should heal a chosen Pokémon; start by selecting a starter, win an
egg after each level with a rarity matching what hatches; add the first 151 Pokémon.

**Done**
- Healers: drag onto a friend or its card to keep healing them (new move Soft Heal).
- Starter choice (Bulbasaur, Charmander, Squirtle, Pikachu), then straight into 1-1.
- Eggs with six rarities, hatching, duplicate stars, Pokédex screen, Eevee's three evolutions.
- Unit files for all 151 (131 generated from PokeAPI data, hand-tuned lines kept), 39 more moves,
  sprites downloaded (about 15 MB). Sprites now load per level.
- The 151 spread across the big zones; legendaries, Mew and Chansey come from eggs.
- Wild Pokémon use only a basic attack in early levels; enemies are weaker for small teams.
- Old saves with no cleared level go to starter choice and keep coins and items.

**Choices made without asking**
- Egg odds, the 40-egg legendary guarantee, duplicate stars, newcomers joining at 85% of team level.
- Starters, Dratini, Eevee, Lapras and similar are Epic eggs.

**Tested**
- 14 save tests and the content check pass.
- Every starter clears 1-1 alone in a bot run. A Charmander campaign won 1-1 to 2-6 in order, with a
  full team by 1-4 and 15 Pokémon after 14 levels.
- Bot at suggested level with a set team won 3-4, 4-8, 5-5, 7-8, 8-8 (Easy) and 2-8 (Hard).
- Healer drag from its card, egg hatching, Pokédex and Eevee choices checked.
- Fixed: the results screen crashed when not every Pokémon was owned.
- Not checked: the new screens on a phone; most of the 151 in action.

## 2026-12-02: big zones hold many levels

**You clarified:** a big zone is a themed place with many levels, and each level has zones to travel
through.

**Done**
- Each of the 8 big zones now has 8 levels of 4 zones (`src/content/areas/`), replacing one level
  per place. Mini boss at level 4, big zone boss at level 8.
- World map, then a level screen per big zone; results offer the next level.
- Pay, XP, enemy strength and suggested level now rise level by level. Older saves keep progress.
- Level lists were generated; edit the area files to change any of them.

**Tested**
- 12 save tests (including unlocking across big zones) and content check pass.
- Map, level screen, one level played to the results and "Next" into the following level.
- Bot at the suggested level: won 1-1, 1-8, 3-4, 4-8, 7-5, 5-8 (Easy), 2-8 (Medium), 1-1 (Hard),
  and 1-1 with basic attacks only. Lost the final level 8-8 without items. Most levels not run.
- Phone layout of the new level screen not checked.

## 2026-12-02: real move effects, Kanto scenery, adventure map

**Asked for:** better move visuals first, with real water, flying and impact effects; Pokémon tree
sprites and scenery; adventure mode with about 8 levels of 4 zones, each with Easy, Medium, Hard.
Added while working: moves should move the body (Body Slam jumps and crashes down), and a Pokémon with
no target fights back at the first attacker.

**Done**
- Move effects replaced with 71 animated PMD effect sheets (PMDCollab RawAsset). Move button icons
  are cut from them. Hit flash on every hit, bigger one for super effective and critical, screen shake.
- `motion` on every move (`src/content/motions.js`). New move Body Slam (Snorlax line).
- Fight back: an idle Pokémon targets whoever hits it first. A move order is never overridden.
  This closes the earlier open decision.
- Scenery rebuilt from FireRed map tiles (pret/pokefirered): 8 themes, 4 layouts each.
- 8 areas with bosses, adventure map, difficulties, unlocking; older saves keep their progress.
- 24 more wild Pokémon and bosses. 64 units, 60 moves. Max level 40.

**Tested**
- Every move cast and captured by screenshot, no errors. Body Slam checked frame by frame.
- All 8 areas' scenery viewed. Fight back and keeping a move order checked.
- 12 save tests pass.
- Bot on Easy at the suggested level, default team: wins areas 1 to 5, 7 and 8. Lavender Tower is lost
  with the default team (Normal attacks miss ghosts) and won with a suited one. Areas 2, 4 and 7 were
  measured before bosses were made slightly weaker. Victory Road on Hard was lost without items.
  Medium was not measured.
- Fixed: the map crashed if the remembered area was locked.
- Your saved game was backed up before testing and restored afterwards.

**Rights:** the map tiles and effects are the original games' artwork. Personal use only.

## 2026-12-01: real item icons

- You approved the download. Added 23 item pictures (about 6 KB) from PokeAPI sprites to `public/items`.
  Snorlium Z uses the file `snorlium-z--held`.
- Each item now names its picture with `sprite` in `src/content/items.js`; `npm run assets` fetches it.
- Checked in the Bag screen: all 23 load. Content check and save tests pass.
- The PokeAPI repository states the images are copyright The Pokémon Company, so personal use only.

## 2026-12-01: main menu, evolution, items, boxes, Route 1

**Asked for:** evolution; items with rarity, one suited to each Pokémon, loot boxes like Legend of
Roland; currency; main menu; zones instead of waves; first level with four zones themed on Kanto Route 1.

**Choices made without asking (change if wrong)**
- Evolution is by level, confirmed with a button on the Team screen.
- XP goes to the team at each cleared zone; one full first clear reaches Lv 5.
- Items: 12 general ones plus 11 legendary signature items, one slot each, duplicates add stars.
- Poké Box 100 coins, Master Box 400 with a legendary certain within 10. Start with 300 coins.
- All 11 team lines are available from the start, in their first form.

**Done**
- Main menu, Adventure, Team, Item boxes, Bag and Results screens (`src/menu.js`).
- Save logic (`src/profile.js`) with 9 tests (`npm test`).
- Route 1 scenery in four variations; dungeon room removed. Team walks right to the next zone.
- Route 1: Pallet Outskirts, Tall Grass, The Ledges, Viridian Gate (Pidgeot boss).
- 40 unit files (evolution forms and Route 1 wild Pokémon); sprites downloaded from PMD SpriteCollab.

**Tested**
- Box opening, evolving, equipping, a full run, the next-zone walk and leaving mid-run.
- Bot results with a new team: wins in about 1.5 to 2 minutes using moves; basic attacks only loses
  in zone 2. A team of Bulbasaur, Gastly, Riolu, Machop lost at the boss (type disadvantage).
  Balance was tuned just before the last small easing of zone 1 and not re-measured after it.
- Phone and sideways phone layouts of the menu. No console errors.
- The test save was reset afterwards.

## 2026-12-01: data-driven units, type feedback, bigger roster

**Asked for:** units easy to change or add; super effective, not very effective and the like; more
sprites and skills.

**Done**
- Content moved to `src/content`: one file per Pokémon, `moves.js`, `types.js`, `battle.js`.
  `src/data.js` removed. Any unit can be used as team member or enemy.
- Move effects are now reusable styles set from the move data.
- `npm run assets` downloads whatever the unit and move files mention; `npm run check` validates them.
- Full 18-type chart. Effectiveness text on every hit, a matchup card when pointing at an enemy,
  ×2 / ×½ badges on the move buttons, type chips on cards, picker and boss bar.
  (Effectiveness already existed but only showed on strong moves, so it was easy to miss.)
- Critical hits, burn, poison, paralysis, freeze, sleep, slow, health drain, attack boost.
- Added Venusaur, Gengar, Lucario, Machamp, Gardevoir, Lapras, Snorlax (playable) and Rattata,
  Zubat, Geodude, Gastly, Gyarados (enemies). 53 moves, 19 units.
- Team picker, remembered in the browser. 5 waves; the team heals 30% between waves.

**Tested**
- Every move a unit has was cast in the browser with no errors.
- Adding Snorlax as one file plus `npm run assets` worked; a misspelled move was named by the check.
- Bot results: default team wins in about 110 to 140 s, other teams in 60 to 90 s,
  basic attacks only loses at Onix. These bot teams do not include Snorlax.

## 2026-12-01: progress log

- Started this file.
- You confirmed the manual-order version seems to work.

## 2026-12-01: manual orders and new HUD

**Asked for:** Pokémon must not move on their own; drag a Pokémon to an enemy to pick it; melee
walks in and ranged attacks from afar; better UI (impeccable); small skills on each card, big ones on
the side for the selected Pokémon, with matching recharge.

**Done**
- Your Pokémon move and attack only on an order. A holding Pokémon is not shoved by others.
- Drag from a Pokémon or its card onto an enemy or the floor. Paths, stand spot, target ring and
  (while dragging) reach are drawn (`src/orders.js`).
- Attack moves with no target wait for you to click an enemy. Support moves cast at once.
- Pikachu's basic attack is now Swift (was Quick Attack); Chansey's is Echoed Voice (was Pound). Both ranged.
- Four team cards along the bottom with health, status, three small skill icons and potion.
- Selected Pokémon's three moves shown large on the right (above the cards on a portrait phone).
- Camera fits the room into the space the HUD leaves free.
- impeccable design rules followed; its command-line tool was not run.

**Tested**
- No orders: nobody moved. Mouse drags to enemies and floor worked. Card drag and click-to-target
  checked with simulated mouse events.
- Large and small icons read the same recharge value.
- A teammate in the way does not block a melee attacker; moving onto an occupied spot stops cleanly.
- Bot: wins in about 72 s (quick) or 86 to 96 s (slow reactions); basic attacks only loses.
- No console errors, build succeeds.

## 2026-12-01: first playable prototype

**Asked for:** 3D or 2.5D with Pokémon sprites and animation; every attack a Pokémon move with a real
or similar attack sprite; all files on D:, not C:.

**Done**
- Three.js room with tilted camera; PMD sprites facing the camera, 8 directions.
- Blastoise, Charizard, Pikachu, Chansey against Caterpie, Weedle and Onix.
- Move effects, type matchups, red warning circles for rock attacks, potions, pause.
- Downloaded 132 sprite and effect files (about 805 KB): PMD SpriteCollab and Pokémon Showdown.
  Installed Three.js and Vite. npm cache and temp files kept inside this folder.

**Fixed during testing**
- Battle was too short: raised enemy HP and boss damage.
- Portrait phone view was black (camera was past the fog).

## 2026-12-01: idea and research

- Idea: Legend of Roland's party combat with Pokémon sprites, starting from your gameplay recording.
- Legend of Roland: Android action RPG published by Animoca XL; real-time party of 2 to 4 with
  tap and swipe controls. Release dates in sources conflict (2014 to 2016).
  Sources: https://www.taptap.io/app/14591 and https://vietgame.asia/legend-roland-action-rpg/
- Chose Three.js and Vite over Unity or Unreal (Godot was the alternative).

## Rules and cautions

- Keep project files in `D:\STUDY\Sem alone\Project Pokemon Legend`.
- Personal, non-commercial use only. PMD sprites need credit (`CREDITS.md`). No licence was found for
  the Showdown effect sprites, and Pokémon belongs to its owners. Do not publish or sell.
- This folder was not set up as a git repository, so there is no version history besides this log.
