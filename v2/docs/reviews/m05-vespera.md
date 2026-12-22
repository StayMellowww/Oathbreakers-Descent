# 5.5 · Vespera's fight

**Approved by the owner (2026-12-22).** Built from the approved design ([VESPERA](../design/VESPERA.md)) and look ([references](m05-vespera-references.md)). No FAL spending. Drawn in code.

Play it: [`?room=gate-hall`](http://localhost:4173/v2/?room=gate-hall). With all seven pages signed, so that she can be freed: [`?room=gate-hall&signed=1`](http://localhost:4173/v2/?room=gate-hall&signed=1).

## The fight

| Move | Tell | What to do | Opening |
| --- | --- | --- | --- |
| Lance | 36 ticks | Jump it. She walks after it, away from the gate | 44 |
| Sword Vow | 30, then 24 a cut | Step back from two cuts, run under the leap | 48 |
| Wing Bar | 26 | Jump it, forward | 34 |
| Chain Burns (phase two) | 34, after she flies out | Jump as the chain drops | 50 |
| The leash | 24 | Stand on the gate's step while she is 100 px or more from it. Jump her as she is dragged in | 49 to 72, longer the further she was drawn |

- **The leash** cannot be used twice running: two of her moves must pass first. Whoever waits on the step before then is burned by the seal after a 40-tick warning.
- **Phase two** starts at half health. The gate gives one low note and she is lifted. She throws two lances, leaps further, and fights the chain itself once in a while (a free 60 ticks).
- **Her openings never hurt to touch**, so the player can run through her for the gate or stay and cut.
- **She speaks** at most every ten seconds and never while a blow is coming.

## The two outcomes

- **Beaten:** the chain draws her to the gate, goes dark, and she falls to ash. The broken halo stays on the step. Saved as she falls.
- **Freed:** with seven signed pages, Up at the tight chain shows them. She cannot be killed by mistake: near the end of her health the chain drags her in and holds her until the pages are shown. Saved when the chain breaks. Until 5.6 and 5.7 give the scene its ending, she stands in the hall.

## Numbers changed from the design

- **Health is 800, not 1,200.** At 1,200 a practised clear took about 157 s with the leash. At 800 it takes 97 s with the leash and 141 s without; the target was 100 to 120.
- The leash needs 100 px between her and the gate, not 96.

## Checks

`tools/vespera-routes.mjs`, run by the verifier, at zero Relics with the Oathblade:

- 119 pairs of a move and a place, in both phases and on both sides of her, answered with no Ward lost.
- A minute in each phase without a Ward lost. Won with no Ward lost both without the leash and with it.
- The leash jumped from five distances and four places on the step, in both phases.
- Careless play loses in about eight seconds, running at her or at the gate.
- Freed at three points of the leash with seven signed pages; never offered with none, or with six of seven signed. A reload before the chain breaks starts the fight again; after it, never.
- 7,140 ticks drawn across 25 states.

Bugs these found, now fixed: a reload after freeing her crashed any other room; she loaded as dead after being freed; she snapped between poses at the end of two openings.

## Frame time

Measured in the Chain Burns wind-up on the RTX 4070 Ti: frames 6.2 ms at the 95th percentile, 2.2 ms of it CPU and 3.8 ms GPU.

The full verifier passes.

## Not done

- **Nobody has played it by hand.** The clears are a scripted player's.
- **No music.** Her sounds are procedural. Both are for 5.11.
- **No independent critic** has judged her pictures.
- The gate stays shut and neither ending plays yet (5.6, 5.7).
- Not measured on a minimum-spec machine.

## Pictures

[On guard](m05/vespera/fight/vespera-guard-2x.png) · [Lance](m05/vespera/fight/vespera-lance-tell-2x.png) · [Sword Vow](m05/vespera/fight/vespera-cut-2x.png) · [blade fast](m05/vespera/fight/vespera-stuck-2x.png) · [Wing Bar](m05/vespera/fight/vespera-bar-2x.png) · [hauled](m05/vespera/fight/vespera-haul-2x.png) · [kneeling](m05/vespera/fight/vespera-kneel-2x.png) · [phase two](m05/vespera/fight/vespera-hover-2x.png) · [Chain Burns tell](m05/vespera/fight/vespera-burn-tell-2x.png) · [burning](m05/vespera/fight/vespera-burn-2x.png) · [held](m05/vespera/fight/vespera-held-2x.png) · [the pages](m05/vespera/fight/vespera-freeing-2x.png) · [freed](m05/vespera/fight/vespera-freed-2x.png) · [dying](m05/vespera/fight/vespera-dying-2x.png) · [what is left](m05/vespera/fight/vespera-remains-2x.png)
