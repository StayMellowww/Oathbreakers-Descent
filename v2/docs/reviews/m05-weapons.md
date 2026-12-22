# 5.4b: the weapon review

All eight weapons measured, and options for two of them. **The owner approved both recommendations (2026-12-22), and they are now the real rules:** the slower Twin-Spear and the Chain-Whip at 21 ([after](m05-weapons-after.json)). Tool: `node v2/tools/weapon-review.mjs` ([numbers](m05-weapons.json)).

## A correction to 5.1
5.1's careless player struck from 30 px with every weapon. From there the Wing-Blades and Chakram mostly miss, and the Oathblade only just reaches. Long weapons looked stronger than they are, and short ones far weaker. This review runs both that player and one who closes to nine tenths of each weapon's own reach.

## The eight, as they are
Damage is against a still target, with every blow landing. Reach is from the Vessel's middle to the target's edge. Wins are of 140 careless fights at three Wards (seven Keepers, 20 each).

| Weapon | Reach | Damage a second | Soul a second | Wins, own range | Wins, 30 px |
| --- | --- | --- | --- | --- | --- |
| Oathblade | 28 | 67 | 20 | 52 | 3 |
| Chain-Whip | 50 | 39 | 12 | 14 | 10 |
| Wing-Blades | 23 | 64 | 14 | 32 | 0 |
| Greatsword | 43 | 56 | 16 | 18 | 13 |
| Bell-Staff | 39 | 49 | 18 | 23 | 21 |
| Chakram | 28 | 51 | 18 | 34 | 8 |
| **Twin-Spear** | 42 | **69** | 18 | 45 | **58** |
| Scythe | 40 | 53 | 15 | 21 | 21 |

- **The Twin-Spear is out of line, though not by its wins alone.** Every other weapon pays for reach with damage. It has the most damage of all and long reach too.
- **The Chain-Whip pays too much.** The longest reach, by far the least damage, and the fewest wins. It alone cuts through shields.
- **At full strength** (8 Wards) careless play wins 92 to 129 of 140 with every weapon at its own range. The Keepers were tuned for three Wards. The Archbishop is the fight for eight, and his blows take two.

## Twin-Spear options
| Option | Reach | Damage a second | Wins, own range | Wins, 30 px | Malakor, 30 px |
| --- | --- | --- | --- | --- | --- |
| Now | 42 | 69 | 45 | 58 | 19 of 20 |
| **Slow: 18 ticks' recovery, not 11** | 42 | 51 | 34 | 34 | 1 |
| Short: 72% of its reach | 31 | 69 | 46 | 38 | 1 |
| Both, by less: 85% reach, 15 ticks | 36 | 57 | 36 | 39 | 3 |

**Recommended: Slow.** It keeps the reach that makes it a spear, and its damage falls in line with the Bell-Staff's and Scythe's. The shadow's thrust, 21 ticks after the first, lands just as the recovery ends, so it fills the pause. Shorter reach alone changes nothing for a player who steps in. A slower wind-up, a weaker thrust with a stronger shadow, and no shadow at all were also tried; none did better on both counts.

## Chain-Whip option
A blow of 21, not 17: 48 damage a second, and 17 and 27 wins. Recommended. It stays the longest and the lowest.

The other six: leave as they are.

## To try
`?room=hoard-chamber&weapon=6` and `&weapon=1`. The trial links are gone.

## Limits
- **Midas-Vane and Obediah are soft to a careless player at close range with any weapon.** The starting Oathblade beats Midas-Vane 19 times of 20, Obediah 14 and Syrinx 10 that way. That is a matter of those Keepers, not of the weapons, and is left for the owner to decide.
- The players are scripts that dodge nothing. No one has judged the options by hand, and techniques were measured only against a still target.
