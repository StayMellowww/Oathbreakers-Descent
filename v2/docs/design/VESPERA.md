# Vespera, Bound Archangel · design (approved, 5.2)

**Status:** approved by the owner (2026-12-22) with the recommended choices, except that she dies if she is beaten and not freed. Built in 5.5 with the numbers in the [review](../reviews/m05-vespera.md): her health is 800, not 1,200.

**Inputs:** the [BOSSES](BOSSES.md) formula, [STORY's finale](STORY.md#the-finale), her lines in `narrative.js`, and the [V1 trace](../reviews/baselines/vespera-v1.md).

## Who she is in the fight

She does not want this. Divine law makes her obey the Archbishop's Office, and his last command is to guard his Door. So her body fights well, and her voice begs the Vessel to go back. At four locks she told the player what this would be: his command pulls at me harder each time, like a hand on a leash.

The Keepers were each ruined by a Sin. She has none. She is a good soldier under a bad order.

## The gimmick: the leash

A chain of pale light runs from her collar to the sealed gate behind her. **She must guard the gate, and the Vessel can use that against her.**

- **Get past her and set foot on the gate's step.** She has left her post, so the command drags her back to it.
- **The chain pulls tight (24 ticks), then hauls her along the floor** at 8 px a tick, on her back, toward the Vessel. Jump her as she comes.
- **She lands at the foot of the gate and kneels for 72 ticks:** four Oathblade cuts, the best opening in the fight.
- **The further she was drawn from the gate, the longer the kneel:** 48 ticks at the least, 72 from 240 px or more.
- **After a haul she is wary.** For her next two moves she keeps within 120 px of the gate, so the trick can't simply be repeated.
- **Nobody can stay on the step.** The seal on the gate brightens for 40 ticks, then burns the step for 12. Walk off it.

Every move below leaves one way past her, so the question in each exchange is: strike now, or run for the gate?

The fight can be won without the leash. It is only slower.

## The arena: before the sealed gate

- One fixed screen, a flat floor at feet 312 from x 32 to 608, solid walls and no ledges. Nothing here is answered by going up.
- The Vessel enters from the west. The gate fills the east end, with its step at x 528–592.
- Through the bars, something very large breathes. It is never shown before Ending B.
- The west door closes once the Vessel crosses x 112. The rest shrine is in the passage outside (5.4).

## Body

- About 96 px tall, six times the Vessel's height, with wings that open to about 150 px. The hub's stooped figure standing up straight for the first time. The hub figure must be recoloured to match (5.4).
- **Bright white and gold (owner, 2026-12-22):** blonde hair, white wings, a white gown with a gold hem under white and gold plate, a straight sword and a golden lance. Her golden halo is plainly broken.
- **The collar is black iron,** the one dark thing on her, with a cold light in its seam. The chain is iron wrapped in that same light, bright enough to read the fight from.
- **Not Aurelia:** Aurelia is hooded and faceless, gold-winged, with a bell staff. Vespera shows her face and hair, and her wings are white.
- Her body (26 × 84) costs a Ward to touch, except while she is hauled or kneeling. Her wings and halo never hurt except in the Wing Bar.
- She can always be cut, as every Keeper can.

## Phase one

| Move | When | Tell (pose · sound) | Active | Answer, and the way past | Punish |
| --- | --- | --- | --- | --- | --- |
| **The Lance** | The Vessel is far | Lance arm drawn back, the free hand pointing; a rising note (36 ticks) | A flat throw, 10 px deep, 14 px off the floor, to the west wall, where it sticks | Jump it | 44 ticks with an empty hand. She walks forward for it, and leaves the gate |
| **The Sword Vow** | Middle distance | Sword raised in salute, one foot forward (30 ticks) | Two cuts, each a step of 48 px, then a leap 64 px up that comes down on where the Vessel stood | Step back from two. **Run under the third** | 48 ticks: the sword is deep in the stone, and the gate is open behind her |
| **The Wing Bar** | The Vessel is close, or trying to pass | Both wings fold forward and drop to the floor (26 ticks) | The wings sweep out 80 px on both sides, 16 px tall, for 12 ticks | Jump it. **Jump forward and land behind her** | 34 ticks |

- **Reveal.** She stands with her back to the Vessel, a hand on the bars. She turns and says: Go back up. Please. Then she takes one step too far forward, and the chain snaps tight and drags her back a pace. That shows the rule before the fight begins. Name, title, music.
- **Opener, fixed:** Lance, Sword Vow, Wing Bar.
- **After it:** picked by distance, never the same move twice in a row.

## Phase two: the command tightens (at half HP)

- **The beat.** She drives her sword into the floor and will not lift it. The gate speaks, one low note with no words. The collar flares, her wings are pulled open, and she is lifted off the ground.
- **The change.** She flies, but the chain holds her low: her hem is never more than 40 px up, inside a jump and a cut. The leash still works.
- **New: the Chain Burns.**
  - **Tell:** she flies out to the chain's full length and it lifts into a straight bright line 48 px over the floor (34 ticks). There is room to run beneath it.
  - **Active:** it drops to the floor and burns for 10 ticks, from her to the gate, 12 px high.
  - **Answer:** jump it. Between the chain and the west wall is safe too.
  - **Punish:** 50 ticks. She falls to one knee where she is.
- **New: the Refusal.** At most once in 20 seconds she turns the lance on the chain instead of on the Vessel. She fails. For 60 ticks she can be cut freely, or left alone. It does no harm either way.
- **The Lance** comes twice, 36 ticks apart. **The Sword Vow's** leap is higher and farther, and leaves more room beneath. Tells keep their length.

## The two outcomes

**Without the seven countersigned pages: she is beaten, and she dies (owner, 2026-12-22).** At zero HP the chain drags her to the gate one last time. She cannot stand. The light goes out of the chain link by link, back to her collar, and then out of the collar. Her wings fall to ash, and the broken halo is left on the step. The gate opens a little, and the Ring waits (Ending A, 5.6). Her last line, before the light reaches her: He has let go of my hand. You carry enough already, little one. Do not carry this too. Listen. Aurelia is singing again.

- **The death stays quiet.** No burst, no reward and no Remembrance: she carried no Sin.
- **It must not surprise a player who could have saved her.** Pages found but not yet shown to Roland do not free her. 5.4 should say so before the fight, at the shrine or in her scratched note.

**With them: she is freed, by the player's own hand.**
- From half HP on, the pages glow at the Vessel's breast whenever the chain is tight.
- **On the gate's step, with the chain tight, Up presents the pages to it.** It is the place the fight has been teaching since the reveal.
- Roland's name burns along the chain, link by link, and it breaks. The collar falls. She stands up, and for the first time she is not shaking.
- **She cannot be killed with the testimony in hand.** Her HP stops at 15%. If the player never used the leash, the command then drags her to the gate and holds the chain tight until the pages are shown.
- Her line: That is Roland's hand. The Office was never his. Stand behind me, little one. He heard that.
- Then the gate breaks from the inside (5.7).

The freeing is saved the moment the chain breaks. Without `rolandRedeemed` there is no glow, no prompt and no HP floor.

## What she says

Short, plain lines in the frame's line slot, with no quotation marks. One at a time, at least 10 seconds apart, and never during a tell. Nothing said is needed to win.

- Go back. I do not want this.
- I cannot stop my hand.
- He pulls, and I come. You have seen it.
- Aurelia stopped singing. I wish I had known how.
- *(phase two)* He is awake. He is laughing.
- *(phase two, with the pages)* What are you carrying? The collar is cold.

## HP and length

- **HP: 1200** (60 Oathblade cuts), to be tuned in 5.5, after the weapon review (5.4b).
- **Stagger:** the usual five hits in 2 seconds, 70 ticks. A leash kneel does not count toward it.
- **Length:** 100–120 seconds once learned, or about 60 to the freeing at the quickest.

## How she differs from the Keepers

- **Vorag** is drawn toward the player by standing far off. Vespera is dragged by going where she least wants the player to go.
- **Aurelia** is brought to the player by climbing. This hall has nothing to climb, and Vespera cannot fly out of reach.
- **Malakor** stuns himself on a wall. Vespera's opening comes only from the player getting behind her.

## What is measured already

With the real controller at zero Relics, on a flat floor:

- **The haul:** at 8 px a tick, a jump on the spot clears a body 26 px tall and 48 px wide in a window of 23 ticks, for a haul of 300 px.
- **The kneel:** 72 ticks take four Oathblade cuts, and 44 take three.
- **The Wing Bar and the burning chain:** a jump keeps the feet above 14 px for 35 ticks and above 10 px for 37. The sweep lasts 12 and the burn 10.
- **Passing her:** a running jump carries the Vessel 54 px while above 26 px. That clears the haul, not her standing body, so the way past is always one of the moves above.
- **The run for the gate:** 200 px takes 103 ticks at a run, or 74 with dashes. From the middle of the hall that is longer than the Vow's 48-tick punish, so she will be turning as the Vessel arrives. 5.5 must prove this chase is fair.

## Fairness checks to prove when built

- Every move is avoided at zero Relics from every 40 px of floor and from both walls, in both phases.
- The Vessel is never pinned between her and the gate, or between a haul and the burning step.
- She can be beaten with no leash at all, and with a leash at every chance, losing no Ward.
- The leash cannot be repeated without a pause, and careless running for the gate loses.
- The freeing is offered with all seven pages countersigned, never without, and survives a reload at every beat.
- She reads against the gate at 640 × 360, chain included.

## The choices put to the owner

Approved as proposed (2026-12-22), except the third: she dies.

1. **The leash.** Proposed: as above. It is the one idea the fight is built on.
2. **Freed by hand.** Proposed: the player presses Up at the tight chain. The other way is a scene that plays by itself at half HP.
3. **Her fate in Ending A.** Proposed: she lives, still bound. **The owner chose that she dies.**
4. **The burning chain.** Proposed: yes. The other way is a third sword move, plainer and easier to read.
5. **No ledges.** Proposed: a flat hall. V1 broke the floor open in phase two. That would block the run to the gate, so I left it out.

Her looks are 5.3, with its own cost estimate.
