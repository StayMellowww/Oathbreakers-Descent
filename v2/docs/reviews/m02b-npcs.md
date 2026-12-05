# Milestone 2b · NPC figures and dialogue

After the owner approved the hub, backdrops and Ring (2026-12-05), this pass adds the four Narthex NPCs at their stations and makes them talk. The owner also gave direction for the writing: some old-fashioned phrasing is fine and cryptic Dark Souls style notes suit item descriptions, but the plot must be understandable from talking to the NPCs.

Play at `v2/?room=west-walk` (Cassian, Maelis) or `v2/?room=choir-gallery` (Vespera, Roland). Stand beside an NPC and press Up.

## Figures

[`src/game/npc-rig.js`](../../src/game/npc-rig.js) draws each NPC every frame with the Vessel's raster method: shapes fill a key grid, a sculpt pass lights the tops and shades the undersides and back edges, and an ink outline wraps the body. A seam pass shades a part where it passes behind a nearer shape of another material, so overlapping cloth, wing and gown stay separate.

| NPC | Height | Read | Idle | Station change |
| --- | --- | --- | --- | --- |
| Cassian, Penitent Smith | 22 px | Bald head, great white beard, leather apron over a dark robe | Hammers the anvil every 100 ticks, with sparks on the strike | The anvil moved from x + 34 to x + 14 so the hammer lands on it |
| Maelis, Blind Confessor | 19 px | Black habit and veil, white wimple and collar, a cloth over her eyes, a rosary | Tilts her head to listen; leans toward the Vessel | — |
| Vespera, Crestfallen Seraph | 29 px | Ash-lilac gown with a stained hem, drooping wings, dark hair, a broken tilted halo | Wings breathe; a shed feather drifts down; her hands shake once five or more Relics are given | Stands on her perch stone (6 px up); her halo casts a faint light |
| Roland, Lieutenant | 25 px | Steel helm with a T visor and a red crest, dulled gilt cuirass, red tabard, cape | Writes at the muster desk with a quill; turned to the Vessel, his hand rests on his sword | — |

The proportions follow the Vessel: a head about half the body's height and a few large value shapes (pale beard, wimple, gilt, halo) against near-black cloth.

Lighting fix found in round 2: the figures first sat at depth 0.2, where the Vessel's personal light (which skips only its bearer at depth 0.15) washed over any NPC it stood beside and turned the dark cloth a muddy brown. The figures now draw on the actor layer at 0.15 with the Vessel.

Each figure turns to face the Vessel when it comes within 64 px at about its floor; otherwise it faces its work. A talk cue (a dark tab with three pale dots, bobbing like the door chevron) shows over the head while the Vessel can talk.

## Conversations

- [`src/game/narrative.js`](../../src/game/narrative.js): the rewritten text.
- [`src/game/npcs.js`](../../src/game/npcs.js): the conversation picker (ported from V1) and the `Talk` state, which runs on the simulation tick so the verifier can drive it.
- [`src/game/practice.js`](../../src/game/practice.js): Up beside an NPC (grounded at its floor, within 20 px of its mark) opens the conversation. While it is open the Vessel stands still. Jump or Attack finishes the typing, then turns the page or picks a topic; Up and Down choose; Dash leaves. Escape and the number keys 1–9 also work from the keyboard, and topics can be clicked.
- The DOM box (`index.html`, `practice.css`, `main.js`) ports V1's dialogue box. It sits at the top of the presentation rectangle and scales with it, so it never covers the speaker or the Vessel, which stand in the lower half of every hub room. It shows the speaker's name and title, the typed line (the full line is in a hidden live region for screen readers), the topics in two columns, and a control hint for the current device. Reduced motion shows each line in full.
- Each typed syllable plays a soft voice murmur pitched per speaker (`voice:<id>` in `audio.js`), at most one per 7 ticks.

### The rewrite

V1's lines were atmospheric but left the story oblique. The rewrite keeps the cast, stage order and the best images, and adds three **standing questions** per NPC that carry the plot plainly:

| NPC | Standing questions | What the player learns |
| --- | --- | --- |
| Vespera | Who are you? · The oath · Why fight the Keepers? | The oath holds the Abyss shut; it was sworn for the dead vanguard without asking them; she split it among seven Keepers; each fallen Keeper returns its share to her; when the oath is whole it can be ended or sworn anew, and she means to be rid of it |
| Cassian | Who are you? · The forge · What am I made of? (4+ Relics given) | He built the Vessel; Remembrances become weapons; the body is linen, salts and the vanguard's breath, taken while they were alive |
| Roland | Who are you? · The warrant · The vanguard | He keeps the muster roll; the Vessel refused its oath and is condemned for oathbreaking; the sentence is stayed until the seven Keepers fall and the oath is judged again; he asks for written proof the vanguard was alive |
| Maelis | Who are you? · The seven arches · The dead below · Listen to my heart | Each arch holds a Keeper; the Ring opens one only for a Relic, and each gift weakens the Vessel; the vanguard's last words lie hidden in the Keepers' halls; entered by Roland, they give the dead a say at the judgment |

Greetings still change with each Keeper defeated (0–7) and add a line for the Relics given (1–3, 4–6, 7). Relic reactions, the Confession responses and Roland's redemption lines are kept and lightly clarified. Cryptic writing stays in the item and lore cards (`lore.js`), which keep the V1 text. PORTING now records the owner's direction.

Canon choices made in the rewrite (after critic round 1), for the owner to confirm:
- The Vessel is called an oathbreaker because it refused the oath when it woke.
- The Church stayed the execution: once the seven Keepers fall, the whole oath will be judged again. This ties into the Verdict Dais (bind the seal, or read the names), and Roland's sword stays sheathed until then.
- The Confessions give the dead a say at that judgment, which is the second verdict.
- Vespera wants to be rid of the oath "one way or another", hinting that she is the final trial.

## Verification

`node v2/tools/verify-rooms.mjs` adds an NPC check for each of the four, with every Relic worn and with all given:
- The figure draws on the actor layer, within 3 px of its listed height, with its feet on its mark.
- Up opens the conversation, opens no door, and turns the Vessel to the speaker.
- Jump finishes a typed page, then turns it. The greeting has one page, or two once Relics are given. Then the topics show, ending in Leave, and include every standing question.
- Every topic plays its line and returns to the topics.
- Leave closes. The Vessel never moved or jumped. A fresh Up reopens; Dash leaves; a held Up does not reopen.
- After the seventh Keeper, Vespera's perch holds only her warning.
- Across the standing questions, the plot's key ideas are all told (the Abyss, the oath, the seven Keepers, Relics and weakening, the vanguard alive, the oathbreaker and warrant, Remembrances, proof for Roland), and every line fits the box (at most 260 characters).

Captures: [`m02b/npc/r7/`](m02b/npc/r7/) (`npc-*` with the Vessel beside each NPC, `npc-*-work` with it away, `talk-*` mid-conversation). Zero console or WebGL errors and no network requests outside the page.

## Critic round 1 (verdict: one more round)

All findings were applied:

- **Blocking, practice staging.** The practice build strips every Relic from the Vessel to prove zero-Relic routes, so the NPCs paired a first-meeting greeting with "all seven Relics given" lines. NPCs now read `game.campaign`, a separate campaign record that starts as a new game. The verifier and the `:zero` capture stages set it to every Relic given.
- **Talk range.** Measured from the drawn figure (`speakerX` = mark + rig offset) and widened from 20 to 24 px. The `npc-*` captures now stand within range and show the cue.
- **Cassian as a smith.** The anvil is redrawn on a stump with a tapering horn, a flat face, a waist and splayed feet, and a glowing bar where the hammer lands. The hammer head is thicker and brighter.
- **Maelis's blindness.** The cloth over her eyes is a two-row dark band with pale tails falling over the black veil. She still stands beside the booth rather than at its grille. That is left for owner direction.
- **Vespera's gown** is one tone darker, so the wings and halo carry the light.
- **Plot gaps:**
  - Roland's warrant now explains the stay: lay the seven Keepers down, and the oath will be judged again.
  - Maelis says what the Confessions are for: the dead get a say at the judgment.
  - Vespera says she means to be rid of the oath "one way or another".
  - The seven arches are tied to the seven sins.
- **Contradictions and tone:**
  - Cassian's materials are now linen, salts and breath throughout.
  - The "order I stitched them on" line is gone, since the player chooses the order.
  - The Relic reactions say the Relic was pinned to the Ring to reach a named Keeper.
  - The Vessel's "face" is now "hands", and "Christian name" is now "given name".
  - Roland's hospital wagon, the "empty crates", and Brann's and Odile's Confession responses are now plain.
  - Vespera asks after "the soldiers whose words you found".
- **UI:**
  - Reduced motion turns the page on the first press.
  - The box drops to the bottom when the speaker's head is in the upper half of the screen (Vespera and Maelis).
  - Text never drops below 12 px, and the hint below 10 px.
  - The topic list scrolls and keeps the selection in view.
  - Enter confirms, and a click on the box turns the page.
  - The Vessel's speed is zeroed when a conversation opens.
  - Roland's four "Challenge the roll" answers are all reachable now: 1–2 pages, 3–4 pages, redeemed, sworn witness.

Captures: [`m02b/npc/r6/`](m02b/npc/r6/) (adds `talk-maelis-zero`, the long topic list, and `talk-vespera-menu`, the box below her perch).

## Critic round 2 (verdict: one more round)

Round 1 items 2 and 4–7 are confirmed fixed; items 1, 3 and 8 were only partly fixed. Applied:

- **Blocking, topic overflow.** `columns: 2` with a max height spilled extra topics into columns off to the right. The list is now a two-column grid that reads left to right, then down (the order Up and Down step through), and scrolls vertically with a thin themed scrollbar.
- **Staging.** The `:zero` stages and the verifier's "all given" case recorded every Relic given with no Keeper fallen, which the game cannot reach. They now record six Keepers fallen with every Relic given.
- **Anvil.** The body is lifted a tone, with a warm forge-side rim on the horn, face, waist and feet. The hammer head is sculpted with a lit top.
- **Roland's first greeting** now says the warrant is stayed.
- **Box size.** The font floor is now 11 px and the line height 1.35.
- **Box placement** compares world y. This is the same as screen y because the camera never moves vertically; the code now says so.

Captures: [`m02b/npc/r7/`](m02b/npc/r7/).

## Critic round 3 (verdict: ready for owner review)

The topic list, staging, anvil, box placement and Roland's greeting are confirmed fixed; the small-viewport box was only partly fixed. Applied after the round:

- **Keyboard order.** The two-column grid made Up and Down zig-zag between columns. The topics are now one column, so Up and Down move straight through the list. It scrolls past four topics, or three on small screens.
- **Small screens** (below 1000 CSS px wide). The control hint is hidden. A low box drops into the black letterbox below the game frame, where there is one, so the speaker and the Vessel stay visible (`talk-maelis-zero-960x540-dpr2`).
- **Left as polish:** the anvil is readable but still a small, busy cluster at 6× zoom.
