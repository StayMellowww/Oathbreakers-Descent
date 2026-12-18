# Syrinx, the Silver Shadow · design (approved, 4.8d)

**Status:** approved by the owner (2026-12-18), with all three proposed choices:
1. A reflection splits off on the first hit of each exchange.
2. It takes the Vessel's shape.
3. Breaking the last one makes her flinch.

Built in 4.8d. What changed from this design is listed in the [review](../reviews/m04-syrinx.md#changed-from-the-design).

**Inputs:**
- the BOSSES formula, and its hook for her: a fast duel on foot; each clean hit splits off a reflection that copies the Vessel's last moves; a pogo breaks it and restores the duel;
- STORY: the assassin who pierced the demon's disguise, and her Confession (her blade found no man, and now she is in every mirror at once);
- her lock, `refs/locked/syrinx-turn.png`, with its notes;
- the Shattered Hall as built in 4.8b;
- the Glass Sentry and the Mirror Moth (4.8c), which teach her two main answers;
- the [V1 trace](../reviews/baselines/syrinx-v1.md).

## Who she is in the fight

She was paid to kill the man on the throne, and she was the one who found out he was not a man. Since then she has been scattered through every mirror. Envy shows as wanting what the Vessel still has: one self. She takes a piece of it each time the Vessel touches her. She fights like a dancer, light and exact, and never wastes a step.

## The gimmick: your own last moves

- **A hit splits off a reflection.** The first hit of each exchange throws a shard of the Vessel into the air, and it stands up as a reflection. Later hits within 90 ticks add no more, so a good combo costs one reflection, not five.
- **It copies what the Vessel just did.**
  - It replays the last 2 seconds before that hit, in the same places: the same run, the same jump, the same strike. Then it waits 40 ticks and does it again.
  - So it is dangerous exactly where the player last struck from. Fight from the same spot in the same way, and your own blade is waiting there.
- **Only its strike hurts.** Its body is harmless. Its blade glints for 20 ticks before it lands, and reaches as far as the Oathblade does.
- **A pogo breaks it.** A blade only rings off the glass. The reflection is the Vessel's size, so any jump is high enough.
- **Breaking the last one restores the duel.** The shards fly home to Syrinx and she flinches for 40 ticks: a free hit or two. That can happen at most once every 8 seconds.
- **The crowd has a limit:** two reflections in phase one, three in phase two. Past that, a new hit remakes the oldest one.
- **They never gang up unfairly.** While Syrinx's own blade is out, and for 20 ticks either side, the reflections hold still.

Whether to break them or leave them is the player's choice. Broken, the floor is clear and she flinches. Left, they fill the hall with the player's own habits.

**Whose shape.** The studies drew the reflection as Syrinx; this design gives it the **Vessel's** shape. It copies the Vessel's moves, and a figure of Syrinx's height could not be pogoed: she stands about 66 px and a full jump rises 43. It is flat black glass with a broken pale outline and no halo, so it is never mistaken for the player. Her own outline is kept for Through the Glass.

## The arena: the Shattered Hall (as built)

- **Floor.** One screen. The flat floor runs from x 32 to 608 at feet 312, with solid walls on both sides.
- **Ledges.** One on each wall at feet 232, one wall kick up.
- **The great round mirror** fills the back wall. It shows the fight's state: a crack lights for each reflection standing. Its other cracks are dimmed during the fight, so reflections read clearly.
- **Tall shards** of fallen mirror stand at both sides as scenery. They are not solid. She uses them in phase two.
- **Entry.** By the west door, which seals once the Vessel crosses the floor.

## Body, footwork and ways past her

- **Standing.** About 22 × 66 px, four times the Vessel's height. She can't be jumped while she stands.
- **Drawn from the lock:** the dark hood with a small cracked mask, the braid, the silver cape, flat mirror shards on one shoulder, and a spear with a blade at both ends. She carries it low and level, never upright like Aurelia's staff.
- **Footwork.** She keeps 56–90 px away on quick, light steps: in as the Vessel backs off, out as it comes on. She turns in 10 ticks, the fastest Keeper, so getting behind her is won by a move, not by waiting.
- **Always hittable.** Unlike the Sentry, she has no guard.
- **Ways past her:** over her low lunge, under her vault, and up the ledges. The base dash has no invulnerability, so it is never an answer to her body.

## Phase one

| Move | When | Tell (pose · sound) | Active | Answer | Punish |
| --- | --- | --- | --- | --- | --- |
| **Silver Thrust** | 50–170 px | Sinks low, spear drawn back, a glint running to the point; a rising whisper (28 ticks) | Lunges at 6 px a tick, bent to 30 px tall, the blade 44 px ahead and 8–16 px up. Carries at least 60 px past the Vessel's spot, or to the wall | **The Sentry's lesson:** jump it | 40 ticks: skids to a stop with her back to the Vessel |
| **Crescent Vault** | 90 px or more, or the Vessel on a ledge | Coils, and silver dashes draw the whole arc to where the Vessel stood as the tell began; a three-note chime (36 ticks) | Vaults along the marked arc for 24 ticks and lands spear first, 56 px wide. On a ledge she strikes, then drops to the floor | **The Moth's lesson:** step off the marked line, or run under the arc to come up behind her | 48 ticks: the spear is stuck in the floor |
| **Turning Blades** | Within 48 px, either side | Draws the spear in across her body, one heel lifted; a quick double ring (22 ticks) | Spins once: both blades sweep low, 56 px each side, 14 px tall, 10 ticks | Jump it, or step back out of reach | 26 ticks |

- **Reveal and opener.** The hall looks empty. As the Vessel crosses, it is reflected in the great mirror, and then a second figure is standing behind that reflection. She steps out of the glass, her name and title appear, and the music starts.
- **The opener is fixed:** Silver Thrust, Crescent Vault, Turning Blades.
- **After the opener:** weighted picks by distance, never the same move twice in a row.

## Phase two: Every Mirror at Once (at 50% HP)

- **The beat.** She strikes the great mirror with her spear. What is left of it bursts, the standing reflections shatter with it, and the spires behind show clear. The music lifts.
- **The thrust echoes.** 44 ticks after Silver Thrust, her outline runs the same line again, as a blade alone. **Answer:** jump twice, or be off the line. The echo stops short of where she stands, so a player already behind her can keep striking.
- **New move: Through the Glass.**
  - **Tell:** she steps back into the glass and is gone. Three of her outlines appear: in the shards by the west wall, in the shards by the east wall, and high in the empty frame. After 20 ticks **one shows the bright cracked mask.** That is her, and the other two are empty (a further 44 ticks).
  - **Active:** she comes out of the marked one. From a side it is a Silver Thrust the length of the hall; from above, a Crescent Vault. The empty ones fall to pieces.
  - **Answer:** find the true face, then use the answer already learned.
  - **Punish:** 60 ticks. She lands on one knee with her mask in her hand.
  - **Rule:** at most once every 15 seconds. The reflections hold still throughout.
- **Tighter.** Recoveries shorten by about a fifth, except the stuck spear and the knee. A third reflection may stand. Tells stay the same length.

## HP, stagger and length

- **HP: 1000**, which is 50 Oathblade hits. Obediah's design began at 760 and had to rise to 1140 (57 hits) in the build, so this starts nearer to where he ended. It will be tuned in the build.
- **Stagger.** The usual one: 5 hits within 2 seconds make her kneel for 70 ticks.
- **Length:** aim for 95–115 seconds once learned. Obediah takes 102.8.

## The end

At zero HP every mirror in the hall goes dark but one. She kneels in front of it, takes off her mask, and for the first time the glass shows only her. The Relic draws the Sin, and a lock on the Great Door breaks.

Her last line is plain, with no quotation marks: I did not miss. There was no man there to kill. Now there is only one of me, and I can rest.

The broken shaft of her spear stays on the floor for 4.8e's altar beat and the Mirage Twin-Spear.

## Lead-up (as built in 4.8b and 4.8c)

| Room | Teaches | How |
| --- | --- | --- |
| Pale Terrace | Read a level thrust, jump it, then strike | The Glass Sentry: Silver Thrust in small |
| Mirror Court | Step off a marked curve, then strike | The Mirror Moth: the Crescent Vault in small |
| Mirror Court | Look for the one glass that is different | The false mirror: Through the Glass, without danger |
| Mirror Court | Rest, then a short runback | The shrine. The Hall's door is in the same room |

**One thing is not taught beforehand:** that a pogo breaks a reflection. Her first one teaches it. It appears with its head catching the light, a blade rings off it, and the opener's next move gives time to try.

## What is measured already

Run with the real controller in the Shattered Hall at zero Relics, against stand-in hit boxes for a Vessel 40–130 px away. They show the numbers are workable, not that the fight is proved.

- **Silver Thrust:** a jump from a standstill has a 16–17 tick window at every distance. A lunge that stops where the Vessel stood left no safe standing jump from 130 px, so it always carries past or to the wall. The stop at the wall is still to be tested.
- **Its echo:** at 44 ticks the second jump has an 18–19 tick window. At the Twin-Spear's 21 ticks, one jump cleared both in only 1 of 16 timings, and a jump lasts 41 ticks, so there is no time for a second.

## Fairness checks to prove when built

- **Every move** is avoided at zero Relics from every floor spot and both ledges, in both phases, with traces at 60 Hz. That includes a Vessel with its back to a wall.
- **The reflections:**
  - every strike of theirs shows its whole glint, and none lands while Syrinx's own blade is out;
  - no crowd of two or three ever leaves the Vessel without a safe place or a safe jump;
  - each can be reached and broken, whatever moves it copied, including a path over a ledge;
  - hitting, breaking and hitting again is never a loop that stops her from acting.
- **Both ways to play win:** breaking every reflection, and never breaking one.
- **Through the Glass:** the mask can be told from the empty outlines at 640 × 360 with no HUD.
- **Her body** never pins the Vessel against a wall without an answer.

## The choices put to the owner (all approved as proposed)

1. **When a reflection splits off.** Proposed: on the first hit of each exchange, so every player meets the gimmick and a combo costs only one. The other choice is only on greedy hits, struck while she is attacking. That punishes carelessness more directly, but a careful player might never see a reflection.
2. **Whose shape it takes.** Proposed: the Vessel's, as above. The other choice is Syrinx's own shape, as the studies drew it. It would look grander, but it could not be broken by a pogo.
3. **What breaking the last one gives.** Proposed: she flinches for 40 ticks. The other choice is only a clear floor, which makes breaking them purely defensive.
