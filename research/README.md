# Pokemon research

Made by `tools/research.mjs` from [PokeAPI](https://github.com/PokeAPI/pokeapi) data. Run it again rather than editing these files by hand: it overwrites them.

## Where to look

- [All Pokemon in one table](pokemon-index.md); one file each in `pokemon/`
- [Top 50 rankings](rankings.md): physical damage, special damage, physical defense, special defense and more
- Moves: [physical](moves/physical.md), [special](moves/special.md), [status](moves/status.md), [Z-Moves](moves/z-moves.md)
- Classes: below, one list each in `classes/`

## Classes

Every Pokemon has one class, from the shape of its base stats. These are this project's own rules, not an official system; they are in `classOf` in `src/content/classes.js`.

| Group | Pokemon | Meaning |
|---|---|---|
| [Tank](classes/tank.md) | 117 | Takes both physical and special hits well, and does not hit very hard. |
| [Physical Wall](classes/physical-wall.md) | 53 | A tank with much more Defense than Sp. Def: stops physical attackers. |
| [Special Wall](classes/special-wall.md) | 36 | A tank with much more Sp. Def than Defense: stops special attackers. |
| [Bruiser](classes/bruiser.md) | 215 | Hits hard and is sturdy, but slow. |
| [Physical Sweeper](classes/physical-sweeper.md) | 109 | Fast with high Attack. |
| [Special Sweeper](classes/special-sweeper.md) | 95 | Fast with high Sp. Atk. |
| [Physical Attacker](classes/physical-attacker.md) | 100 | High Attack, without being fast or sturdy enough for the groups above. |
| [Special Attacker](classes/special-attacker.md) | 50 | High Sp. Atk, without being fast or sturdy enough for the groups above. |
| [Mixed Attacker](classes/mixed-attacker.md) | 79 | High Attack and high Sp. Atk, fast or not. |
| [Speedster](classes/speedster.md) | 64 | Speed stands out more than anything else. |
| [All-rounder](classes/all-rounder.md) | 107 | No stat group stands out. |

## Extra tags

| Group | Pokemon | Meaning |
|---|---|---|
| [Healer](classes/healer.md) | 54 | Learns a move by level that heals a teammate (Heal Pulse, Floral Healing, Life Dew, Wish, Jungle Healing, Lunar Blessing, Revival Blessing). |
| [Self-healer](classes/self-healer.md) | 232 | Learns a move by level that heals itself. |
| [Booster](classes/booster.md) | 461 | Learns a move by level that sharply raises its own stats. |

## What the numbers mean

- **Attack / Defense** are for physical moves; **Sp. Atk / Sp. Def** for special moves.
- **At level 50:** perfect IVs, no EVs, neutral nature.
- **Physical / special bulk:** level 50 HP × Defense (or Sp. Def) ÷ 100. Higher survives more.
- **Higher than:** the share of all Pokemon with a lower number.
- **Sweeper or attacker:** a hard hitter is a sweeper if Speed is its stand-out stat or is 100 or more.
- **Tier**, from the stat total: Early under 350, Middle 350–449, Strong 450–539, Elite 540 and up.
- **Moves** come from the newest main game that has the Pokemon, named above each table. "Learned by" counts level and TM learners.
- A blank effect (—) means PokeAPI has no English description for that move yet.
- Class, stats and abilities are for the usual form; other forms are listed on the same page. Egg and tutor moves are left out.
