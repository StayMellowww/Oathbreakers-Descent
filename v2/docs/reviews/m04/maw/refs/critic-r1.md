# Milestone 4.10a Osseous Maw reference studies: critic review, round 1

Reviewer: independent critic, 2026-12-19. I viewed all 24 candidates at full size. I also viewed the 12 character sheets reduced to game size (each sheet scaled so its own hero stand-in is 16 px tall), in colour and as silhouettes, and zoomed crops of Vorag's heads, the sluice gates and the small background figures. I judged them against AGENTS, M4-BUILD 4.10, WORLD, STORY, BOSSES section 6, the prompts in `round-1/record.json`, the Sanctum critic's round 1, the seven locked ground enemies, `malakor-turn`, and eight locked Vault, Cloister and Sanctum rooms.

Coordinates are approximate pixels in the 1344×768 candidates, read by eye. For the rooms, one candidate pixel is about 0.48 game pixels. Sizes in game pixels are estimates from the same readings.

## Picks

| Subject | Lock | Why it wins | Borrow |
| --- | --- | --- | --- |
| Rib Crawler | **rib-crawler-d** | The only tell that is a rib cage opening like a trap. No other enemy has that outline. | Attack from **rib-crawler-c**: head down, rump and back legs high |
| Cistern Leech | **cistern-leech-a** | Hump, tall column and long low lunge are three clear outlines. It faces left. | The round, eyeless lamprey mouth from **cistern-leech-b**; the body rooted in water from **cistern-leech-d** |
| Vorag | **vorag-turn-c** | The longest, heaviest and most animal body. The closed-mouth front view is the one sad face in the batch. Empty eye hollows. | The risen pose with the back still in the water, and the reliquary chain, from **vorag-turn-b** |
| Rib Walk | **rib-walk-b** | The ribs come down to the floor as real arches. Long clear causeway. No seated skeletons. | Broken rib stumps from **rib-walk-a** |
| Cistern Steps | **cistern-steps-c** | The flights are the most side-on and join into a route. Paired bone brackets under the main ledges. | The low side channel and its arch from **cistern-steps-b** |
| Offering Table | **offering-table-b** | The least mirrored room (0.40), a long floor, and the best chutes and hooks. | The jaw as a standing arch from **offering-table-c** |
| Gullet-Vault | **gullet-vault-c** | The bluest walls, a wide pool with floor on both sides, and ribs that close like a throat. | The orderly ribs springing from a spine in **gullet-vault-b** |

**No rerun is needed.** Every fault below can be fixed in code. The nearest to needing one is Vorag: no side view has his mouth closed. His four tell poses are already planned for 4.10d, so ask for it there and do not pay twice.

## The main questions

### Rib Crawler: do crawl, tell and attack differ?

**Not on any one sheet, but yes with d's tell and c's attack.**
- **a:** the crawl is clear, but the tell (x 585–1015, y 30–308) and the attack (x 760–1213, y 435–708) are nearly the same drawing.
- **b:** the tell (x 580–810, y 178–455) is upright and clear. There is no attack: the other figures repeat the crawl.
- **c:** three outlines. The tell (x 550–808, y 123–502) is very tall and reads as a skeleton person sitting up out of a bowl. The attack (x 993–1220, y 245–502) is good.
- **d:** the tell (x 560–833, y 375–668) is an open trap, instantly different from the crawl. Its attack (x 880–1205, y 100–285) is too close to the crawl: only one back leg lifts. The last figure (x 940–1220, y 390–640) is on its back in the air and is not an attack.

**Is it distinct from the other ground enemies? Yes.** Six of the seven stand upright or stooped. The one to watch is the **Vault Scarab**: also low, domed and six-legged, with a tell that opens its body. Keep them apart this way:
- The Scarab's shell lifts at the **back**. The Crawler's cage opens at the **front**, toward the player.
- The Scarab is a solid gold dome that then charges. The Crawler is open pale bars with darkness between, and snaps on the spot.

### Cistern Leech: is the hidden state fair, and do tell and lunge differ?

**The hint is fair in a, b and c.** A low hump with pale rings breaks the waterline (a x 70–170, y 510–550; c x 145–320, y 555–675). At game size in a it is about 20×8 px and can be seen. In d the three rings stand loose on a mound like handles (x 70–225, y 482–540), which looks like an object to pick up.

**Tell and lunge differ in all four.** The clearest pair is a: a column (x 503–590, y 297–545) against a long low body (x 890–1235, y 435–545).

No sheet follows the brief on the mouth: every tell has it open. That loses the best cue. Closed for the tell, open for the lunge.

### Vorag

- **A beast at least 3× the hero? Yes, in all four.** In c he is about 59 px tall in the first side view and 72 px in the second, against a 16 px Vessel, and about 150 px long in the second.
- **A sad, faithful guardian? Only partly.** Every side view roars with pointed teeth, which says monster. C's front view (x 130–250, y 432–530) has a closed, down-turned mouth and round empty hollows, and it does look old and sad. Build his character from that head.
- **Unlike Malakor? Yes.** Malakor is upright, hooded and armoured, with a hammer and amber light. Vorag is long, low and unlit, with no tool. The shared risk is value: both are near-black. C's row of pale rib tips along the back is the answer.
- **Lit eyes? None.** D has one pale pixel in the side view's hollow (about x 145, y 238) that looks like a glint. Leave it out.
- **Gore? No blood.** The purple mouth flesh in a, b and d is strong (a x 900–1015, y 230–410). C's is the darkest. Make the mouth near-black.
- **Submerged and risen? Yes.** B shows it directly (x 768–1240, y 360–697): tail and lids out of the water, chest up, one arm on the edge. C's back view (x 825–1000, y 425–690) shows the lids as one overlapping ridge, which is what should show when he is under. The ridge alone can be his moving waterline cue.

### Rooms

- **Playable side-on route:** rib-walk-b, cistern-steps-c and offering-table-b are the closest, but every floor still shows its top surface.
- **Vast hazed distance, ruins, foliage, flowing water:** met in all twelve.
- **Indigo stone: not met.** Frame averages run from (71, 76, 83) to (81, 83, 84). Green is above red in every one, so the stone is slate with a cold green cast. Gullet-vault-a and b are the worst, with warm grey walls. This is worse than the Sanctum batch.
- **Does the pool leave room to fight? Yes.** In gullet-vault-c the pool is about x 450–900, some 214 px wide, with about 170–180 px of floor each side in a one-screen room.
- **Different from the other wings?** By material, yes: bare bone, yellowed wax, rusted chutes and standing water. By layout, not enough:
  - cistern-steps-c repeats `sanctum-candle-tiers` and `vault-hoard-descent`: two facing stairs with a pale gap in the middle.
  - offering-table-b repeats `sanctum-pyre-altar`: altar on the left, breach and channel on the right, white flowers in the corners.
  - gullet-vault-c repeats `sanctum-heart-forge`: centred round opening, roots and matching wall ledges.
- **Bright green:** small, about 1% of a frame or less. The pale ferns are the main case (cistern-steps-c x 95–175, y 490–550; x 1100–1170, y 548–608).
- **Gore:** none. Whole skeletons do appear; see the flags.

## What the build must correct

**Must fix: it would break play or an owner's rule**
1. Perspective floors, pools and channels. Build flat side-on strips; a pool is a cut in the floor with a level water surface.
2. Mirror symmetry. Measured left-to-right likeness is 0.84–0.96 in all Rib Walk, Cistern and Gullet rooms.
3. Slate stone. Push it to indigo, with red at or above green.
4. Open mouths in the Leech's and Vorag's resting and tell poses.
5. Lit eyes on the Leech (a, c and d). Draw no eyes at all.
6. Unsupported pieces: hanging rib halves, and bones stuck to a wall that hold nothing up.
7. Sizes of both regular enemies, which are far over the brief.

**Should fix: it would look wrong**
1. Human skulls on the Crawler, and human skeletons in wall niches.
2. Bright yellow wax and gold. Use a dull ochre ivory.
3. Layouts that repeat the Sanctum (above).
4. Fog streaks across the play space.
5. Pale mint and green leaves. Use bone and lilac-grey, with a little dull olive.

**Ignore: study noise**
- The wrong facing, extra figures, hero stand-ins of different kinds, labels and pale specks.

## Flags

- **Lit or drawn eyes:** leech-a lunge (x 938–955, y 449–466) and pale eye spots on its other heads (x 515–580, y 305–320); leech-c (x 810–828, y 344–360; x 1052–1070, y 449–465); leech-d (x 1130–1144, y 374–388). Leech-b has none.
- **Text:** all four Crawler sheets. A: "tell", "crawl", "attack". B and c: the name. D: "The Crawl" and the name.
- **Hero marks:** no new figure has the halo or crescent. Vorag-b's front view has an empty black opening like the hero's hood (x 530–605, y 122–172).
- **People:** rib-walk-a has a standing figure in the distance (x 740–757, y 485–517). Gullet-vault-b has small ones on the bridge (x 565–660, y 380–412).
- **Skeletons as bodies:** rib-walk-a (x 130–205, y 345–558; x 1160–1240, y 345–560) and rib-walk-c (x 103–180, y 325–530; x 1180–1255, y 340–530). They are seated corpses, which the brief forbids. Offering-table-a also has one in its wall niche (x 335–375, y 260–330) and more in its far chapels.
- **Animal shape:** a pale four-legged mark and a matching wax stain on the wall in cistern-steps-b (x 835–915, y 65–160).

## Lock notes

### Rib Crawler: rib-crawler-d

Keep:
- **The tell** (x 560–833, y 375–668): ribs split into two rows of teeth, darkness inside (x 635–720, y 510–590), standing on short legs.
- **The crawl's wedge** (x 50–348, y 490–668): skull on the ground, highest point over the back legs.
- **The thick, close ribs.** They survive the reduction better than c's thin ones.
- **Linen scraps** in dull ochre (x 330–348, y 540–575).

Take from rib-crawler-c:
- **The attack** (x 993–1220, y 245–502): head on the ground, body steeply raised, back legs in the air.
- **The gap between ribs** (crawl x 125–325, y 330–450), so the inside reads as empty.

Do not copy:
- **The human skull** with two eyes and a tooth row (x 50–133, y 577–662). Draw a long, blunt, jawless animal plate with one hollow in profile.
- **The vanished skull in the tell.** Show the plate as the upper lip of the trap, so the player knows which end bites.
- **The size.** In d the crawl is about 32×53 px. Build it near the brief: 16–18 px tall and 32–36 long in the crawl, and about 28 px tall in the tell.
- **Every rib.** At that size draw five or six, each at least 1 px wide with a 2 px gap.

The last figure in d, on its back with its legs curled, is a good death pose.

In the room, a pale bone enemy walks before pale bone ribs. Keep its path in front of dark wall or haze, and draw its ribs a step lighter than the architecture.

Rejected: a (tell equals attack); b (no attack); c as the base (the tell is a sitting skeleton about 86 px tall).

### Cistern Leech: cistern-leech-a

Keep:
- **The hump** with three pale rings (x 70–170, y 510–550).
- **The lunge** (x 890–1235, y 435–545): long, low, level, tapering.
- **The soot body and thin rings** (x 1020–1215, y 500–540). B's wide bands look like a striped sock.

Take from the others:
- **The mouth from b** (x 1080–1222, y 462–632): a ring of small teeth, no jaws, no eyes. Turn it to profile, so the ring becomes a flat funnel at the front.
- **The waterline from d** (x 560–660, y 285–605): the column rises out of the water with its body visible below. It never leaves the channel whole.

Do not copy:
- **The snake's head** with hinged jaws and an eye (x 890–985, y 435–530).
- **The second head** beside the hump (x 232–310, y 460–545).
- **The tell standing on stone** (x 518–688, y 390–545). Keep it in the water.
- **The front-facing tell.** Draw it in profile, mouth closed to a blunt point, head drawn **back** away from the player in a shallow S.
- **The olive blocks.** The stone is indigo.
- **The size.** The tell is about 51 px tall and the lunge 71 long. Aim for a tell 26–30 px above the water, a lunge reaching about 36–40 px past the edge, and a body 7–8 px thick.

For a fair ambush, the hump should show before the Vessel is in reach, move a little, and come with a ripple and a sound. Use the bone rings nowhere else in the water.

Open for 4.10b and 4.10c: the lever drains the cistern. Decide what happens to the Leech and its channel when the water goes.

Rejected: b (striped pipe; the lunge is short with a face-on mouth); c (two heads on one body); d (loose rings; the lunge stands up almost as tall as the tell).

### Vorag: vorag-turn-c

Keep:
- **The long body and tail** (x 685–1270, y 55–345), low at the hips and heavy at the shoulder.
- **The closed, sad front face** (x 130–250, y 432–530).
- **The tomb lids** along the spine (x 858–1180, y 70–285), largest at the neck.
- **The pale rib tips** beside them (x 900–1240, y 140–290). They keep him readable against dark water and wall.
- **The overlapping ridge** from behind (x 865–945, y 435–690).
- **Two strong forelimbs and no hind legs** (x 855–955, y 205–365).

Take from vorag-turn-b:
- **The risen pose** (x 768–1240, y 360–697): back and tail breaking the surface, one hand on the stone.
- **The stole and chain** hanging as separate things (x 1010–1145, y 410–605), and the small reliquary.

Take from vorag-turn-a: **the carved marks on the lids** (x 1005–1215, y 168–350), shallow and in indigo stone, not olive.

Do not copy:
- **The roar at rest.** Draw the jaw shut in every quiet pose. Open it only to bite, and slowly.
- **The needle teeth** (x 685–790, y 70–210). Draw wide, worn, uneven blocks like tombstones, some missing.
- **The gold necklace** (x 360–460, y 170–325). Separate it: dull ochre wax on the shoulders, a frayed pale stole, a thin broken chain.
- **The crocodile's narrow snout.** The head should be blunter and heavier, as in the front view.
- **Even, matching lids.** Vary their height, tilt and breaks, and let one or two be missing.

**Scale.** About 60–64 px to the shoulder lids at rest and 72 px or more risen meets the owner's rule. At 150 px long he fills two thirds of the drawn pool, so a straight body cannot turn round in it. Let the tail curl, or stay under. Final numbers belong to 4.10d and the owner.

Keep his body away from Malakor's language: no charge along the floor, no amber and no chain used as a weapon.

Rejected: a (front view is a squat frog with a tombstone crown; no tail); b as the base (no back view, only a ring of body, x 862–1205, y 22–282; a hooded front view); d (upright with hanging arms, so it reads as a lizard man).

**For the tell poses in 4.10d,** feed `vorag-turn-c.png` and ask for: "strict side profile facing left in every pose, mouth closed unless stated, blunt heavy head, wide worn blocks for teeth, long body low in the water, tomb lids of uneven height, dull ochre wax, no bright gold, no purple flesh, empty dark eye hollows".

### Rib Walk: rib-walk-b

Keep:
- **The ribs as arches** from floor to vault (x 240–500, y 45–527; x 850–1115, y 45–527), gripped by roots at the foot.
- **The long flat causeway** (x 95–1255, y 515–605), about 550 px of clear floor.
- **The stacked-bone niche** (x 135–205, y 315–517), set back and dim.
- **The linen line** (x 320–1020, y 140–330). It points to the cartway.
- **The distance:** balconied towers, one arched bridge and a fall (x 530–870, y 45–510).

Do not copy:
- **The centred opening and matching rib banks.** Space the ribs unevenly along a scrolling room, some close, some far apart, and let one lean.
- **The two water troughs running at the viewer** (x 350–550 and x 800–1010, y 600–705). Build one dry channel along the floor's front edge.
- **Skulls on the stacks** (x 143–175, y 317–350; x 1180–1210, y 318–352). Long bones only.
- **Fog streaks** (y 125–165 and y 325–370, full width).
- **Cream flagstones** (x 180–1150, y 515–555). The floor is indigo.

Borrow **rib-walk-a's broken stumps** (x 845–900, y 490–552; x 930–1018, y 405–555) for low, uneven ruins. Keep them behind the play line, so they do not look like obstacles.

Rejected: a (the causeway turns toward the viewer, x 560–790, y 545–705; seated skeletons; a figure); c (ribs end in mid-air over the floor, x 340–585 and x 750–1010; whole skeletons).

### Cistern Steps: cistern-steps-c, stacked

Keep:
- **The left route:** landing x 165–350, y 235; stairs x 345–460, y 245–310; landing x 450–562, y 305; stairs back x 280–460, y 310–415; landing x 165–370, y 415; stairs x 300–430, y 470–555; landing x 400–525, y 545.
- **The right foot of the stair** (x 815–1130, y 490–690) reaching the pool.
- **The paired bone brackets** (x 165–358, y 250–335; x 160–362, y 435–518). They visibly carry the ledges.
- **The lever's linkage** (x 665–840, y 498–660): a rod from the landing to the gate. It explains itself.
- **The thin falls** off the ledges (x 428–450, y 555–695) and the triple fall in the distance.

Do not copy:
- **Two facing stairs.** Use one route that crosses the shaft, with a tall blank wall on one side and the open depth off-centre. This also separates it from the Candle Tiers.
- **Single bones on the wall** (x 478–515, y 420–525; x 832–858, y 423–477). They hold nothing. Keep bone only under a ledge.
- **Wax on treads and landings.** It hides the walking edge. Let it start below the lip.
- **The gate standing free in open water** (x 608–735, y 567–685). Set it in a stone wall between pool and channel.
- **Loose treads.** Stairs walk as slopes, so give them a solid side.

Borrow from **cistern-steps-b** the low arch (x 835–1030, y 420–615) and the channel beneath it (x 900–1120, y 610–720), drawn side-on. That is the Leech's place and the way to the drained channel, C3. Mark a tide line well above the water, so that the player sees that the level can change. The new return stair must be readable only after the drain.

Rejected: a (0.92 mirrored, with railings and a channel in perspective); b as the base (a strong second; its upper steps face the viewer, x 440–510, y 275–345, and its bones lean on the wall without meeting the ledges, x 130–280, y 238–335).

### Offering Table: offering-table-b

Keep:
- **The great table** square-on (x 138–655, y 448–585), about 246×65 game px, cracked through.
- **The rusted chutes** of unequal length (x 122–275, y 80–330; x 412–475, y 80–325) and **the empty hooks** (x 340–375, y 175–228; x 385–417, y 235–280).
- **The breach** off to one side, with its chapel and fall (x 680–1080, y 105–500).
- **Tarnished cups** (x 187–620, y 408–467), few and uneven.

Do not copy:
- **The channel as a river toward the viewer** (x 840–1010, y 560–768). Make it a narrow trough in the floor's edge.
- **Wax pouring from the chutes** (x 322–352, y 305–385; x 412–440, y 290–380). It looks like food or bile. Let old wax hang from their lips, dry.
- **The whole beast's skull** (x 948–1240, y 303–575). With the upper jaw it looks like a monster's head waiting to bite.
- **The Pyre Altar's layout.** Let the table span most of the hall, move the breach behind or above it, and stand the jaw arch at the trial's end.

Borrow **offering-table-c's standing jaw** (x 880–1205, y 375–590) as an uneven arch of lower jaw bones only, at least 48 game px of clear height, with its foot set in the floor. The Vessel walks under it to the trial.

Open for 4.10b and 4.10e: the table's top is about four heroes above the floor. Give the altar a low broken end or a step where the Relic goes, with no cups there. Keep the rest station and the trial's door clear of the jaw.

Rejected: a (a severed-looking skull; a skeleton in the niche; a hanging dish on no chain, x 308–380, y 328–420); c as the base (the jaw's upper pieces join nothing, x 950–1035, y 280–385).

### Gullet-Vault: gullet-vault-c

Keep:
- **The wide flat floor and broad pool** (pool x 450–900, y 590–662), with straight stone edges.
- **The dark indigo walls** (x 85–280, y 100–560), the best stone colour in the batch.
- **The ribs closing from above** (x 275–655, y 0–450; x 690–1075, y 0–455). They give the throat without any flesh.
- **The lowest ledge on each wall** (x 150–283, y 415–470; x 1063–1197, y 415–470).
- **The drowned aqueducts and twin falls** (x 500–850, y 240–560).

Do not copy:
- **Tangled, antler-like bone** (x 420–655, y 0–320). Take b's plain parallel ribs springing from a broken spine (x 245–655, y 0–460).
- **Matching halves.** Make one bank of ribs longer, break two ribs, and put the opening off-centre.
- **Three ledges a wall** (also x 103–198 and 232–300 at y 303–360). One each, at different heights.
- **Water falling on the fighting floor** (x 245–285, y 420–615). Let it run down the wall into a grate.
- **Grates and chains on the walking line** (x 252–368, y 610–630; x 410–535, y 670–720). Set the grates flush at the far ends.
- **Pale haze down to the floor** (x 400–950, y 450–565). Vorag is dark, so some pale ground behind him helps when he is risen. The Vessel and falling water need dark wall at the sides.

Play, to settle in 4.10b and 4.10d:
- About 214 px of water is a long gap. With no Relics the Vessel must be able to cross it or climb out of it from any point. A shallow bed, or side walls no higher than a plain jump, would do it.
- Keep at least 170 px of dry floor on each side. He has to be baited onto an edge, and the Vessel needs room to back away.
- Keep the water's surface plain and dark. His ridge must be the only thing that moves on it.

Rejected: a (warm grey walls, 0.96 mirrored, rib tips shaped like hands, x 595–650, y 190–330); b as the base (grey-tan stone, a smaller pool, figures on the bridge, two ledges and a lantern pair a side).

## Round 2

None advised. A Vorag rerun (about $0.16) would buy one thing, a side view with a closed mouth, and the planned tell poses can ask for that. A room rerun ($0.04 each) would most likely return the same mirrored, perspective floors, as it has for every wing so far.
