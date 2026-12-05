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

## Before saying a map is done

1. Render every field and **look at each one** for: things touching or crowding each other, things
   on a road, boats on land, buildings at an edge or gap, anything that leads nowhere.
2. Passing tests is not the same as looking right. When something looks wrong, add a test for it too.
3. Show the pictures to the player to judge before calling it finished.
   The tutorial and training fields count too: they are easy to forget.
4. A fix for one picture goes into the rule, so every big zone gets it.
