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

## Narrative revision (owner, 2026-12-05)

The owner supplied new lore ("Lore and character ideas") and, after a discussion, settled four points:
- The villain is **the Archbishop**, a demon who usurped the Church's throne. His true name is kept for Ending B and must not echo Malakor.
- **Sins are weight, not power.** Each fallen Keeper's Sin passes into the Vessel with no stat gain; only Relics change abilities.
- **Ending A** keeps a fight: Vespera guards the Door in both endings.
- **The finale** is on a final level at the foot of the Abyssal lift. The Reliquary Ring becomes the centre of the **Great Door** the Archbishop is sealed behind, held by seven locks (the Keepers). When the seven heroes tore his Sins from him, he sealed them in the wings and himself behind the Door, knowing the Sins would rot them first.

The canon is written up in [STORY](../design/STORY.md), and [WORLD](../design/WORLD.md) now has the new premise and map. One call was made here, pending the owner: since the Ring moves below, Relics would be impaled at altars at each wing's arch, with the matching socket on the Door's Ring lighting up.

[`narrative.js`](../../src/game/narrative.js) is rewritten to the new premise. The cast, stage order and the best V1 images are kept.

| NPC | New title | Standing questions | What the player learns |
| --- | --- | --- | --- |
| Vespera | Bound Archangel | Who are you? · The Archbishop · The Great Door | An archangel bound by divine law to obey the Office, whoever holds it. The Archbishop is a demon who took the throne. Seven heroes tore out his Sins; he sealed them and himself. The Door has seven locks, the Keepers. When it opens, his last command sends her to guard it. |
| Cassian | Penitent Smith | Who are you? · The Relics · The Sins · The forge · What am I made of? (4+ Relics given) | He built the Vessel on the Archbishop's order; earlier Vessels never came back. Relics are tuning forks: impaled, a Relic opens its arch and makes the Vessel weaker, and a slain Keeper's Sin passes into the Vessel. The real work is carrying the Sins back to the Door so the Archbishop can pour them out. Remembrances become weapons. The body holds the vanguard's breath, taken while they were alive. |
| Roland | Crusader of the Gilded Order | Who are you? · My orders · The vanguard | The official story: the Keepers are traitors who locked His Eminence away; refusing makes the Vessel an oathbreaker, and his warrant unmakes it. He signed the vanguard's transport warrants and asks for proof in their own hands. |
| Maelis | Blindfolded Archivist | Who are you? · The seven arches · The soldiers' pages | She was novice to Ignis, who burned out her own eyes; Maelis covers hers so she never sees the Archbishop's idols. The Keepers are the seven heroes, not traitors. The Confessions are hidden in the halls, and Roland's countersignature breaks the lie. |

Arcs by Keepers fallen: Vespera feels each lock break through her collar, and at seven her perch holds only a note. Cassian moves from treating the Vessel as hardware to guilt. Roland starts hostile ("property does not linger") and doubts more with each Keeper. Maelis hears the Door breathing. Maelis's heartbeat lines now run from a clockwork double knock to a human pulse. Roland's countersigned line says why it frees Vespera: if the Archbishop is a usurper, no command of his binds anyone.

The verifier's plot check now looks for: the Abyss, the Archbishop, the demon, the seven heroes, the Sins, the Great Door, the seven Keepers, Relics and weakening, the vanguard alive, the oathbreaker and warrant, Remembrances, the Confessions, the countersignature, Roland and Vespera's binding. Every standing question is at most 250 characters.

### Narrative critic round 1 (verdict: one more round; all findings applied)

- **Blocking, timeline.** "A hundred years" made every mortal NPC over 120. Vespera now says "patient since the day they sealed him"; Maelis says "years with a Sin inside you".
- **Blocking, the Vessel's real purpose.** It was only hinted at. Cassian's new topic, "The Sins", says it outright: the Vessel carries the Sins back to the Door, and the Archbishop pours them out of it.
- **Who gave the order.** Cassian now says the Archbishop left standing edicts before he sealed himself, and the Church keeps them.
- **Seals and locks.** A Relic rings a seal open at its arch. A Keeper's death breaks a lock on the Door. Maelis and Roland now say "locks" for kills.
- **Vespera's freedom is set up.** Her "Who are you?" now says the collar would have nothing to hold her by if someone proved he never held the Office.
- **Roland's arc.** His always-on "The vanguard" answer is now a clerk's duty: "the roll must be complete". K4 now ends "Not one was ever entered as discharged. I never asked why", and "I knew where it was going" moves to Ansel's page. K7 no longer says he stays behind.
- **Confessions.**
  - Odile's teeth were taken, not sold.
  - The responses are keyed by page id. A new line, `ROLAND_COUNTERSIGN`, follows whichever page comes fifth.
  - The first challenge disputes "the charge", not the date.
  - The redeemed line no longer hedges ("The Archbishop is a usurper").
  - The presenting flow isn't built in V2 yet. When it is, it must follow this rule.
- **Ending A set up.** Maelis at six kills: without proof, the only way left to keep him shut is to become the lock.
- **Polish:**
  - Vespera's K2 halo line now says she tried to bind the Door shut.
  - Her perch note pleads rather than invites.
  - Cassian's lantern line now says "the first Vessel", and he "followed" the recipe.

The `r7` captures still show the earlier text; the box and its 260-character limit are unchanged.

## Story follow-ups and the prologue (owner, 2026-12-05)

Owner decisions:
- Relics are impaled at **altars by each wing's arch** (approved; not yet built).
- The sealing was **ten years ago**.
- **Cassian's arc runs tool, then pride, then guilt.** At K1–3 he is proud of his work ("Best work I ever did"). At K4 he hears the heartbeat and the pride turns. From K5 on it is guilt.
- **There are seven Confessions**, one per wing. Followers of each hero left them, except Sloth's and Envy's, which the heroes Obediah and Syrinx wrote themselves. `CONFESSIONS` in `narrative.js` holds the item text. Roland has a reply for each page and countersigns after the seventh, whatever the order. The table is in [STORY](../design/STORY.md#mechanics-in-the-story).
- **A prologue before the game**, telling the Church's version.

**Prologue.** [`src/game/prologue.js`](../../src/game/prologue.js) holds seven panels: war, the Reliquary, victory, the betrayal ten years ago, the seven wings, the Vessel, and the closing charge (adapted from the owner's wording):

> You were sworn at your forging to the Church's service. Go down into the seven wings and put the heretical traitors to death.
> Fulfil the purpose for which you were made.

How it plays:
- It is a DOM overlay over black. Each panel fades in, and the charge fades in slower and in gold. Space, J, Enter or a click finishes the fade, then turns the panel.
- Esc or B asks first ("Press Esc again to skip"), and a second press skips. Reduced motion shows panels whole.
- It plays once per browser, before the default start, and `?prologue` replays it. Picture slots are tinted placeholders until the art route is chosen.

Captures are in [`m02b/prologue/`](m02b/prologue/), taken before the critic round's wording changes. The verifier now checks the prologue:
- fade, then turn;
- the skip confirmation;
- that it tells the Church's version only;
- the seven Confessions in wing order, each with a reply.

### Critic round (one more round; all findings applied)

- **Perrin's reply** assumed his page came last. The "every page says the same" line moved to `ROLAND_COUNTERSIGN`.
- **Stale "five" counts** in STORY, WORLD, STATUS and PORTING are fixed. "Ten years" is now in STORY. The arch altars are marked as approved.
- **Cassian's "Who are you?"** no longer claims the Vessel came back before it has gone down.
- **Roland's replies now stay inside his job** (muster roll, transport):
  - Brann was struck off as "lost to plague".
  - Odile's transport was signed a week after she copied the ledger.
  - The Syrinx reply no longer contradicts itself.
  - The Yseld reply now reads "remains, for the smith".
- **How the pages reached sealed wings** is now written in STORY: followers hid them in their hero's hall on the way back up.
- **Confession text:**
  - Ansel's ring is "on a hand that was never his", and the page is now "Ansel's Hymnal".
  - Obediah's page no longer hints at a puzzle.
  - Odile's tithes are "in coin: none. In souls: four hundred and six".
- **Roland's "The vanguard"** says "for transport to the hospital before trial". His K4 line then lands as the reveal.
- **The closing charge** sets up the forging oath behind the title, with British "Fulfil".
- **Skipping** asks first and is remembered. Panel 4 is shorter.

### Prologue art (owner: "Ship generated panels")

AGENTS.md now exempts the prologue panels, along with the title background, from "generated media never ships".

- **Round 1** (≈ $0.77): two Nano Banana Edit and four FLUX.2 Flash Edit images per panel, styled from the cathedral anchor. The Vessel panel also used the owner's standard Vessel sheet.
- **Independent critic:**
  - Nano Banana matches the anchor; FLUX is brighter and closer to cartoon.
  - It picked war, reliquary, victory and vessel from round 1.
  - It rejected every betrayal candidate. The Archbishop looked ghoulish or masked, which breaks the Church's version.
  - It flagged wings for repeated colours and a watermark on one candidate.
- **Round 2** (≈ $0.16): betrayal with a kindly, clean-shaven, white-robed Archbishop, champions lunging inward and a plain stone door; wings with exactly seven doors. The picks are betrayal image 1 (seven distinct champions, including a crowned treasurer with a coin bag) and wings image 2 (seven coloured doors and chained prisoners).
- **Shipped:** six WebP panels in `assets/prologue/` (≈ 735 KB), with provenance in its README. The rejected candidates were deleted, and the records keep their requests.
- **Checks:** the verifier confirms each panel's file exists. In the browser the panels load with no console errors. Captures: `prologue/ingame-war.jpg` and `ingame-wings.jpg` (the painterly set, since replaced).

### Prologue restyle (owner: pixel art)

The owner asked for a pixel style that reads less as AI, a workshop scene instead of a smith hammering the Vessel, and a final descent panel like the V1 title card with the charge laid on top.

- **Round 3** (≈ $0.84): three Nano Banana Edit images per panel, styled from the owner's workshop concept. The Vessel and descent panels also used the Vessel sheet. Prompts: `prologue/round-3/prompts.json`.
- **Independent critic** (one pick per panel; none needed a regeneration, and none showed text or a watermark):
  - war 3: the only one with falling angels, demons from glowing cracks and fallen men. The burning angels stand rather than lie.
  - reliquary 2: a small kindly mitred Archbishop welcoming refugees.
  - victory 1: clearest dawn and bells. The kneeling crowd is blobby.
  - betrayal 1: exactly seven attackers and a human Archbishop. One winged champion has a small horned head, which is acceptable for placeholder art.
  - wings 3: exactly seven doors. The seals are implied rather than drawn.
  - vessel 1: the only one with the bald, bearded smith seen from behind. The Vessel's hood is paler than the sheet, and it shows two eye dots instead of a void.
  - descent 2: the Vessel seen from behind at the head of the stair, with a calm sky above. The stair has no visible support; that is tolerated in a cutscene.
- **In the browser:** the charge first sat over the Vessel. It now sits in the sky above it (`margin-top: 7vh`, art anchored at 70%). There are no console errors, and the verifier passes with seven panels.
- **Deferred:** a tighter Vessel match (grey-violet hood, void face) if the owner wants it, and a new betrayal panel once the Keepers are designed.

### Prologue from the owner's mockups

The owner sent five pixel-art mockups (a battle, the aftermath, the retreat, the victory and the final descent) and asked for a new order:
defeat, retreat, the miracle, victory, betrayal, wings, the Vessel, descent. The Vessel is now black.

- **Mockups ship as panels.** That is the closest possible match. The 2×2 grid was split along its 2 px divider, which ffmpeg luminance reads found at row 468–470 and column 835–836. The quadrants are 832×466 and the aftermath is 1672×941.
- **Text:** "mankind" replaces "men". The retreat calls the Reliquary mankind's final stronghold. The new miracle panel reads "Then came the miracle. Under the Archbishop's banners mankind marched out again…". Victory has the people kneeling and calling him their saviour.
- **Round 4** (≈ $0.24): wings and the Vessel, three each, with the mockups as the style references.
- **Independent critic:**
  - wings 2 has exactly seven chained doors. One marcher in the column wears a halo, and prisoners and torchbearers look alike. wings 3 had five doors.
  - vessel 1 has a black Vessel with a void face, a faint halo and the smith seen from behind (white-haired; bald and bearded isn't clear). vessel 2 was a collage of the battle mockup. vessel 3 had letter-like marks and the smith in profile.
- **Betrayal** keeps its round-3 placeholder art, as the owner asked. It is 21:9, so it is cropped at the sides in the 16:9 frame.
- **In the browser:** the Vessel panel and the full-screen descent were checked, with the charge in the sky above the walking Vessel. There are no console errors, and the verifier passes with eight panels.

### Title screen after the prologue

The owner asked for the closing card's shade to lift once the player continues, with the title and New Game / Continue shown over it.

- **The prologue model** gains a title phase (`Prologue.title`, `TITLE_OPTIONS`):
  - The last confirm, or a confirmed skip, enters the title phase instead of ending.
  - Up and down move the choice and wrap around. Confirm, or a click on a button, selects.
  - Continue is refused without `canContinue`.
  - `{ title: true }` opens a returning player straight on the title screen.
- **Main:** `--art-fade` holds the art steady while the title fades in. The menu uses real buttons for mouse and screen readers. Up and down are edge-detected from the held axes.
- **Verifier:** the title shows after the charge; Continue is refused without a save; the menu wraps; New Game finishes the prologue; a returning player opens on the title; a click on Continue works once a save exists; a second cancel skips to the title.
- **In the browser:**
  - The title shows over the clean descent art, with New Game chosen and Continue greyed out.
  - ↓ moves the choice, and a click on New Game starts the game.
  - A reload opens on the title. There are no console errors.
  - One fix along the way: the menu's ✦ marker rendered as "º6" from a bad escape, and it is now a CSS escape.
- **Open:** Continue needs a save system. After New Game the game still starts in the Practice Chamber.

### Prologue fixes: miracle, descent, Vessel

The owner asked for three remakes and for the text to match each scene. They flagged the miracle (it had humans on the demons' side), the descent card (a soft upscale) and the Vessel (flat black patches across the floor).

- **Round 5** (≈ $0.36): Nano Banana edits of the three shipped panels, three each.
- **Critic:**
  - Every miracle edit kept a helmeted soldier and a banner among the demons, so all three were rejected.
  - descent 1 has a black Vessel seen from behind with a single clean beam. It is a little sharper, but the upper third is still a little busy.
  - vessel 2 has a continuous tiled floor. vessel 1 turned the floor into a wall and vessel 3 gave the Vessel a pale head.
- **Miracle, fresh** (≈ $0.12): the mockups were used as style references only, and the sides were strictly separated in the prompt.
  - The critic failed image 1 (soldiers among the demons) and image 2 (a hard dividing line).
  - It passed image 3: humans and angels left, only horned, winged demons right. Its sky had a hard seam at the centre.
- **Seam fix** (≈ $0.12): an edit of image 3 that repaints only the sky. Of the three results, I picked image 3, whose sky blends from the holy light into the storm. Its figures are the critic-cleared ones, unchanged.
- **Text:** every panel now matches its scene: the last bridge, light from the heavens, the last fires, seven doors with followers in chains, and Cassian stringing a saint of black linen on his frame among his notes. STORY now says black linen.
- **In the browser:** the miracle, Vessel and descent panels were checked, with no console errors. The verifier passes.

## Trust-gated dialogue (owner, 2026-12-06)

The owner approved the NPC figures: "NPCs look good". They asked for two dialogue changes:
- no quotation marks;
- information revealed as the player progresses and gathers Confessions, because every NPC gave everything away at once and discredited the prologue. NPCs should act in character, be wary at first, and open up as they earn trust.

**What changed.**
- All quotation marks wrapping lines are gone. Quoted words inside a line, such as ‘accomplice’, stay.
- `ASK` topics are gated by trust, measured by Keepers fallen, Relics given, Confessions found and Confessions presented. Some labels have a guarded answer and an open one.
- Relic memories, Roland's greetings and Roland's sacrifice lines follow the same gates.
- The ladder is in [STORY](../design/STORY.md#what-each-npc-reveals-and-when).

**Verifier.**
- At a first meeting, and for a player with Keepers but no Confessions, no NPC says any secret: demon, usurper, "not traitors", the thing behind the Door, false miracles, the countersignature, or Roland's doubts.
- Every NPC's topics grow along the ladder. Roland's grow with the pages presented to him.
- Vespera's truth needs two Keepers and two pages.
- Late in the game the NPCs together tell the whole plot.

**Critic round.** One narrative reviewer walked the campaign stages. It found no leak at a new game, but several in lines the first pass had not gated. All were applied:

| Finding | Severity | Action |
| --- | --- | --- |
| Roland's greetings and Relic lines doubted with Keepers fallen, not Confessions presented | must-fix | Stiff greetings and sacrifice lines until the first page is presented; his memories wait for it too |
| Roland's Yseld reply said he knowingly entered the living as remains, against "I never asked why" | should-fix | He entered them "on an order I did not read" |
| Maelis opened up at two Keepers with no pages, while her arches topic was still guarded | should-fix | She opens up on the first page only |
| Sacrifice lines leaked: Maelis's "thing behind the Door" and Vespera's "leash" | should-fix | Neutral lines |
| Vespera's two-Keeper greeting said she tried to keep the Door shut | should-fix | "Ask me how when you are less his" |
| Where Confessions hide was said only in one greeting, and the topic needed a page first | should-fix | Maelis's guarded records topic now points to the carved saints' faces |
| Vespera's soldiers' words topic was warm before trust | nit | A guarded variant |
| The verifier checked secrets only at a new game | nit | It now also checks the no-Confessions track |

## Title screen rework (owner, 2026-12-06)

The owner asked for "something a little more modern, big and prominent like emberwick's title screen". They also noted that the beam of light in the art was off centre and cut through the menu text. Emberwick is third-party, so only its layout idea is used: a big centred logo, a ruled tagline, a centred menu with a cursor, key hints and a version label.

- **The art.** `descent.webp` is cropped so the beam sits on the centre line (column 616.5 of 1,234). The closing charge and the title now share one 16:9 stage, fitted inside the frame, so the lettering stays aligned with the art. Around the stage, the same art shows blurred and dark.
- **The lettering.** [`title-art.js`](../../src/game/title-art.js) rasterises system serif type, thresholds it to hard pixels, and shades it in banded gold with a lit top edge, a dark lip, an ink outline and a drop shadow.
  - "OATHBREAKER'S" sits over a large "DESCENT", with the beam running behind the logo's centre.
  - The tagline sits between gold rules. It was first *Break the Oath*; the owner asked for a change. It is now *Seven Went Before*: the Vessel follows the descent of the seven, the first oathbreakers (owner's reading of the title).
- **The menu.** New Game and Continue sit on a dark band between the logo and the Vessel's halo, so the beam passes behind the band, not through the words. Arrow cursors flank the chosen row and bob unless reduced motion is on.
- **Corners.** Key hints at the bottom right change with the device. A version label sits at the bottom left.
- **Input.** Transparent buttons over the drawn rows keep pointer and assistive use working.
- **Check.** The verifier checks that the menu rows are centred, sit between the logo and the halo, and don't overlap. Captures: [`title-r1.png`](m02b/title/title-r1.png) (first pass), [`title-r2.jpg`](m02b/title/title-r2.jpg) (after the critic round).

### Critic round

An independent reviewer checked the change in the browser, decoded the art and timed the drawing. It confirmed the beam is centred (columns 616 to 617 of 1,234, with the centre at 617), the hit areas line up, the font fallback fits, and Electron supports the CSS used.

| Finding | Severity | Action |
| --- | --- | --- |
| The closing charge text started above the art | must-fix | The double-counted padding was removed |
| The stage never filled the frame, because of the frame's padding | should-fix | The stage panels have no padding |
| Every cursor bob re-rasterised all the small text (5.5 ms) | should-fix | Labels are cached; a bob redraws only the arrows and composites |
| Uneven pixels at non-integer scales | nit | Accepted |
| Mouse users see gamepad hints | nit | Not an issue: the mouse never changes the input device, which stays on keyboard |
| `.chosen` no longer styled, and the chosen row is not announced | nit | Buttons carry `aria-current` |

