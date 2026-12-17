# Milestone 4.7a Clockwork Cloister reference studies: critic review, round 1

Reviewer: independent critic, 2026-12-16. I viewed all 20 candidates at full size, plus zoomed crops of the hero stand-ins, Obediah's face and loupe, the Custodian's head, and the middle of two Counterweight Stair studies. I judged them against WORLD row 3 ("Bronze bells, iron chain and dusty indigo light"), the Cloister enemies row, STORY (Obediah, Architect of the Reliquary, who tried to jam the Great Pendulum), M4-BUILD 4.7, the Vault critic's round 1 (`docs/reviews/m04/vault/refs/critic-r1.md`) and `refs/locked/README.md`. Coordinates are pixels in the 1344×768 candidates.

`round-1/record.json` now holds every prompt in full, with seeds and settings. That fixes the gap the Spire and Vault critics flagged.

## Picks

| Subject | Lock | Why it wins |
| --- | --- | --- |
| Clockwork Custodian | **custodian-b** | It has the only three beats that differ at thumbnail size: an upright plod with the bell-weight hanging, a lean-back tell with the arm up and the chain arcing high behind, then a forward slam with the weight on the floor. There is no halo. It has a lit eye slot, and the strike is drawn facing the other way; see below. |
| Obediah turnaround | **obediah-turn-a** | It has the only true side profile: a stooped hood seen from the side, a brass loupe over the eye, and the clock frame on the back. Its three views agree. Two faults must not be copied: two lit eyes in the front view, and a spiked ring on the frame's crest that sits like a halo. He is about 5.3× the stand-in. |
| Sundial Court | **sundial-court-c** | It has one sundial at one side, which is what was asked. a and b each have two dials placed in mirror image. A half-buried gear wheel balances it on the left. The fall pours off a visible arcade gallery. |
| Counterweight Stair | **counterweight-stair-b**, stacked in the build | It has the cleanest tiers. The upper alcove sits on a balcony carried by a visible corbel bracket, which suits the Bell Moth. It has the round's only real counterweights, a ball weight and a weight block on a gear. The falls pour from a far aqueduct arcade. None of the three is a portrait shaft. |
| Sleeping Gallery | **sleeping-gallery-b** | It is the least mirrored room of the round. Stone sleeping niches with bunks fill the left. The right end has the workshop door beside a bench and tools, with a big stopped clock above. A railing runs over the drop, and the fall comes through a far window gap. |
| Dormitory | **dormitory-b** | It has the only pendulum that is one coherent object: a rod from one pivot to one bob. a has a loose extra rod with motion streaks, and c hangs its bob from both a chain and a rod. It also has the largest and clearest cracked clock face with exposed gears, high ledges on both side walls, and a fall under the clock. |

## Flags

### Hero stand-ins (the hero has one lavender eye and the thorned lavender halo)

- **Correct:** custodian-a, custodian-b, obediah-turn-a, obediah-turn-b and obediah-turn-c.
- **Wrong:**
  - custodian-c: the eye is right, but the enemy copies the halo; see below.
  - custodian-d: no halo.
  - obediah-turn-d: two lavender eyes (x 395–440, y 600–690).
- obediah-turn-a puts a thin vertical height bar beside each stand-in (for example x 370–380, y 610–690). It is a measuring mark, not a prop. Ignore it.

### Enemies copying the hero

- **custodian-c is disqualified.** The Custodian wears the hero's lavender halo, a flat ring above the bell head, in all three frames (x 185–275, y 270–315; x 515–605, y 270–325; x 1055–1145, y 275–330). Its strike is otherwise the best of the round; see Borrow under the Custodian.
- **Lavender effects in custodian-a and custodian-b:**
  - custodian-a's tell has lavender spark streaks (x 580–640, y 360–440);
  - custodian-b has lavender crackle across the chest gear in the tell (x 640–720, y 415–470) and the strike (x 1090–1150, y 380–460).
  Lavender belongs to the Vessel. Show the faster gear as a 1 px dull-bronze glint, or as spokes that blur by turning faster.
- No candidate swings the hero's crescent slash.

### Eyes

- **Custodian, all four sheets:** a lit lavender eye in a dark visor under the bell dome. Examples: custodian-a x 160–200, y 530–545; custodian-b x 155–190, y 400–420; custodian-d x 355–375, y 425–445. The prompt asked for a bell head with no face. Draw the dome closed. A dark mouth-of-the-bell opening is fine if it is unlit and has no eye pixels: a bell's empty mouth with the clapper as a dull nub.
- **Obediah:**
  - a: the side view's loupe (x 155–178, y 233–262) is dull brass with a pale lens glint and no glow, which is right. The front view has two lit lavender eyes in the hood void (x 640–685, y 232–248), which is wrong.
  - b and c: a lit amber eye in the side and front views (b x 215–245, y 195–225; c x 215–240, y 205–230 and x 720–745, y 205–230).
  - d: the only sheet with no glow anywhere. Its loupe is a dull brass ring (side x 150–180, y 205–235; front x 655–690, y 200–230).
  - For the build, every view shows the loupe as a dull-brass ring with a dark lens and at most 1 px of cold glint. The other eye socket is shadow, with no pixels.

### Text, signatures, figures

- No signatures in this round.
- **Clock faces carry Roman numerals.** They appear on the far towers of every Sundial Court, on the wall clocks of every Sleeping Gallery and on every Dormitory clock face (dormitory-b x 500–850, y 30–370). Numerals are text. Draw the dials with plain tick marks, and use heavier ticks at the quarters.
- **counterweight-stair-b:** small upright finials on the far bridge parapet read as tiny figures (x 640–700, y 303–318). Leave them off.
- **dormitory-b:** a framed panel on the right ledge (x 1115–1160, y 255–325). Draw it blank or leave it out.

## Enemy lock notes

### Clockwork Custodian: custodian-b

Do the patrol, tell and strike read clearly and differ? **Yes, the clearest of the four.**
- **Patrol** (x 115–415, y 295–635): upright clock case on jointed legs mid-stride, with the bell dome forward and the weight hanging on its chain behind (x 335–415, y 525–620).
- **Tell** (x 520–940, y 145–635): the body leans back, one arm rises, and the chain arcs high over the back with the weight at the top (x 850–940, y 155–250). It is the only tall, open shape in the cycle.
- **Strike** (x 905–1260, y 305–635): the weight is down on the floor with a dust kick, and the chain runs from the case to the ground.

The other sheets fail the test:
- **custodian-a** has the same order, but its tell lifts the weight over the front of the head (x 520–620, y 300–385) instead of behind. Its patrol and strike are both low boxes of the same size.
- **custodian-c** is disqualified by the halo.
- **custodian-d** is not in side view: the case is drawn face-on with the gear to the viewer. Its tell raises the bell forward in the hand (x 765–855, y 190–275), not behind, and its patrol and strike are nearly the same silhouette.

Keep:
- **The tall clock case** with a carved bronze hood and a round open window showing a dark gear (x 170–320, y 295–535). That is the "body like a clock case" brief, and it reads at game size as a brown block with a dark disc.
- **The bell dome as the head**, pushed forward and stooped (x 115–225, y 300–425). It is drawn closed, with no visor; see Eyes.
- **Short jointed iron legs** with bronze boots, and the heavy plod.
- **The iron chain to a bronze bell-weight**, and the three-beat order.
- Scale: the stand-in is about 95 px with its halo (y 540–635). The Custodian is about 340 px from knob to foot, about 3.6×, which is too tall for the brief. In game make it about 32 px, twice the hero, so the tell's raised weight peaks at about 44 px.

Do not copy:
- **The strike is mirrored.** The Custodian turns to face right, and the weight lands behind it at the left (x 945–1030, y 540–635). Keep it facing the same way as the patrol, with the weight slammed down **in front** and the chain taut forward, as the prompt asked.
- **The lit visor slit** and the **lavender crackle**; see the Flags.
- **The 3/4 case.** The gear window faces the viewer while the head is in profile. In code, draw the case as a side slab, with the gear window shown as a narrow slot on the front edge or as the open back hatch.
- **No drum on the back.** The chain comes off a grey cap on the case top (x 245–305, y 295–330). The prompt asked for a drum; take custodian-a's (below).

Borrow:
- **custodian-a's chain drum** on the back of the case (x 1170–1235, y 440–530). It is a spool with the chain wound on, the clearest drum in the round. In the strike, the drum and back are left open as the punish window, as the prompt asked.
- **custodian-c's strike** (x 885–1290, y 330–625): the case pitched forward, the chain taut on a diagonal to the weight buried in the floor in front, and the debris. This is the strike pose to build, without the halo.
- **custodian-c's small square gear window** with the gear face (x 260–345, y 440–530) can replace b's large round window if the slab reads too busy at 32 px.

## Obediah turnaround: obediah-turn-a

Keep:
- **The side profile, facing left** (x 115–360, y 60–695). He stoops forward with the hood jutting out, the loupe over the eye socket, and one long arm resting on the key's bow. The work-coat and leather apron fall straight with tools hung on the apron (x 220–265, y 425–525). The tall narrow clock frame stands on his back with the pendulum bob at its foot (frame x 305–360, y 60–510; bob x 325–355, y 440–510). This is the view the player sees.
- **The front** (x 535–770, y 60–695): the leather apron with a pocket and hung tools (spanners, keys and a calliper, x 615–720, y 340–535), long grey-brass fingers, and the frame rising behind the hood.
- **The back** (x 945–1190, y 60–695): the full frame with a crossed strap harness, the rod and a large brass bob at the small of the back (x 1015–1095, y 455–530). The views agree, so the build can turn him. The bob at his back is the "second spine". In the fight, the bob is the obvious thing to swing as a tell.
- **The great key as a staff**, held bow-up like a cane, with the bit at the floor (side x 115–195, y 395–695). It is about half his height.
- Scale: the stand-in is about 100 px with the halo and 80 px without (y 595–695). The hood top is at about y 168, which is about 527 px to the floor, or **about 5.3× the stand-in** (6.6× the body). With the frame (top at y 60) it is about 6.4×. That passes the 2–3× rule. In game aim for about 80–90 px to the hood and about 100 px to the frame's top, beside Midas-Vane and Malakor (about 96).

Do not copy:
- **The two lit eyes** in the front view (x 640–685, y 232–248). Use the dull loupe in every view; see Eyes.
- **The frame's crest.** A spiked ring with a cross sits around and above the hood in the front and back views (front x 598–722, y 60–135; back x 990–1115, y 65–135; side x 315–355, y 60–110). Seen from the front it reads as a thorned halo behind his head, the hero's mark. Use **obediah-turn-d's plain iron arch** with a small ring finial (front x 605–755, y 50–110) instead.
- **The gold frame.** The upright bars are bright gold. Make them dark iron with brass only on the rod, the bob and the escapement, as in d. That keeps the wing's dull-bronze-and-iron palette and makes the swinging bob the one bright thing.
- **The side-view key** is drawn behind the near leg at one point (x 150–170, y 500–560). Keep the key in front of the coat.

Borrow:
- **obediah-turn-d's face**, a dull brass loupe in a black hood with no glow (side x 150–180, y 205–235), and **its iron frame**.
- **obediah-turn-b's ornate key bow** (x 150–225, y 255–330), a quatrefoil, and its long shaft. It is the most "great key" of the four, if it is drawn dull bronze.
- **obediah-turn-c's peaked clock-case top** on the frame (side x 340–425, y 105–165) is an alternative crest, a little grandfather-clock hood. It avoids any ring shape. Pick one, either d's arch or c's peak.

Do not take:
- obediah-turn-b and c's side views, which are 3/4 front views. The apron and both arms face the viewer (b x 145–420, y 120–695; c x 160–425, y 110–685).
- obediah-turn-d's side view, which is also a 3/4 front view (x 100–355, y 145–690), though d is otherwise the most on-brief sheet for colour and face.

## Rooms: shared faults

All twelve room images share these faults. The build must not copy them:
- **Grey stone and grey-white haze, again.** None of them is indigo, even though every prompt said "indigo stone, never grey". Tint the stone indigo with a dusk-violet haze, as in the descent recipe. Keep warm light to narrow dusty beams, with bronze only in the bells, the gears and the pendulum.
- **Perspective floors.**
  - The Sundial Courts lay the dials as ellipses on a receding pavement (sundial-court-c x 760–1095, y 560–640).
  - The Dormitories recede to a vanishing point, with elliptical cast shadows under the bob (dormitory-b x 470–600, y 585–610).
  - The Sleeping Galleries show the deck's top face, and their side balconies recede.
  In the game every floor is a flat strip, and a sundial is a low raised slab seen edge-on, with the gnomon standing up from it.
- **Mirror symmetry.** sundial-court-a and b, all three Dormitories, sleeping-gallery-a and c, and all three Counterweight Stairs are built as two matching halves around a central gap. Break it.
- **Horizontal fog streaks** cross counterweight-stair-a and c, sleeping-gallery-c (y 130–170, y 290–330) and dormitory-a and c (for example dormitory-c y 150–200, y 410–450). Use a soft fog band between depth layers, not streaks across play.
- **Dust or snow flecks.** Pale dots float in dormitory-a (for example x 380, y 385; x 930, y 400) and counterweight-stair-b. A few motes in a light beam are fine; scattered dots are not.
- **Moss.** It is muted through most of the round, which is better than the Vault. sleeping-gallery-a has greener moss on the lower rocks (x 400–500, y 560–620; x 850–950, y 560–640). Keep the leaves dull olive-brass or frosted lilac-grey.
- **Clock numerals.** See Flags.
- **Water.** Good: every room has a fall. Most have a visible source; the exceptions are named per room below. Keep it to one fall per room, with a pool or channel where it lands.
- **The dark stone frame.** This is right, as in the Vault: real stone blocks.

Vastness: every room has a hazed far city of clock towers and cloisters, roots grown through the masonry, and a fall, so the owner's backdrop rule is met in spirit. The build supplies the depth layers through the five-depth recipe.

Room scale: at 640×360, a candidate pixel is about 0.48 game pixels. The cots are about 40 px tall in the candidates, about 19 game px. The doors are about 100 px tall, about 48 game px, or 3× the hero. That is fine for the cathedral doors, but the workshop door should be lower, about 2× the hero, as the prompt asked.

## Room lock notes

### Sundial Court: sundial-court-c

Keep:
- **The single cracked sundial** at the right with its tall leaning bronze gnomon (dial x 760–1095, y 560–640; gnomon x 895–1010, y 400–595). Build it as a raised dial slab in profile. The leaning gnomon is a good slope or perch for the Custodian's patrol to turn at.
- **The half-buried gear wheel** set into the paving at the left (x 230–520, y 585–635), and the loose gears and cogs piled by the dial (x 1080–1170, y 550–650). That is the "idle clock gears" brief.
- **The back arcade** of worn lancet arches on clustered columns (x 70–1270, y 50–560), with roots wrapped round the columns.
- **Bronze bells hung low on chains** from the arcade vault (x 130–200, y 60–370; x 220–280, y 40–350; x 1075–1135, y 40–350; x 1165–1235, y 60–370). The chains run up out of the frame, so they are anchored.
- **The far city:** two clock towers and a long cloister arcade (x 380–950, y 120–500). The fall pours off the right end of the arcade gallery (x 955–1040, y 295–490).

Do not copy:
- **The bells are placed in matching pairs** at both ends. Hang three, unevenly spaced, or drop one into the arcade as a fallen bell on the floor.
- **The dial's ellipse** and the receding pavement; see the shared faults.
- **The tower clock numerals** (x 390–430, y 225–270; x 885–930, y 235–280).
- **The light pool on the floor** (x 480–760, y 610–660), which is a perspective spotlight. Use one narrow dusty beam falling on the dial.

Borrow:
- **sundial-court-a's narrow diagonal light beams** from the vault (x 470–600, y 60–330; x 830–900, y 60–260). They are the clearest "dusty pale light in narrow beams" of the round.
- **sundial-court-b's broken bridge gallery** with its balustrade across the far court (x 330–1060, y 160–230). It is a good mid-depth parallax layer.

### Counterweight Stair: counterweight-stair-b, stacked

Does it work as a vertical shaft? **Partly.** All three are landscape rooms with two towers flanking a central drop, open at the bottom between two foreground ledges. None is a tall shaft. Treat b as one storey and stack it two or three screens tall, as the Vault's Hoard Descent was.

Keep:
- **The upper alcove** on a balustraded balcony carried by a corbel bracket (balcony x 730–1095, y 250–285; bracket x 740–800, y 280–345; alcove door x 835–905, y 135–250). This is the Bell Moth's side alcove off the climb. It is the best-supported ledge in the round.
- **The stair flights** stepping up each side:
  - left: a flight from x 345, y 515 down to a landing at x 505–590, y 590–660;
  - right: a flight from x 700, y 600 up to a landing at x 1000–1250, y 440–460.
  Alternate them left and right up the stacked storeys.
- **The real counterweights:**
  - a ball weight hanging on a chain (x 608–637, y 318–347);
  - a weight block hung on a great gear (x 705–795, y 375–500).
  The prompt asked for huge iron counterweights. Build more of these: slab weights on chains rising and falling as moving ledges, if the design wants it.
- **The great bronze gear wheels** set into both walls (x 355–500, y 345–490; x 915–1035, y 310–435).
- **The fall** from the far aqueduct arcade (x 655–690, y 415–470) with a lower cascade (x 640–700, y 500–700). Run one fall the full height of the stacked shaft.

Do not copy:
- **The stairs in 3/4**, with step faces showing depth (x 345–510, y 515–600; x 700–1000, y 440–610). They are side-on slopes, per the walkable-stairs rule.
- **The chains that pass through ledges** (x 375–385, y 470–600) and **the hanging gear that ends in mid-air** on a chain (x 985–1035, y 560–615). Every chain is anchored above and either carries a weight or ends at a pulley.
- **The left landing on a column of steps** going nowhere (x 505–590, y 590–660).
- **The far bridge's finial "figures"** (see Flags).
- **The mirrored towers.** Make one wall a sheer cliff and the other the stair tower.

Borrow:
- **counterweight-stair-c's zig-zag of flights**: three stair levels on each side (left x 100–610, y 140–620; right x 735–1145, y 305–630). That is the rhythm for the stacked storeys. Its chains pass through its stairs (x 430–440, y 60–610), so take the rhythm, not the chains.
- **counterweight-stair-a's top balcony with an arched alcove door** (balcony x 775–1175, y 295–330; door x 870–920, y 195–295), as a second alcove higher up, if the stack needs one.

### Sleeping Gallery: sleeping-gallery-b

Keep:
- **The sleeping niches**: three arched stone niches with stacked bunks and dusty bedding (x 125–455, y 280–500), and loose cots on the deck before them (x 225–460, y 450–495). That is the room's identity.
- **The workshop door** at the right end in a moulded frame (x 1150–1230, y 385–500), with a workbench and tools beside it (x 1000–1095, y 410–495) and a tool rack (x 1220–1265, y 410–500). This is the way into the Keeper's Workshop (C4, Obediah). Make it lower than drawn, about 2× the hero.
- **The big stopped clock** above the door (x 1140–1245, y 255–365), and the smaller wall clocks (x 115–160, y 240–310; x 1045–1075, y 300–340), with their hands frozen.
- **The slack bell ropes** and two bells hanging from the right (x 910–970, y 140–390; x 1005–1035, y 140–395; x 1095–1140, y 80–375).
- **The iron railing** along the deck edge over the drop (x 455–1005, y 440–485).
- **The fall** through the far window gap (x 655–705, y 360–460), seen again under the deck (x 640–700, y 540–640).

Do not copy:
- **The receding side balconies** at the top left and right (x 110–430, y 125–290; x 1030–1240, y 120–270). Draw them as flat ledges, or drop them.
- **The deck's top face** (x 85–1265, y 480–515). The floor is a flat strip.
- **The cobweb sheets** strung across the corners and under the deck (x 360–440, y 505–570; x 1040–1250, y 80–260). One or two small corner webs are enough; big sheets read as fog.
- **The clock numerals.**
- **The roof hole's flat white glow** (x 615–730, y 70–100). Make it one narrow beam.

Borrow:
- **sleeping-gallery-a's two-storey section**: an upper row of cots under the windows over a lower gallery (upper deck x 80–1270, y 200–245). It is a good vertical idea for a longer gallery. a also places a workbench beside its right door (x 1135–1260, y 390–515), which confirms b's layout.
- **sleeping-gallery-c's lower floor with the door and shelving** (x 1040–1240, y 545–685). It is an option if the workshop opens off a lower level rather than the deck's end.

### Dormitory: dormitory-b

Keep:
- **The great cracked clock face** set into the back wall, with exposed gears behind the broken dial (x 470–880, y 15–400). It is the arena's anchor.
- **The pendulum as one object**: a long bronze rod from a wall pivot to a heavy brass bob (pivot x 1085–1135, y 110–190; bob x 480–560, y 405–490).
- **The high ledges** on both side walls (x 130–280, y 295–350; x 1075–1215, y 320–350). They are the escape perches above the swing.
- **Cots pushed against the walls** (x 135–380, y 520–615; x 965–1210, y 515–615).
- **The fall** in the breach under the clock (x 620–720, y 420–560), pouring from the broken wall below the dial. The breach also shows the far ruined city through two side gaps (x 360–450, y 170–430; x 890–985, y 170–420).
- **The undercroft arcade** below the floor line (x 0–1344, y 660–768). It shows that the arena floor is a deck over the cloister below.

Do not copy:
- **The wall pivot.** The prompt and STORY ask for a pendulum hung from the high vault, the Great Pendulum Obediah tried to jam. Hang it from a pivot in the vault above the clock, so it swings across the arena through the vertical. b's rod and bob are the drawing to use, not its pivot. How low it swings, and whether the floor is safe under the bob at rest, is a design call for 4.7.
- **The mirror symmetry**: matching cots, ledges, arches and windows on both sides. Break it: put the door on one side only, collapse one ledge, or bank the cots on one side.
- **The perspective floor** and the elliptical bob shadow (x 470–600, y 585–610).
- **The clock numerals.** Draw the dial with ticks.
- **The white crack glints** drawn like lightning across the dial (x 600–860, y 20–380). Keep the cracks dark.
- **The framed panel** on the right ledge (x 1115–1160, y 255–325).

Borrow:
- **dormitory-a's clock in a breach**, with roots and the open far city around it (x 420–830, y 30–420). It shows more of the vast distance than b's walled-in clock, if the owner wants more depth behind the boss.
- **dormitory-c's chain from the vault** (x 505–520, y 0–430) is the right kind of hanger for the pendulum. Use a vault chain or rod, and one bob.
- **Do not borrow** dormitory-a's loose second rod with speed streaks (x 960–1110, y 145–220), or dormitory-c's bob hung from both a chain and a rod (x 475–970, y 355–520).

## Round 2

Every subject has a usable pick, and every fault above can be fixed in code. No regeneration is needed, and I offer no reruns. Obediah's four tell poses stay held for 4.7d, as the record says. When they are run, feed `obediah-turn-a.png` and put "dull brass loupe, no glowing eyes, dark iron frame with a plain arch top, no ring or halo shape" in the prompt.
