# Progress log: Pokemon Legend

Newest first. Add an entry after each change. How to run and play is in `README.md`.

## 2026-12-06: committed and pushed

**Asked for:** "finish the thing": commit with the screenshots and push to GitHub.

**Done:** README has a Screenshots section (`docs/screenshots/`); everything from this day's rounds is in
commit `064ce34` on `main`, pushed to https://github.com/Kan2nd/poke-legend.

## 2026-12-06: pixel lettering everywhere

**Asked for:** yes to downloading a pixel font; then a demo of the final result.

**Done:** Pixelify Sans (SIL Open Font License, 79 KB, from Google Fonts' repository) is in `public/fonts`
with its licence, declared in `style.css` and `loading.css`, and used for all text (`--pixel`, which
`--display` now points to; buttons inherit it). The title's menu rows use a middle weight, where the
font's letters read best. Credited in `CREDITS.md` and its generator.

**Checked:** `npm test` (47), `npm run check`, `npm run build`; title and three battles captured at
1280x720 in a separate browser (`docs/screenshots/`).

## 2026-12-06: water fixed, new road shapes, grown foes, night-scene title, pixel battle UI, a new tower

**Asked for:** "water here is weird", then "proceed with everything": the rest of the round (difficulty,
the opening menu as a chill night picture with several scenes and menus, a more pixel UI, better sprites),
at the art level of the city pictures the player sent.

**Done**
- Water: the harbours' sea had vanished (the quays showed grey stone). The ground's shape had been laid
  flat differently for the sky round, and the sea, which reuses it, was turned a second time; fixed in
  `arena.js`, and the ground skirt now lies below a port's water. Cave pools are a dark still blue
  (`waterTint` in `themes.js`, drawn by `shore.js`) instead of an outdoor pond's.
- Four new road shapes (`routes.js`): a high road, a low road with deep corners, a zigzag, a jog.
- Difficulty (`battle.js`, `game.js`, `ui.js`): type matchups count for more on harder modes (a multiplier
  m hits as m^typeSwing: Medium x2.2, Hard x2.5 for "super effective"; the move cards show the number),
  and a move of the user's own type hits 1.2x (both sides). Wild foes grow into their later forms by the
  level the difficulty suggests (`foeOf` in `content/index.js`): Lavender's last level has Crobat, Gengar,
  Alakazam instead of Zubat, Gastly, Abra. Bosses and mini bosses keep the form their area names. The
  level screen shows the grown forms for the chosen difficulty.
- Main menu (`titlescenes.js`, `screens.js`, `screens.css`): four night scenes painted in code, changing
  every 22 s with a dithered fade or by the arrows: Celadon after rain (neon CENTER/MART/CAFE, wet street
  with reflections, steam), a rooftop at sunset (string lights, birds), a campfire on Route 1 (fire,
  fireflies, the Milky Way), the harbour at midnight (moon road on the water, lighthouse beam, Lapras).
  Your own team (up to four) stands in every scene, lit by it, with familiar locals (Meowth, Murkrow,
  Pidgey, Hoothoot, Oddish, Sentret, Poliwag). The menu is four small glowing windows (Play, Party,
  Town, More) floating round the picture; on a phone the picture sits above them. The old sunset title
  (`titleart.js`) is removed.
- Battle UI (`pixelui.css`, loaded last): square pixel frames with notched corners, hard shadows, square
  type chips and bars cut into blocks. No pixel font yet (that needs a download).
- The Pokemon Tower picture redrawn (`pixelart.js`): stone steps, timber and plaster storeys, lantern-lit
  lattice windows, tiled roofs with upturned eaves and red lanterns, shading from the top left.

**Checked:** `npm test` (47), `npm run check`, `npm run build`; harbours and caves started for real
(`previews/water-fix.png`); new shapes over eight levels (`previews/shapes-*.png`); a Hard start with no
errors and a Crobat/Arbok/Hypno wave; the four scenes (`previews/title-scenes.png`), the menu at 1920x1000,
1280x720 (`previews/title-menu.jpg`) and 390x760; the battle UI (`previews/battle-pixel-ui.jpg`). Not
played through: balance of the grown foes on Easy (they are stronger than before).

## 2026-12-06: more room and more variety on the fields (step 2 of the map round)

**Asked for:** each map felt tight, things close to one another; change the design per map, level and zone.

**Done**
- Room behind the field (`terrain.js`): two squares between two buildings, one between a building and
  anything small, half a square between small things; what cannot keep its room is left out. The harbour
  quays had three buildings in a row, which never fit: they now have two (`scenes.js`).
- Walls of trees and rock start further out beside and in front of the field (`WALL_X`, `WALL_FRONT`).
- Breakable rocks and bushes move to a different open spot each level and place (`scatterRocks`), with a
  proper random stream (the first try gave every level the same spot).
- Graves, statues, crystals and icicles stand singly, in pairs or staggered, a different pattern per
  level, instead of one tight even line.
- More choices of what stands behind the field in every zone but the ports (Route 29's back row of
  houses, fence, mailbox and planter jammed together is now two buildings and one small thing).

**Checked:** `npm test` (47, including the layout tests: no blocked team spots or roads, nothing over a
building) and `npm run check`; four levels each of Lavender, Route 29, Mt. Moon and Vermilion started for
real and captured (`previews/step2-levels.png`).

## 2026-12-06: skies over the open fields (step 1 of the map round, approved)

**Asked for:** no edge of the world showing in the corners, rock walls that do not look stacked, and a
pixelcore-style sky or mountains behind the maps where it makes sense ("think and reason well").

**Done**
- Corners: the walls of trees and rock now run far past the picture on every side, and a ground "skirt"
  carries on under them, so no window shape shows where the world ends. Cave, lava and rock mounds stand
  further apart (`gap` in `themes.js`), each row shifted by half, so they no longer pile up in columns.
- Sky (`src/horizon.js`, toolkit `src/pixelpaint.js`): on open places the ground stops just behind the back
  buildings and a painted sky shows above it, moving in held steps (clouds, birds, stars, glints, mist,
  snow, a lighthouse beam, New Bark's turbines, Gyarados in the Lake of Rage). Only where it makes sense:
  Route 1, Route 29, Cerulean Cape, Lake of Rage, both harbours, Lavender (night), Victory Road, Mt. Silver.
  Not caves, forests, the Burned Tower (inside a ruin) or Cinnabar (a lava sea: a horizon looked like the
  end of the world). A place whose back is only partly a ledge stays closed too (the low part looked
  through a notch into the distance).
- No hard line where the field stops: an uneven hedge of bushes or rocks along it, a full row of trees on a
  ledge that reaches the back, and the foot of the sky picture is the field's own ground colour (read off the
  screen) fading into the distance. The camera leaves room above the back buildings for the sky.

**Checked:** every place of every open zone, and Cinnabar, rendered at 1024x768 and 1920x1000
(`previews/sky-review-*.png`, `previews/places-*.png`). Tests and build not yet run for this round.


## 2026-12-06: animated title and maps, Game Boy start menu

**Asked for:** try sprite-stacking (Pokemon sprites) and Blender / Motion Canvas for backgrounds and maps, then
use the `pixelcore` skill: download it and redesign some animation, the main menu and the map screens.

**Done**
- Title picture (`src/titleart.js`) now moves in held 12-per-second steps: two cloud layers at different speeds,
  a pulsing sun, birds, embers, and the forest swaying. It stops itself when the screen goes away and stays still
  with reduced motion.
- Main menu is a Game Boy style start-menu panel (`.plaques` in `screens.css`): header strip, gold main
  row, a ▶ cursor that nudges. Narrow phones hide the strip. The dev bar and Quit keep small pill buttons.
- Map screens: green LCD name plate, a Game Boy message box with a blinking red ▼, slow drifting corner clouds,
  a sea background that scrolls in steps, and glints on the water (`src/mapfx.js`, 6 per second, found from the
  picture's blue pixels).
- Tried and not used: sprite stacking (Pokemon came out as blocky yellow slabs, "this look so bad"), a Blender
  title (flatter than the existing painting), Motion Canvas. pixelcore's own engine would not run: its light
  shader fails to link on this laptop's Intel Iris Xe GPU, so only its ideas are used (whole-pixel motion, held
  steps, a shared clock, layered parallax).

**Fixed afterwards (reported: Pokemon pictures broken on the starter screen):** the service worker kept the
first answer it got for any picture. If the launcher was still building and sent its waiting page (status 200)
for a sprite, that page was kept as the sprite for good. Now the worker never keeps a web page under a picture's
name (cache bumped to `v3`, which drops the bad copies), and the launcher answers 503 to non-page requests while
building. The sprite files themselves were fine (the built game serves `portrait.png` as an image). To get the
pictures back: close the game window and run `npm run play` again.

**Checked:** `npm test` (47), `npm run check`, `npm run build`; title, menu, world map and level path looked at
in the browser at 1280x720 and 390x760 (no sideways scroll, no console errors); 414 glint pixels lit on the
world map. Not checked: very short landscape phones, and how the glints look at the user's own screen size.


## 2026-12-05: effects for the roles

**Asked for:** use the new `pixelfx` skill for fighting effects; four were proposed and approved.

**Done**
- Assassin: a crossed slash when it strikes a foe under half HP. Tank: a shield when hit while drawing foes.
  Bruiser: red beads arc from the foe back to it when a melee hit heals it. Healer: a green ring and rising
  crosses on the friend it is looking after. Enemies' roles show them too (the ring is for your healers).
- `src/classFx.js` draws them live; pixelfx's core and effects are in `src/vendor/pixelfx` (MIT, credited
  in `CREDITS.md`). Triggers are in `game.js`; a repeat on the same Pokemon waits about a second.
- Fixed while testing: the slash was hidden under the attack's own art; the shield was twice as tall as
  Squirtle; the drain was a red blob at melee range.

**Checked:** `npm test` (47), `npm run check`, `npm run build`. Each effect staged in a real fight in the
browser with saving blocked (`previews/class-effects.png`). Not checked: how it runs on a phone, or a
very crowded fight with many of them at once for frame rate.


## 2026-12-04: stats that matter, roles with teeth, choosing who to heal, a story, straighter world maps

**Asked for:** HP and damage reviewed so base stats are not irrelevant; classes that really matter (frail
assassins, tankier tanks, still tied to each one's stats); pick on screen whom a healer heals; more story with
dialogue and a backstory; world-map lines that look normal.

**Done**
- HP, physical and special strength, guard and recharge now come from base stats (`src/content/stats.js`);
  the hand-set `hp` and `power` lines are gone from all 258 unit files.
- Role effects (`PERKS` in `classes.js`) on both sides; foes go for tanks. Shown on the Team screen, with the
  aim card saying when a foe's guard is weak or tough.
- **Who to heal** picker with HP bars and **Auto** (`ui.js`, `game.autoAssist`).
- Story: prologue and a scene before and after each of the 16 big zones (`src/content/story.js`,
  `src/story.js`), replayed from **Story** on the level path. Seen scenes are saved.
- World maps: routes run straight, town names clear of markers, Cinnabar moved right of the region buttons.

**Checked:** `npm test` (47), `npm run check`, `npm run build`. In the browser with saving blocked: picker,
aim card, Team screen, scenes, tutorial, both maps; auto-played levels against the previous version (about as
hard on medium). One run of 2-8 on Hard was lost where the previous version held out, so Hard may be a
little tougher now.


## 2026-12-04: credits completed, pushed to GitHub

**Asked for:** commit and push, crediting everything used. `CREDITS.md` (and its generator,
`tools/fetch-assets.mjs`) now also names the research data, field objects, software, the idea it came from
and the tools that helped; artist names written `<like this>` no longer vanish on GitHub. `previews/` is not
committed.

## 2026-12-04: shores and animation, enemies that hide, Candy Dens, loading screen and UI polish

**Asked for:** trees that look cut, water and lava edges that look right (as in the games), odd flowers, a
harbour edge cut off and a floating Gym; more animation for Pokémon, water and lava; enemies that swim, wade
lava or fly and attack from there so the team has to be chosen; a place to farm EXP Candy (S, M, L, XL); a
loading screen; a smoother UI with more click animations and comforts.

**Done**
- Whole trees and rock mounds; shores and flowing water, lava and ice (`src/shore.js`); flowers given room;
  buildings beside lava stand on land with a base shadow.
- Pokémon bodies hop, land, cheer, breathe and fall (`src/flourish.js`).
- Enemies lurk in water or lava, or stay in the air (`src/content/habitats.js`). Melee cannot reach them
  there unless it can follow; a lurker comes ashore if left alone. Rock types now cross lava too, and a wave
  with nobody for the pool swaps one small enemy for a dweller of that zone.
- Candy Dens (four) and EXP Candy, fed on the Team screen (`src/content/candy.js`).
- Loading screen for the game and for the launcher while it builds (`src/loading.js`, `tools/play.mjs`).
- Polish (`src/polish.js`, `polish.css`): pixel burst and tick on buttons, a ring where you send a Pokémon,
  screens that slide, kept scroll position, notes after buying, selling, teaching and evolving, coins that
  count, EXP bar that fills, Enter on the results. Comforts: 2× speed (F), pause card with Restart, Team
  sorting. Reduced-motion settings are respected.

**Checked:** 44 save tests, content check, build. In the browser with saving blocked: lava lurkers and a
Route 1 flier (melee refused, ranged hit, came ashore), Sprout Den won and the candy fed, launcher shows its
building page first (separate port and throwaway save), menus, pause, restart, speed, tutorial start and
training. No console errors. Olivine Harbor and Cinnabar re-rendered in `previews/`.
**Not checked:** the balance of hiding enemies and den difficulty over a real play-through; the polish by
eye in motion (only still pictures); a phone-sized window.

## 2026-12-04: roads through every level, enemies walk in by them, and map rules

**Asked for:** maps that make sense; a path between the small zones that does not always lead right (up,
down, corners); enemies coming from those places, not out of thin air; the old maps fixed; show the result
to judge. Then, from marked-up pictures: houses not close to the gap, grass not close to a house, no boat on
the road, and note mistakes so they are not repeated. Also asked: look at the Claude-Code-Game-Studios skill
pack and use it for this session only if it helps.

**Done**
- `src/content/routes.js` (new): eight road shapes and five port shapes with openings on any side, and
  eight routes through a level. You come in opposite where you left. The old hand-drawn maps and
  `formations.js` are gone.
- Waves walk in along the roads you did not come by, from out of view. The team leaves by the way on and
  walks in at the next place. The button shows the direction.
- Houses keep back from roads and ledge ends; ledges run unbroken unless a road passes; no grass, pool or
  rows of things in front of a house; boats only on water; trees only behind; tall grass at least two
  squares deep; lamps in pairs and never across a house.
- The tutorial and training ground use a planned field with the road coming in from the left.
- `MAP-RULES.md` (new): each mistake and the rule that came from it.
- Skill pack: cloned into `.tmp/game-studios` with hooks off and nothing installed. It is a large
  design-document and agent process for studios; only the level-design checklist idea (where you enter,
  leave and meet enemies) was useful here. It can be deleted.

**Checked:** 40 save tests (new ones for roads, routes, houses, grass, boats, practice fields), content
check, build. The first level of all 16 big zones rendered to `previews/` and looked at. Two Route 1 levels
played through by script (enemies removed instantly): waves from the right sides, team in and out correctly,
no console errors. Tutorial and training opened.
**Not checked:** a real fight against enemies as they walk in, the tutorial past its first screen, and
pictures of levels 2 to 8 (covered by tests only).
**Still weak:** ponds and lava pools are flat shapes; the same eight road shapes serve every land zone and
every boss place is the same crossroads.

## 2026-12-04: the two harbours rebuilt as planned port towns

**Asked for** (with six map pictures as reference): "some map design feel too much 2d and random places too
much, search for aquatic city or harbour". Approved download: 125 files, 280 KB, Emerald's water-town map
files from github.com/pret/pokeemerald (kept in `.tmp/emerald`).

**Done** (Vermilion Harbor and Olivine Harbor)
- Depth: the water now lies below the street, with stone quay walls and white edging, and swimmers sit down
  in it (`quay` in the `harbor` theme, `buildQuay` in `arena.js`).
- Planned layouts instead of scatter: a house row facing one paved street, lamps and bollards in line,
  straight piers, moored sailboats, stalls and crates in the market, the ship in its own stone dock. Four
  fields each (piers, canal, market, great quay), the harbours' own (`PORT_MAPS` in `scenes.js`).
- Emerald art (tile sets `em_general`, `em_slateport`), buildings copied square for square from the
  Slateport town maps.
- Breakable jars and crates stand in pairs at the far end of each field.

**Checked:** all eight fields rendered; battles in both harbours with no console errors, including a swimmer
in a berth; new pictures whole on `sprites.html`; 37 save tests, content check, build.
**Not done:** Cerulean Cape as an aquatic city and the scattered objects in other zones wait for the verdict
on these two. The tree wall behind the harbour streets still looks flat and dense.

## 2026-12-04: the slow moment starts when you choose the move

**Asked for:** the slow moment right after the move is selected; different sound effects.

**Done:** the moment (dark field, speed lines, slow pace) now starts as you give the order: pressing the
move with an enemy already chosen, or picking the enemy for a waiting move. Before, it started when the
move went off, after the Pokemon had walked up. **Checked:** 37 save tests, content check, build; frame
by frame in a battle, the lines show at once while the Pokemon is still walking.

**Sounds replaced** (approved download: 351 files, 11 MB, from github.com/pagefaultgames/pokerogue-assets
into `public/sounds`, by `tools/fetch-sounds.mjs`). The computer-made ones are gone. 341 move names have
their own recording; the other 33, and Hypnosis (its file is silent), borrow a close one (`BORROWED` in
`sound.js`). Hit, strong hit, weak hit, faint, heal, the slow moment, menu and win sounds are recorded too.
The repository says CC BY-NC-SA 4.0 "to the extent licensable"; the recordings are largely from the
Pokemon games. **Checked:** every file decodes in the built-in browser; a battle fetched and played the
expected ones. **Not checked:** how they sound (no listening possible).

## 2026-12-04: a village theme for Route 29, and houses that hovered

**Asked for:** free theme art besides FireRed's (approved download: *Serene Village* by LimeZu, CC BY 4.0,
622 KB zip, from itch.io; unpacked in `.tmp/serene`). Then, with a picture: "floating house".

**Done**
- New theme `village` made only from that pack: grass, road, water, bridge, trees, five houses, fence,
  sign, mailbox, flower box, bushes and rocks. Route 29 (all eight levels) uses it; no FireRed house or
  tree is mixed in. Its tall grass is drawn by the game, as the pack has none. Credited in `CREDITS.md`.
- A sheet of ready-made squares is a new kind of tile set (`SHEETS` in `tilesets.js`).
- **Floating houses:** a standing picture rests on its bottom edge, and these houses had 4 to 5 empty
  rows under the drawing. Every house and decoration is now trimmed underneath, which also fixes the Fan
  Club house at Lake of Rage (9 empty rows). The village houses also lost the extra soft shadow, which
  showed under their side walls.
- Pieces first picked wrong and corrected after looking at them enlarged: the "mailbox" was two
  mailboxes, the fence ends were corners of a pen, the water square had a shoreline in it.

**Checked:** 37 save tests, content check, build; each village piece in `sprites.html`; eight Route 29
fields and two battles in the built-in browser (no console errors); no `decor.js` thing has empty rows
left underneath. **Not checked:** every one of Route 29's field and level combinations.

## 2026-12-04: real buildings, plots of land, sounds and a slow moment

**Asked for:** (reference pictures and a Legend of Roland video) Center and Mart cropped wrongly; a box of
its own for each sprite; more field shapes; sounds for moves; moves shown by type symbol and physical or
special instead of a picture per move; the slow moment when a skill is used. Then: the gym is broken,
"evaluate each sprite before using it"; "your sprite is so wrong, find another source" (with sheets of
FireRed buildings); "some houses are floating on water... house should have some zones in term of width".

**Done**
- **Buildings are copied from FireRed's own town maps** (approved download: 191 files, 262 KB, from
  pret/pokefirered, kept in `.tmp` except the five town tile sets in `public/tiles`). Before, they were put
  together from square numbers picked by eye: the Mart had two wrong squares, the Center one, and the
  gym's top half belonged to something else. Eleven now: Center, Mart, Gym, seven houses and a lab.
- Houses differ between big zones.
- Each building has a **plot**: free room at each side, and land under its whole picture where there is
  sea or lava behind. Neighbouring plots join. The ship has water under it.
- The cave mouth is a rounded arch and the pagoda tower has a ringed finial.
- Every scenery thing has a box; `sprites.html` shows them all. Ten shared field shapes (`formations.js`).
- Move buttons: type symbol, physical/special/status mark, power. Sounds by move and type, made in the
  browser (nothing downloaded), with a mute button. The slow, dark moment when a skill goes off.
- In a short window the move cards no longer run into the buttons at the top.

**Checked:** 37 save tests (new: boxes, no repeated fields, nothing in the sea), content check, build; in
the built-in browser the buildings on a plain background, fields of nine big zones, and a Route 1
battle (slow moment, move cards at two window sizes, no console errors). **Not checked:** how the sounds
sound (they only ran without errors), and a battle on every field shape.

**Not done:** DS-style and free theme art. The Spriters Resource page asks for a not-a-bot check, so nothing
was taken from there.

## 2026-12-03: buildings, paths, shadows and breaking things

**Asked for:** (screenshots) houses and trees cropped, shadows looking cut off, grass and other broken
things vanishing at once, paths looking cut off where they are thin; then "the thing below it is not the
house, the house is only the part I circle".

**Done**
- The house is three rows now. The fourth row in `decor.js` was the top of a different building.
- The gym no longer carries patches of sand and grass beside its roof.
- Standing pictures no longer sink into the ground; trees lost their second shadow; shadows are soft.
- Tall buildings have shorter roofs, and the camera shows a little more above fields that have them,
  more again when they stand on a ledge.
- Nothing is placed against the front of a building.
- Paths are painted by `src/paths.js`, with edges and rounded corners at any width.
- Burning grass shakes, glows, chars and goes, with flames and a scorch mark. Breakable things shudder,
  come apart and fade.

**Checked:** 34 save tests, content check, build; in the built-in browser a Route 1 battle (burning grass,
a breaking rock) and pictures of fields with buildings. Not watched: a small tree breaking.

## 2026-12-03: trees no longer drawn across the ledges

**Asked for:** (screenshot) "these trees here are having sprites conflicted with the wall?"

**Done:** the trees of a field's side walls that stood just in front of a ledge were tall enough to cover
its face. `terrain.js` now leaves that strip empty on every field.

**Checked:** 34 save tests (one new for this), and in the built-in browser Route 1 in a battle plus
pictures of five other ledge fields.

## 2026-12-03: Johto, route-like fields, roles, calmer fights, dev mode

**Asked for:** (with a gameplay video of Legend of Roland as the pace to match) no mixed-up sprites or
height errors, flyers higher, slower fights, role moves (tank draws, assassins dash, setup moves); Gen 2
and Johto as map 2; classes with physical and special damage; stand still while charging, Speed boosts
that show, tidier controls; fields that make sense and mimic real routes, with background scenery; all
levels and Pokémon open for development.

**Done**
- Scenery no longer overlaps cliffs, ramps or ponds; flyers float higher; moves and warnings are slower.
- Pokémon #152 to #251 (sprites downloaded, about 13 MB, approved); top level raised from 60 to 80.
- Roles, base stats, physical and special moves; a signature move per role (beyond the games' lists).
- Charging enemies cannot be pushed; Speed changes walking, wind-up and strike speed; selection rings,
  number keys on cards, compact potion tray, "ready in Ns" message.
- Johto: 8 big zones, 64 levels, own world map, opens after Kanto. Waves reuse the shape of a Kanto zone
  with Johto Pokémon.
- 48 drawn battlefields (`scenes.js`), three per big zone, with houses, a ship, lighthouses, towers,
  graves, crates, crystals behind them. Building art is from the FireRed tiles already downloaded; the
  rest is drawn in `src/pixelart.js`. Nothing new was downloaded for this.
- Dev mode on the main menu. Pokédex shows Kanto and Johto.

**Checked:** content check, 33 save tests (new: every field can be crossed, dev mode, Johto opens), and in
the built-in browser: the Johto map, all fields as pictures, a battle on Route 1, the role moves. Not
played through: Johto's difficulty and the new level cap.

## 2026-12-03: research files on every Pokémon and move

**Asked for:** research on all Pokémon and moves, with physical and special damage and defense, as .md files
(one per Pokémon), with classes such as tanks.

**Done**
- Downloaded PokeAPI .csv files (about 12 MB, approved) into `.tmp/pokeapi-research/`.
- `tools/research.mjs` writes `research/`: 1025 Pokémon pages, 902 moves split into physical, special, status
  and Z-Moves, 11 stat classes and 3 tags (healer, self-healer, booster), top-50 rankings and an index.
- The classes are our own rules from the shape of the base stats. The game itself is unchanged and still has
  no Defense or Sp. Def.

**Checked:** links between the files resolve, a few well-known Pokémon match their known stats.
94 newer moves have no English description in the data.

## 2026-12-03: young Pokémon start with weak moves of their own

**Asked for:** "it doesn't mean that pokemon won't have moves, have some of their default move / not too strong
one". This replaces "strictly like games" for the empty early slots.

**Done**
- `learnsets.js`: up to two weak attacks from level 1, taken from the unit's `skills` and then from its game
  list (at most 45 power, 50 if it has nothing milder; no area-hits-friends, one-hit or warned moves).
  Ralts and Gardevoir have nothing mild, so they get their mildest. Healers also get Life Dew. All other
  moves still come at the games' levels.
- Removed the 15%-per-empty-slot boost added earlier today, and the tutorial's borrowed move.

**Checked:** content check, 26 save tests, build. In the built-in browser: starter team screen and move
buttons, the tutorial's move lesson, no console errors; a simple bot with each starter alone won 1-1 on Easy
without potions with 72 to 86% HP left.

## 2026-12-03: learn lists and move levels of the games

**Asked for:** "yes, make the learnsets and move levels match the games". Chosen: download PokeAPI's data;
add every missing move, stat and status ones included; strictly like the games (slots stay empty until the
real level).

**Done**
- `tools/learnsets.mjs` writes `src/content/gameLearnsets.js` (FireRed/LeafGreen; a later game for the few
  Pokémon not in those). The 11 MB `pokemon_moves.csv` was deleted afterwards; `.tmp/pokeapi-data/moves.csv`
  stays.
- `src/content/gameMoves.js`: 219 added moves with their looks. `src/moveRules.js`: stat stages, screens,
  weather, spikes and the special moves.
- The repeating attack is one known at level 1. Abra, Cubone, Ditto, Jigglypuff, Magikarp, Mr. Mime and Ralts
  have none and keep a plain one. Empty slots on the Team screen, party cards and move buttons say what is
  learned when. The tutorial lends the first real move for practice.
- Balance, added by me because the missing moves made level 1-1 clearly harder: the repeating attack is 15%
  stronger per slot without an attack; an attack that cannot affect a foe at all still hits at 60%.
- Transform copies the target's real moves at your level, not its simpler enemy set.

**Checked:** content check (352 moves), 25 save tests, production build. In the built-in browser: every move
fired against dummies with no errors, and the 219 new ones also against real enemies; spot checks of stat,
status, screen, weather, healing and special moves; Transform and its undoing at the next place; empty slots
in battle and on the Team screen; the tutorial's move lesson (Squirtle). A simple bot with each starter alone
won 1-1 on Easy without potions with 55 to 73% HP left (before the learn lists: 71% or more).

**Not checked:** each of the new moves' effects one by one, and how they look; play by a human; Pokémon other
than the starters at low level; Medium and Hard.

## 2026-12-03: easier and slower, real evolution levels, moves that act right, tutorial

**Asked for:** still kinda hard; moves need to be correct (Body Slam is, Dig looks like Body Slam); attacks
slower; a small cutscene and tutorial with very easy enemies at the first start; evolutions at the levels
of the games (Charmeleon 16, Charizard 36).

**Done**
- Slower: `PACE` in `battle.js` (moves take 1.35x as long and recharge 1.35x slower, slower shots and
  effects, longer red-zone warnings). Easy enemies: 75% HP, 55% power, at most 3 per wave. Medium and
  Hard also lowered. New saves start with 5 potions.
- Evolution levels of the games in 76 unit files; level cap 60; XP curve and level pay adjusted. Forms
  already evolved in an old save stay evolved.
- Motions: new burrow, punch, chop, chomp, swipe, roll, peck, lash and wave. Dig tunnels unseen (with
  earth thrown up) and cannot be hit while under. Bites, punches, claws, tails and others reassigned.
- Tutorial (`src/tutorial.js`, `src/tutorial.css`): scene with Prof. Oak on the real field, then 8 lessons.
  New save field `tutorialDone`. Replay from How to play.

**Checked in the built-in browser:** content check, 23 save tests, production build; Dig underground and
popping up; every lesson in order, ending into level 1-1; Skip, Leave and replay; layout at 812x375. A
simple bot with each starter alone won 1-1 on Easy without potions, never below 71% HP.

**Not checked:** by a human (feel of the pace and difficulty, wording of the tutorial); the lessons by
mouse alone (orders were given from the test handle, the potion by simulated drag); higher levels and
Medium/Hard after the new numbers.

**Open:** "moves need to be correct" was read as how they look and behave. Which moves each Pokémon learns
(and at what level) is still by type, not the games' learn lists.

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

## 2026-12-02: wild Pokémon in waves, potions, bag, egg odds, new effects

**Asked for:** more move effects, none reused; sprites covering each other; check every map for height
problems; normal Pokémon again (type advantage) with simple attacks; enemies arriving in waves with some
walking in so you can use the surroundings; a guaranteed healer in the first egg and odds per egg rarity;
a preview of waves and rewards; a Bag you can sell from; potions you carry and drag onto a Pokémon; your
Pokémon a little faster; area moves that can hit friends, like Earthquake.

**Done**
- Enemies are normal Pokémon again (with machine ones only here and there): small, big, mini boss, boss.
  Their basic attacks are slower and recharge slower; every skill, whatever kind of move, shows its red
  shape on the floor first and lands 1 to 1.25 s later. Enemy projectiles fly at 65% speed.
- New area lists (a script wrote them): each place has 2 or 3 waves. Waves walk in from beyond the right
  edge; a 4 s lull follows when one enemy is left. Level 4 has a mini boss, later levels have mini bosses
  near their end, and level 8 ends with the boss.
- Your Pokémon walk 30% faster (`RULES.heroSpeed`).
- Egg odds table per egg rarity (Common egg: 70% Common...), shown on the Eggs screen; the first egg of a
  new game always holds a healer (Clefairy, Jigglypuff or Happiny). Old saves do not get it.
- Potions are carried (Potion, Super Potion, Revive): bought in the Shop, found in rocks, dragged from a
  tray onto a Pokémon or its card; click-then-click also works. Bag sells items and potions.
- Level path has "Waves and rewards": every wave, the types you will meet, coins, EXP, egg odds, item drop
  chance and what opens.
- Area moves with `friendly: true` (Earthquake, Surf, Explosion, enemy Quake) hit friends in their radius.
- Fighters: attackers take places round a target, allies keep 0.3 and foes 0.65 between them, single trees
  moved off the middle of the field. Fixed a bug where walkers cut the corner of a rock or tree and froze.
- Maps: an automatic check of 8 places by 4 field shapes found a team spot on a ledge and a rock on a
  ramp (both fixed); ledges now run back and out to the sides as one plateau, so trees behind them stand on
  it.
- Effects: 158 new sheets from PMD (about 1 MB) and `looks.js`; no two of the 133 moves now share a look
  (checked by a script).

**Choices made without asking**
- Which Pokémon each place sends and how many waves; lull 4 s; potion prices (40, 110, 300) and healing
  (35%, 70%, revive 40%); item sell prices (20, 60, 150, 400 per star); egg contents numbers other than the
  70% you named; a 30% hero speed rise; which moves hurt friends.
- Old saves got 5 potions to start (they used to carry some per Pokémon).

**Tested**
- Content check, 21 save tests (new: first egg is a healer, egg contents, supplies, selling), build.
- In the browser: waves walking in and the lull, drag and click potion use, revive, Bag, Shop, Eggs,
  18 maps, a dozen of the new effects, Earthquake hurting only the nearby friend, a red-zone skill.
- Not checked: all 133 effects one by one (only a dozen); balance of the new enemies and waves; phones.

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
