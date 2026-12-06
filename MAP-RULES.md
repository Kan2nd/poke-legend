# Map rules, and the mistakes behind them

Read this before making or changing any battlefield or sprite. Each rule comes from something
that went wrong and had to be pointed out.

## Looking right

| Mistake | Rule now |
|---|---|
| Houses stood right beside a gap in the ledge, or leaned over it (Route 1) | A house, tower or cave mouth keeps well back from a road and from the end or step of a ledge. |
| A ledge had a break in it where no road went | A ledge is one straight shelf. It only stops where a road goes out to the top; with no road there it runs right across. |
| Tall grass sat right against a house; ponds and lava did the same | The back corner in front of a house keeps no grass, pool, trees or rows of things. |
| Thin strips of grass were left at the foot of ledges | Tall grass is at least two squares deep, or it is mown. |
| Sailboats ended up on stone, because opening the team's entrance filled in the water under them | A boat is moored only on water that is wider than the boat. Anything fixed is checked against the *finished* field, not the shape it started as. |
| Tall trees in front of the field covered the road | Trees stand only behind. |
| Statues and crystals in two front rows piled on top of each other | One line in front. |
| Houses floated above the ground, or on water | Every building stands on ground, with its shadow under it and land all round. |
| Buildings were cut badly (Gym, Center, Mart) or put together by hand | Copy whole squares from real town maps. Look at each sprite alone (`sprites.html`) and on a field. |
| Things scattered at random, no sense of place | Lay a place out as a plan: a road, what is beside it, what stands behind. |
| The road always led right, and enemies appeared from nowhere | Roads turn all four ways, and enemies only walk in by a road. |
| Trees and rock mounds were built without their bottom row, and the harbour wall from half trees, so they looked cut off | Anything standing is built from whole map squares, trunk and base included. |
| Water, lava and ice were flat shapes with hard edges | Every liquid has a shore made like the games' own, and it flows. |
| Movement in the water was too faint to notice | Compare two pictures a second apart: the flow must be plain to see. |
| Flowers half hidden under other things looked wrong, as if they had no square round them | A flower has its square to itself. |
| The Gym seemed to float, with lava running under its roof | A building beside lava stands on land wider than itself, with a shadow at its base. |
| Pokémon "in" a pool crept to its rim and looked like they stood on rock | Whoever lives in a pool keeps a little way in from the edge. |

## Screens

| Mistake | Rule now |
|---|---|
| World-map routes ran as long slanted lines across the country, and zone markers hid town names. | Routes go straight across or straight down. A town where a marker stands gets no name; each other name gets a side (`MAPS` in `worldmap.js`) clear of every marker and button. Look at both regions. |
| A class name already used by another stylesheet (`.tip`) threw a battle message off the screen, then restyled the loading screen's tip | Search every stylesheet before naming a class; give it a specific name. |
| A new menu style made the small quiet buttons (dev bar, Quit) transparent. | After restyling a shared class, look at every place it is used, not just the main one. |
| An animation library was adopted before checking it runs: pixelcore's light shader fails to link on the user's Intel Iris Xe GPU. | Run a new engine on this machine first; if it fails, take its ideas and write plain canvas/CSS. |
| Sea glints sized for a small picture were invisible on the 992-px map art. | Size overlay effects to the picture's real pixel scale, then zoom in and look. |
| Sprite stacking turned Pokemon into blocky slabs; a Blender title looked flatter than the painting. | Try a new art method on one real Pokemon / one real screen and show it before building on it. |
| A sky was put behind every map, even Cinnabar's lava sea, and a ledge across part of the back looked through a notch into the distance. | A place gets a sky only if it is out in the open and its back is level all the way across; say why for each place before painting it. |
| The field's ground stopped in a ruler-straight line against the sky. | Hide where the ground stops: a hedge or rocks along it, trees on a ledge that reaches it, and the sky picture's foot in the field's own colour. |
| The ground's shape was laid flat in a new way and the harbour's sea, which reused it, was turned twice: the sea vanished and the quays showed grey stone. | Before changing anything shared (a geometry, a texture, a class name), find everything that uses it and look at each. |
| The new title's window was called `.party`, which the battle's party bar already styled: it came out white. | Search every stylesheet before naming a class (again): name new UI pieces with a prefix (`w-party`). |
| Cutting the corners off square ponds gave puzzle-piece shapes. | Keep the games' own pond shape: rectangles with rounded shore tiles. |
| Breakable rocks stood in the same spot on every level: a little random generator gave nearly the same first number for nearby seeds. | Use a mixing random stream (mulberry32) for anything seeded by level and place, and check several levels side by side. |
| Pictures taken while the browser pane was in the background were stale (its animation loop was paused). | Draw the frame directly before capturing it (`__game.step`, the title's `scenes.render`). |

## Battle effects

| Mistake | Rule now |
|---|---|
| A new effect was drawn in the units' layer and the attack's own art covered it. | One-time effects go above the move effects (renderOrder over 5000); look at them during a real attack. |
| An effect sized for its library's stick figure towered over the Pokemon. | Size a borrowed effect against a real Pokemon sprite on the field. |
| An effect that travels between two Pokemon turned into a blob at melee range. | Give it a shortest path (arc it overhead) and check it with the two touching. |

## Before saying a map is done

1. Render every field and **look at each one** for: things touching or crowding each other, things
   on a road, boats on land, buildings at an edge or gap, anything that leads nowhere.
2. Passing tests is not the same as looking right. When something looks wrong, add a test for it too.
3. Show the pictures to the player to judge before calling it finished.
   The tutorial and training fields count too: they are easy to forget.
4. A fix for one picture goes into the rule, so every big zone gets it.
