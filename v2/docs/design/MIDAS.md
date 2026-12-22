# Midas-Vane, the Blood-Auditor · design (proposed, 4.6d)

**Status:** approved by the owner (2026-12-16), with the three open choices as proposed. As built (4.6d), the builder changed three things, listed under [Builder's changes](#builders-changes-46d).

**Inputs:**
- The BOSSES formula, and its hook for him: the more you hit him, the more coins he scatters as hazards. Greed punishes greed.
- STORY: High Treasurer; he found the ledger of sacrifices kept as tithes.
- His lock, `refs/locked/midas-turn.png`, with its notes.
- The Hoard Chamber as built in 4.6b.
- The [V1 trace](../reviews/baselines/midas-v1.md).

## Who he is in the fight

He was the Church's High Treasurer. He kept the accounts honestly until he found the ledger that counted sacrifices as tithes. Greed shows as hoarding: he cannot let a coin go. Every coin knocked from his robe has to come back to him, and he will cross anything to collect it.

He fights like an auditor, deliberate and exact. He marks where the Vessel stands, weighs it with the scales on his yoke, and stamps the account closed.

## The arena: the Hoard Chamber (as built)

- **Floor.** One screen. The flat floor runs from x 32 to 608 (576 px) at feet 312, with solid walls on both sides.
- **Ledges.** A ledge on each wall, x 32–96 and x 544–608, 64 px above the floor. The coin mound in front of each one walks like a stair, so the Vessel reaches them with a plain jump. They are the one place above his floor moves, and they are reached without the wall jump.
- **Light shafts.** Three narrow shafts fall from cracks in the vault, at about x 213, 300 and 428. They are harmless in phase one, and are used in phase two.
- **The hanging scale** above the centre is set dressing. It never falls.
- **Entry.** The Vessel enters by the west door (x 32) and arrives on the west mound.

## Body, turning and ways past him

- **Standing.** 36 × 72 px, four and a half times the Vessel's height (the owner's rule is at least two to three times). The Vessel can neither jump him (apex 43 px) nor pogo off his crown while he stands.
- **Drawn from the lock.** The crown is grown into his skull. He wears a dull-gold face mask with dark eye cuts and no glow. His robe was ledger-black in the lock; since 4.11 it is wine-red under a pale cape edged in gold (the Treasurer, [review](../reviews/m04-keeper-midas.md)). It is sewn with coins, with a coin-button placket down the front that the struck coins come from. The scales sit on his shoulders as a yoke, with a pan hanging at each side, and the ledger is chained to his hand.
- **Moving.** He walks at 0.6 px a tick. To turn he stops for 16 ticks and swings the yoke round, a plain cue.
- **Ways past him:**
  - under the Audit's glide, where the hem of his robe rises 40 px off the floor;
  - over him while he counts on his knees after a Collection (34 px tall, pogo-able);
  - up the ledges.

  The base dash has no invulnerability, so it is never an answer to his body.

## The gimmick: struck coins, and the Collection

- **Every hit knocks a coin from his placket.**
  - The coin arcs away from the Vessel and comes to rest on the floor where it lands.
  - Coins in flight or lying still are **harmless**. They are loose money, drawn bright gold and spinning slowly, so the player can see how much they have knocked loose.
  - At most 12 lie loose at once. Past that, a hit knocks nothing.
- **The Collection** is his signature move and the payoff for the gimmick.
  - **Tell:** he opens the ledger and lifts the yoke. Every loose coin rises a few px, rattles and glows (36 ticks).
  - **Active:** the coins slide back to him along the floor, at 4.5 px a tick and 10 px tall, all at once.
  - **Answer:** coins between the Vessel and him never reach it, but every coin on its far side passes under it. The player can:
    - jump each one that passes (the Coin Scarab's lesson);
    - stand on a ledge, which every coin passes beneath;
    - step to his side of the coins before the tell ends.
  - **Punish:** he takes the coins back and kneels to count them. The kneel lasts **30 ticks plus 4 for every coin**, up to 78. So greed is punished both ways: more hits mean more coins to jump, and also a longer opening.
- **When he collects:**
  - always once 6 or more coins are loose;
  - never with fewer than 2 loose;
  - otherwise by weighted pick.

## Phase one

| Move | When | Tell (pose · sound) | Active | Answer | Punish |
| --- | --- | --- | --- | --- | --- |
| **Ledger Slam** | Vessel within 70 px in front | Raises the chained ledger overhead in both hands, chain rattle (32 ticks) | Lurches 10 px and slams the ledger down in front: 56 px, 30 tall, 6 ticks | Step back out of its 56 px reach (the Brass Bailiff's lesson: read the raised weapon, then punish it in the floor) | 44 ticks: the ledger is stuck shut in the floor, and he can be cut |
| **The Weighing** | 60–220 px in front | Tips the yoke: the near pan rises high, the far pan drops, creak of beam (30 ticks) | The low pan swings out along the floor 120 px in front, 12 tall, and back | Jump it going out and again coming back | 30 ticks while the beam settles |
| **The Audit** | Any range, mostly far | Writes in the ledger. A gold ledger line marks the Vessel's x **at the start of the tell**: 40 px of floor, chime (36 ticks) | Rises with his hem 40 px off the floor and glides onto the mark over 24 ticks, then stamps it: 48 px, 40 tall | Move off the mark, or run under his glide to get behind him (as Malakor's slam) | 48 ticks: the stamp sets him on one knee, 40 px tall |
| **The Collection** | By the coin rule above | As above | As above | As above | 30 + 4 a coin, up to 78 |
| **Back Tally** | Vessel behind him, within 40 px | His elbow jerks back, a coin clicks (18 ticks) | The ledger chain swipes 40 px behind him, 36 tall, 6 ticks | Step back or jump | 24 ticks |

- **Reveal and opener.**
  - He turns from the scale and sweeps a hand across his placket, and 4 coins scatter across the floor. The music starts on that move.
  - The opener is fixed: Audit, Ledger Slam, then Collection. In its first ten seconds the fight teaches the gimmick with coins the player did not have to earn.
- **After the opener:** weighted picks by distance and side, never the same move twice in a row, plus the coin rule.

## Phase two: Insolvent (at 50% HP)

- **The beat.** The placket bursts and every coin left on him (8) spills across the floor at once. He drops the ledger's chain and holds the book open in one hand. The three light shafts flare, and the music lifts.
- **Faster.** Recoveries shorten by about a third, except the counting kneel: it is the gimmick's payoff and stays as long.
- **Two coins a hit.** The cap rises to 16.
- **New move: Dividend.**
  - **Tell:** he raises the open book to the cracks. The lit floor patch under each shaft brightens and coin dust starts to fall (42 ticks).
  - **Active:** coin pours down all three shafts, each 20 px wide, for 40 ticks. Every coin that lands stays loose.
  - **Answer:** stand between the shafts. The gaps are over 60 px wide.
  - **Punish:** 30 ticks.
  - **Rule:** he uses it at most once between Collections, so the coins it adds are always collected before it comes again.
- **The Audit chains:** in phase two a second mark follows the first, and he glides twice. The second stamp leaves the long punish.

## HP, stagger and length

- **HP: 720**, which is 36 Oathblade hits. Malakor takes 26 and Aurelia 42. Weapon damage never changes as Relics are given (owner, 2026-12-06).
- **Stagger:** 5 hits within 2 seconds make him kneel for 70 ticks, as with Malakor. A stagger knocks no extra coins loose.
- **Length:** aim for 95–110 seconds once learned, measured as Aurelia's was.

## The end

At zero HP he drops to his knees among the coins, closes the ledger and holds it out to the Vessel. The Relic draws the Sin, and a lock on the Great Door breaks.

His last line is plain, with no quotation marks: he kept counting because the names in that ledger deserved one honest reader, and now it has one. The ledger stays on the floor for 4.6e's altar beat.

## Lead-up (as built in 4.6b and 4.6c)

| Room | Teaches | How |
| --- | --- | --- |
| Counting Hall | Get behind a guarded front; punish a weapon stuck in the floor | The Brass Bailiff: the Ledger Slam in small |
| Hoard Descent foot | Jump a low roller; strike what lies helpless | The Coin Scarab: the Collection in small, and its kneel |
| Balance Bridge | Rest, then a short runback | The shrine. The runback to the arena is about 15 seconds. |
| Hoard Descent | Gold light means coin | Every Vault room shows the slow gold motes in its light shafts. They become Dividend's pour. |

No room is added. Hoard Descent foot, the room before the arena, has its Scarab on a side landing off the main path, so the walk to the arena door stays quiet.

## Fairness checks to prove when built

- **Every move** is avoided at zero Relics, starting from every floor spot, with traces at 60 Hz.
- **The Collection** with 16 coins is cleared by:
  - jumping, from every spot;
  - standing on either ledge;
  - stepping to his side.
- **Coins:**
  - they never come to rest on a ledge, a mound top or under a light shaft's patch;
  - they never land inside the Vessel's box.
- **His body** never pins the Vessel against a wall without an answer: the glide passes over, and the kneel can be jumped.

## Open choices for the owner

1. **Are struck coins harmless until called?** The alternative, hot coins that hurt while they fly, punishes every hit at once. I think that is unfair at point-blank range.
2. **The counting kneel growing with coins.** This is the risk-and-reward heart of the fight.
3. **HP 720 and the 95–110 second target.**

## Builder's changes (4.6d)

- **HP 800, not 720 (40 hits).** At 720 a practised clear took about 87–94 s, short of the 95–110 s target. Measured as Aurelia's was (late reactions, two cuts an opening, one opening in seven let go), 800 gave a mean of 101.6 s over eight runs (95.5 s once the rise below was added). Her HP was tuned the same way.
- **A 30-tick pause between moves** (Malakor's is 18), part of the same tuning.
- **He rises from every kneel over 12 ticks** (the count, the stamp, the stagger), and his body is harmless while he rises; a Vessel still inside him once he stands is pushed out to the nearer side, unhurt. Before this his body grew from 34–40 px to 72 in one tick and could strike a Vessel pogoing on him with no tell (critic round 1). The burst into phase two also waits until he is up. (A first version held the rise while the Vessel was over him; pogoing could then keep him kneeling, and a practised clear fell to 63 s, so the hold was dropped.) With the rise, the practised clear measures 95.5 s.
