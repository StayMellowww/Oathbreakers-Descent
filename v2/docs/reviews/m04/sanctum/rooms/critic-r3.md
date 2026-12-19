# Milestone 4.9b Ruby Sanctum rooms: critic review, round 3

Reviewer: independent critic, 2026-12-19. I looked at all 18 round 3 scenes: ten at full size, and the rest on the sheet and through a comparison with round 2 that showed where each picture had changed. I enlarged the changed areas and read the matching code in the scratch copy. I did not replay the route or run the verifier this round.

"px" areas are in the 1280×720 captures. "World" positions are game pixels.

## Verdict: Pass

No Musts or Shoulds are open. Only Coulds remain. The first two are small faults made this round and are worth fixing before the step is closed.

## Round 2 findings

| Round 2 | State | What the picture shows |
| --- | --- | --- |
| Must 1, cliff like a stair in the lower arch | **Closed** | The steps are gone. The arch shows pale haze, a faint tree and a hazed slope. Nothing there looks walkable. |
| Should 1, drips at the passage | **Closed** | No drips. The low arch has a clear lit edge and the candles sit inside it. It reads as a way through. |
| Should 2, plinths | **Closed** | Both are now solid blocks with a lit top, standing on the dais. |
| Should 3, the cloth's fallen end | **Closed** | It gathers to a hook and fans out below. It is plainly held up. |
| Should 4, flat backdrop blocks | **Closed** | The hills have uneven tops, with roots from their own edges and mist at their feet. |
| Should 5, growth in the round window | **Closed** | Each strand hangs from the ring. |
| Should 6, soot | **Closed** | The cocoons are gone. It starts at the flame and fades upward. See Could 1. |
| Could 1, the heart's east chain | **Closed, with a side effect** | It ends on a ring at the hoop. It now crosses a small censer. See Could 2. |
| Could 2, heart on the keystone | **Closed** | The outline is clear, with the red slit inside it. |
| Could 3, the wheels' lowest piece | **Mostly closed** | It now has a lit edge. A small lit chip still sits a little apart on dark wall. See Could 5. |
| Could 4, headroom check | **Closed in the code** | It now tests both edges of the body. I did not run it. |
| Could 6, comment on the cloth | **Closed** | It now describes the hook. |

## Musts

None.

## Shoulds

None.

## Coulds

1. **Some soot is lighter than the wall behind it.** Inside the dark blind arches it shows as faint pale flecks: `sanctum-altar-west-2x.png`, px x 1060–1135, y 195–300, and `sanctum-aisle-east-2x.png`, px x 940–1030, y 250–390. The soot fades toward the ordinary wall colour, which is paler than the arch's dark back. Fix: fade it toward the colour really behind it, or never let it be lighter than the arch's back.
2. **The heart's east chain runs through a small censer.** `sanctum-forge-2x.png`, px x 966–1004, y 88–118. Both hang at about world x 491. Fix: move that censer away from the chain, for example to about world x 412 and higher up, or remove it. Two small censers are enough.
3. **Frost specks float in the lower arch of Candle Tiers.** `sanctum-tiers-low-2x.png`, px x 264–325, y 392–455. The tree is now so pale that only its bright frost shows, like loose chips in the air. Fix: dim the frost to match the tree, or make the tree one step darker.
4. **The joint in the great cloth.** A straight dark band crosses it where the gathered top meets the tail (`sanctum-altar-west-2x.png`, px x 868–916, y 214–220). It looks a little like a lampshade. Let the folds run through the joint.
5. **The candle-wheels' hub** over dark wall still shows a chip just below it (`sanctum-aisle-mid-2x.png`, px x 994–1000, y 492–500). Join it to the hub.
6. **Candle Tiers' high bracket** (world x 568–631, y 144) still leads nowhere. Leave it for 4.9c or 4.9e.

## The points I was asked to look at

- **The new hills:** good. They look natural, suit the hazed distance and do not read as ground to walk on. The small arch in the aisle is the best example.
- **The soot:** right in shape and quiet now. Only its colour in the dark arches is off.
- **The cloth on its hook:** it works, and the whole drape now has one clear direction.
- **The plinths:** solid and clear of the walking line. The altar's bare place for the Relic is untouched.
- **The passage under the pier:** clear at play size, from the stair as well as from the buttress.

I found nothing made worse beyond Coulds 1–4.

## What to keep

- The lists in rounds 1 and 2 still stand.
- The clear, lit arch under the pier.
- The uneven hills with mist at their feet.
- The heart on the gate's keystone. It ties the gate to Lust's arch and to the great censer.

## To remember in later steps

- **4.9c:** keep the Penitent's patrol east of world x 400, away from the lit bank, and check its pale wax against the great arch.
- **4.9d:** check Ignis's candles against the dark arcade, at her full height and while she moves.
- **4.9e:** the altar's clear place is at about world x 402–422. Keep it free of candles.

## What I could not judge

- Motion: flames, falls, the coal's beat, the trough's water and the gate's prompt.
- Sound and performance.
- The route and the verifier on this round's code.
- The Penitent, the Moth and Ignis in place.
