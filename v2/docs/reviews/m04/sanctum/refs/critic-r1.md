# Milestone 4.9a Ruby Sanctum reference studies: critic review, round 1

Reviewer: independent critic, 2026-12-19. I viewed all 24 candidates at full size: the first 20, then the four Wax Penitents from the retry. I also viewed the 12 character sheets reduced to game size, in colour and as silhouettes, and zoomed crops of Ignis's heads, the beams, two altars, the stairs and the hanging heart. I judged them against WORLD, BOSSES, STORY, M4-BUILD 4.9, the prompts in `round-1/record.json`, the Gardens critic's round 1, the locked `wrath-*` rooms, and the locked Slag Warden, Clockwork Custodian, Brass Bailiff, Bell Moth, Mirror Moth, Aurelia, Malakor, Obediah and Syrinx.

Coordinates are approximate pixels in the 1344×768 candidates, read by eye. For the rooms, one candidate pixel is about 0.48 game pixels.

## Picks

| Subject | Lock | Why it wins |
| --- | --- | --- |
| Wax Penitent | **wax-penitent-c** | Walk, tell and blow are three different outlines at 24 px. The face is blank wax with no eyes. |
| Censer Moth | **censer-moth-b** | The only level, furred body that truly flies, with a round iron censer on a clear chain. Its poses do not work: take the tell's censer from d and the attack's chain from a. The weakest pick. |
| Ignis turnaround | **ignis-turn-c** | A true profile plus front, back and action views. Gaunt, old and severe, fully clothed, no lit eyes, and she lifts a censer on an outstretched arm. |
| Votive Aisle | **votive-aisle-b** | The shallowest floor and the most side-on candle tiers; clear piers; wax running over the floor's edge. |
| Candle Tiers | **candle-tiers-b** | The only one where the stairs themselves carry the route down. Its bracketed jetty is the Moth's place. |
| Pyre Altar | **pyre-altar-a** | The only altar drawn square-on, with one tall flame, and floor on both sides of the channel. |
| Heart-Forge | **heart-forge-a**, with c's round window | The heart reads as a censer: pierced, hooped, no spikes. No blood on the floor. |

**No rerun is needed.** Every fault below can be fixed in code.

## The main questions

**Do the Penitent's walk, tell and blow differ at a glance? Yes, in c and d.** In c the ball is behind and low, then above the head, then in front on the floor. In a and b the walk and the blow are nearly the same shape.

**Do the Moth's tell and attack differ at a glance? No, not on any sheet.**
- a: the same body and wings; only the added chain and arc differ.
- b: the tell throws one wing forward, but the censer hangs straight down in all three. The attack is the hover with sparks.
- c: the tell is the hover again. The attack is the hover mirrored, with an arc.
- d: the tell has a second censer behind the body. The attack is the hover mirrored, with loose sparks.

The fix is a pose: censer **behind and high** for the tell, **ahead on a taut chain** for the attack. See the lock notes.

**Does Ignis's silhouette support listening and sweeping beams? The beams, yes. The listening, not yet.**
- The tall, still column, the candles and two weights on chains are unlike any earlier Keeper. The raised arm (c, x 985–1090, y 360–545) is a clear tell at game size.
- No sheet shows her listening. The prompt's tilted head is missing from all four.
- In c's side view the censer overlaps the robe (x 205–272, y 515–585) and disappears from the silhouette.

## Flags

- **Lit eyes.** All four Moths have them: a, two pale squares (x 130–176, y 393–407); b, one (x 291–307, y 402–418); c (x 155–171, y 372–387); d (x 119–135, y 282–298). Penitent-a has lilac eyes (tell x 722–760, y 343–360; blow x 1135–1152, y 437–453). Draw none.
- **Ignis-d** has an amber dot under the blindfold in the side view (x 228–238, y 219–226). It reads as a lit eye.
- **Hero marks.** Moth-d's tell has the hero's purple crescent slash (x 735–842, y 243–352) and purple antennae. Moth-a and d also wear the hero's dark face opening. No new figure has the halo.
- **The hero's colour.** Ignis-a's blindfold is lilac (front x 618–685, y 205–240). Keep lilac off her.
- **Text.** Ignis-a has a size label beside the stand-in (x 97–135, y 680–697). No other text found.
- **Blood.** Heart-forge-b has a pool (x 575–785, y 630–650) and wall smears (x 130–185, y 370–520; x 1155–1200, y 480–600). Heart-forge-c has a red stain on the floor (x 490–760, y 645–670). Leave all of it out.
- **Figure-like stones.** Candle-tiers-c has one like a robed statue (x 1115–1165, y 628–715) and a boulder like a head (x 115–178, y 605–655).
- **Scale only.** Several hero stand-ins lack the halo or have two eyes. Do not copy them.

## Wax Penitent: wax-penitent-c

At 24 px tall the three states read without colour:
- **Walk** (x 30–425, y 283–597): a low wedge with the ball dragging behind.
- **Tell** (x 480–775, y 198–597): the only tall shape, ball at the top.
- **Blow** (x 810–1120, y 296–597): low again, ball on the floor in front, back open.

Keep:
- **The blank wax face** deep in the hood (x 342–415, y 408–488). No eyes, no mouth.
- **The rounded, stooped back** and the two-layer shroud (x 180–420, y 350–590).
- **The wax crust over hood and shoulders** (x 225–415, y 360–470), in runs that start from the candles.
- **Three unequal candles on the back** (x 255–355, y 283–395).
- **The wax forearm** (x 140–208, y 460–545) and the drips it leaves on the floor (x 35–170, y 583–597). The trail is a good sign of it before the player sees it.

Do not copy:
- **The perfect ball** (walk x 88–162, y 503–582; tell x 697–775, y 198–272). It looks like a snowball or a boxing glove. Draw an uneven lump with drips, flat on the side it drags.
- **Face and ball as two equal white circles.** In the blow they sit side by side (x 990–1060 and x 1042–1118). Make the face smaller, two steps darker and in the hood's shadow, so the ball is the one bright threat.
- **The short blow.** The ball lands only about 5 game px past the hood. Reach at least a body length ahead, arm straight and flat.
- **The tell's forward arm** (x 678–775, y 198–330). It already leans over the target. Lift it above and **behind** the head, with the body upright.
- **The direction.** It faces right. Mirror it in code.
- **Three lit flames.** Light two at most; small wicks, not torches.
- **The size beside its stand-in**, about 1.6× and broad. At 24 px to the hood it is about right; the candles add about 7.

Borrow:
- **wax-penitent-d's arm** (walk x 350–520, y 385–562): one long, thick limb that swells into the club. It reads as a deformed arm and gives the reach the blow needs. Not its tell, where the arm and shroud fuse into a pillar (x 695–780, y 155–330).
- **wax-penitent-a's upright tell** (x 555–808, y 187–545): the body truly rears, with a long straight back.
- **wax-penitent-b's trailing hem** (x 100–240, y 560–642), dragged and torn.

**Against the earlier ground enemies.** The beats are close to all three: something heavy goes up, then comes down.
- **Slag Warden:** also stooped and hooded, but thin, with a pole, a lit visor and slag. The Penitent has no tool and no lit face, and is mostly white wax.
- **Clockwork Custodian:** also has a low walk with a weight behind and a heavy body. Its bell is on a chain and it has legs; the Penitent has no visible legs.
- **Brass Bailiff:** the nearest risk. It raises a round ball on one arm in the same place. Draw the Penitent's as an arm, never a ball on a handle, and keep the candles and the bent back in every pose.
- **The answer should differ too.** Its open candled back after a slow blow is the punish. Snuffed candles would show the hit; that is a 4.9c choice.

**In the room.** A white and crimson figure stands before white candle banks and crimson cloth. Keep its stretch of wall dark and cold, with no lit bank directly behind it.

Rejected: a (lit eyes; a spare second lump in both walk and blow, x 128–163 and x 313–392, y 473–545; walk and blow alike); b (four figures, an empty black hood, and a blow that never goes in front); d (a skull with black eye holes, x 170–240, y 403–478; a strong second on poses).

## Censer Moth: censer-moth-b

Keep:
- **The level body** (hover x 135–340, y 360–527): round head, furred thorax, abdomen trailing, small tucked legs. Nothing is standing.
- **The ragged crimson wings with scorched pale edges** (x 83–255, y 197–458).
- **The pierced iron ball** on a short chain (x 303–372, y 455–615), with a low amber slot.
- **Feathered antennae** in dull bone (x 268–322, y 305–378).

Take from the others:
- **Tell, from d:** the censer swung up behind the abdomen on a curved chain (x 620–780, y 290–388). One censer only, and no crescent.
- **Attack, from a:** the taut level chain and one short arc (x 1090–1310, y 400–508). The censer goes at the **end** of the chain; a draws it still hanging by the body (x 1090–1140, y 420–503).
- **Size, from c:** the sheet nearest the hero's size.

Build the three states as three outlines:
1. **Hover:** wings half spread, censer straight down, coal dim.
2. **Tell:** wings straight up and together, body tipped back, censer behind and above the abdomen.
3. **Attack:** wings swept flat behind, body level, censer far in front on a straight chain.

Do not copy:
- **The direction.** b faces right throughout, and c and d turn round for the attack. All three states face the same way.
- **The size.** Against its stand-in, b is about 57 game px from wingtip to censer. Aim for a body 14–16 px long, wings about 20 px tall and a ball of 6–7 px.
- **Insect veins and even scallops** (x 95–250, y 235–405). Draw torn cloth: a few straight folds, uneven tatters, one burnt hole.
- **The loose spray of sparks** (x 1185–1305, y 505–650). It looks like quarry embers. One short arc is enough.
- **A coal as the only cue.** The room is full of amber candles, so a brighter coal will not be noticed. The pose and a sound must carry the tell.

**Against the earlier moths.** The Bell Moth's side view has the same raised wings, round head and hanging weight. The level soot body, the cloth wings and the **swinging** weight make the difference. Never tuck the censer up against an upright body, or it becomes a red Bell Moth. The Mirror Moth is thin, pale and glassy, and is no risk.

**In the room.** Crimson wings vanish against crimson hangings. Keep the Moth's airspace clear of cloth, over haze or plain indigo stone.

Rejected: a (stands on legs; the hero's face; face-on hover); c (the tell equals the hover); d (two censers and the hero's slash).

## Ignis: ignis-turn-c

Keep:
- **The side profile** (x 103–272, y 110–660): a straight narrow column with a high collar, mantle and wide sleeve. This is the base for every pose.
- **The candles stacked from tall at the back to short at the front** (x 125–215, y 125–240). They show her facing at once.
- **The bound linen** across the eyes and round the head, with its long tails (side x 118–232, y 235–340; back x 775–848, y 220–348).
- **The white wax crust** on the hem and sleeves (hem x 103–240, y 605–660; sleeves front x 440–482, y 430–510).
- **The heart-censers** (front x 418–482, y 535–603; x 602–667, y 535–603), and the chain held from a closed hand.
- **The soot mantle** with its scorched lower edge (back x 735–888, y 300–615).
- **The outstretched arm and wide sleeve** in the action pose (x 985–1090, y 360–475).

Do not copy:
- **The skull face.** It is bone-white with broken teeth and red specks (x 183–228, y 268–305). She is an old woman, gaunt and grieving, not undead. No blood.
- **White on white.** Candles, linen, face and hair tails merge into one pale mass at game size. Put the face two steps darker, in shadow. Give the linen the two dark scorch marks the prompt asked for, which no sheet shows clearly.
- **The even fan of candles** in the front, back and action views (front x 473–620, y 125–262). It looks like a royal crown, and close to a spiked halo. Melt them into one lopsided mass over one side.
- **The beam as a brown block** falling to the floor (x 963–1035, y 400–660). It also runs up behind the chain.
- **The action pose's front-facing body** (x 1060–1230). Draw it in profile.
- **The short chain** in the side view, with the censer on the robe.

Borrow:
- **ignis-turn-a's beam:** thin, straight and level (x 980–1305, y 472–487), about 3 game px. It must leave the censer's openings; a's starts at the hand.
- **ignis-turn-d's long chains and plain heart shape** (front x 405–470, y 385–632). They clear the robe and swing well.
- **ignis-turn-d's wax-edged mantle** (back x 1055–1210, y 338–572), as a broken edge and not a lace trim.

### Making her read as a listener

- Her rest pose holds the head tilted, so the candles lean 3–4 px off the column. When she hears a blow, head and candles turn first and the body follows. That order is the cue.
- Hang the censers clear of the robe on both sides, with at least 4 px of background between. The one nearer the sound lifts before the beam.
- A beam needs a thin dim line first, then the full width. Make it pale gold with a near-white core, not orange.
- Flames leaning toward the sound can repeat the cue. They cannot be the only one.
- These are suggestions from the silhouette. The moves themselves belong to 4.9d and the owner.

### Against the other Keepers

- **Malakor** also has black, deep red and amber. He is broad, armoured and low; she is narrow, all cloth, with white on top. Keep her red a wine crimson, give her no visor-like band of light, and keep her coals small.
- **Aurelia** is also tall and robed. Ignis has no wings, staff, gold or ring of light.
- **Obediah** also has a tall shape above the head. He stoops; she stands straight.
- **Maelis** is blindfolded too, and was her novice. That likeness is wanted.
- **The Penitent** also wears crimson, white wax and candles. The shared material fits the wing; her height and narrowness separate them.

**Size.** In c she is about 75 game px to the top of the head and 90 with the candles, against a 16 px Vessel. About 70–72 px to the head and 86–88 with candles meets the owner's rule and leaves room for detail. The final height is a 4.9d call.

Rejected: a (lilac blindfold; the side view is 3/4; no back view); b (three front views and no turnaround; a squat hooded figure with a large round face); d (the lit dot; a full bust and waist in the side view, x 225–258, y 300–410, against the brief; a second pair of hands below the sleeves, front x 460–485 and x 588–612, y 495–545).

**For the tell poses in 4.9d,** feed `ignis-turn-c.png` and ask for: "strict side profile facing left in every pose, head tilted, candles melted together over one side only, old woman's face in shadow, no skull, no blood, linen blindfold with two scorch marks, no lit eyes, two heart-censers on long chains hanging clear of the robe, beam thin, straight and pale gold from the censer's openings".

## Rooms: shared faults

The build must not copy these:
- **Slate, not indigo.** Frame averages run from about (63, 65, 74) to (81, 83, 95), with red and green nearly equal and only a weak blue. Push the blue and put red at or above green. The Pyre Altar's wall is worse: warm brown-grey. Tint the haze dusk-violet, not white.
- **Mirror symmetry** in every Votive Aisle and Heart-Forge, with the arch, cathedral and fall stacked on the centre line.
- **Perspective floors** with receding flagstones. The game's floor is a flat strip.
- **Side walls turned toward the viewer** in all three Heart-Forges.
- **Fog streaks across the play space:** votive-aisle-b y 260–400, candle-tiers-b y 90–130 and y 400–440, heart-forge-a y 310–350 and y 490–530. Use soft bands between depth layers.
- **Every candle lit.** The Votive Aisle's prompt asked for only some. Light about a third, in clusters, and leave the rest as cold white wax.
- **Pale specks** like snow or dust, and **green leaves**. Use bone and lilac-grey foliage.

**Does it read as Malakor's quarry? No.** There is no lava, grate or copper haze, and hot orange covers about 0.5% of a frame or less, against 6.6% in `wrath-cinder-anvil`. Candles and white wax do the work. Two things drift toward it: the Heart-Forge's orange holes, loose sparks and open fires, and the Moth's sparks. Keep flames small, pale amber and on a wick.

**The vast distance rule is met** in all twelve: hazed ruins, roots and falling water.

## Room lock notes

### Votive Aisle: votive-aisle-b

Keep:
- **The low candle tiers** (left x 85–510, y 490–670; right x 830–1250, y 490–670), nearly flat to the viewer.
- **Wax running over the floor's edge** (x 213–318, y 668–768; x 928–1098, y 668–768). It is the wing's signature.
- **The slim clustered piers** (x 455–545, y 240–645; x 805–890, y 240–645).
- **The torn hangings of unequal length** (x 133–188, y 85–440; x 302–350, y 105–435; x 376–432, y 95–485).
- **The distance:** cathedral, root-hung cliffs and fall (x 535–815, y 70–645).

Do not copy:
- **The centred great arch and matching banks.** Move the arch to one side, make the second opening smaller, and let one bank be long and lit and the other short, broken and mostly cold.
- **The kneeler as drawn** (x 343–436, y 594–672). It looks like a padded couch; in votive-aisle-a it is a chaise longue. Draw a small plain prayer desk tipped on its side.
- **Banners hung on the cathedral itself** (x 640–715, y 240–365). Crimson stays in the near layers.

Borrow:
- **votive-aisle-c's dense bank** (x 125–375, y 475–600) for the one fully lit cluster.
- **votive-aisle-a's wider opening** (x 515–835, y 55–640) for more distance.

Play: the Penitent needs a long flat run halfway along, with the dark, cold bank behind it. The tiers look climbable, so keep them behind the play line and darker at their edges.

Rejected: a (the lounger, heavy streaks); c (the deepest perspective floor, y 595–670, and the darkest vault).

### Candle Tiers: candle-tiers-b, stacked

It is not a tall shaft. Treat it as one storey and stack two or three.

Keep:
- **The stairs as the route:** left x 250–345, y 335–400, then x 265–450, y 395–505, then x 290–455, y 540–655; right x 1000–1105, y 325–395 and x 885–1050, y 400–505. They turn back and forth at different heights.
- **The bracketed jetty** (x 425–602, y 285–390). It juts over pale haze: the right place for the Censer Moth.
- **The arcades behind the galleries** (x 215–375, y 220–320; x 955–1110, y 220–320). One can become the Votive Niche's opening.
- **Frozen wax falls** from the lips (x 205–325, y 168–250) and **the pool** at the foot (x 500–850, y 685–768).
- **The long single cloths** down the shaft (x 470–506, y 0–520; x 808–838, y 0–435), kept out of the Moth's airspace.

Do not copy:
- **Candles standing on the steps and landings.** They fill the walking line. Put them on a shelf behind it or on the outer lip.
- **Treads seen from above.** Build side-on slopes.
- **The water jet** arcing off a ledge (x 665–757, y 503–730). It looks like a fountain.
- **The cloth on the jetty's end** (x 573–602, y 285–610). It would hide the Moth's wings.
- **Weak support:** the right ledge (x 755–965, y 500–530) leans mostly on roots. Put an arch or corbels under it.

Borrow:
- **candle-tiers-a's stone arches under each ledge** (left x 95–260, y 430–640; right x 1105–1255, y 420–590), everywhere a ledge stands out.
- **candle-tiers-a's thin wall fall** (x 1085–1108, y 415–700), run down the full stack so the player always knows which way is down.

Rejected: a (a strong second, but its flights turn into the wall in 3/4, x 1025–1125, y 325–415, with railings); c (three level galleries a side, nearly mirrored; one stair with loose treads, x 860–978, y 630–715).

### Pyre Altar: pyre-altar-a

Keep:
- **The altar** square-on, off to the left (x 205–405, y 490–600), under its wax mountain (x 105–545, y 400–620).
- **The one tall candle and flame** (x 288–318, y 308–470). It is the landmark.
- **The confessional stalls** with pierced grilles (x 335–750, y 365–580).
- **The collapsed wall** and its view (x 825–1230, y 95–580): cathedral, broken bridge, fall.
- **Floor on both sides of the water** (x 100–975 and x 1070–1344, y 580–680), and the pale flowers (x 755–880, y 545–585).

Do not copy:
- **The channel in perspective**, widening toward the viewer (x 920–1180, y 580–768). Make it a narrow side-on trough the Vessel can stand in or step across.
- **The broken stall** (x 435–545, y 430–580). It looks like a loose picture frame.
- **The brown-grey wall** (x 150–800, y 200–450).
- **Soot as dark splashes** (x 470–565, y 230–330; x 705–745, y 245–315). They look like spatter. Soot climbs: soft streaks rising above each flame.
- **Even theatre swags** (x 240–830, y 65–255). Let one end hang torn and lower.
- **Pink flower centres** (x 385–465, y 575–620). Bone-white only.

Borrow:
- **pyre-altar-b's row of stalls** (x 403–782, y 352–572), one continuous carved piece, with its smashed door (x 648–710, y 400–570). The empty stall is the best hint of who Ignis was.

Open for 4.9b and 4.9e: no study shows the trial's door, or where the Relic goes. Keep a clear spot on the altar's top, free of candles, and give the arena door its own place on the right.

Rejected: b and c (the altar turned to show its corner, b x 185–443 and c x 197–447; the floor ends in open water). C's flame is also a small bonfire (x 305–340, y 335–420).

### Heart-Forge: heart-forge-a, with heart-forge-c's window

Keep:
- **The heart-censer** (x 597–745, y 270–492): cut vessels on top, an iron hoop, small round holes, a low coal. About 70×106 game px.
- **The empty floor** (x 130–1215), most of a screen wide.
- **Small cold censers** on chains at different heights (x 327–360, y 148–217; x 413–442, y 290–342; x 880–905, y 420–470).
- **Corbelled ledges** high up (x 247–320, y 240–297; x 200–280, y 297–360).
- **White wax down the walls** (x 222–262, y 380–500; x 1185–1272, y 495–620).

Take from c:
- **The built round window** (ring x 480–860, y 20–345), broken, with roots through it. A's opening is a cave mouth.

Do not copy:
- **The centred heart.** Hang it well to one side on two or three chains. Break the window's ring on the other side.
- **Its height.** Its point hangs about 60 game px above the floor, so it would sit directly behind Ignis's head and candles. Raise the point to at least 110 game px above the floor (above about y 390 here), and keep its coal dimmer than her censers.
- **The pale haze down to the floor.** Her white candles would vanish against it. C's window ends about 140 game px above the floor, over her head. Build solid, dark indigo wall behind the fight below it, and let the distance and fall show only through the window and one side breach.
- **Orange holes and loose sparks** (x 625–720, y 385–470; x 725–760, y 450–470). Dull amber, no sparks.
- **Open fires on the ledges** (x 265–280, y 215–242; x 212–228, y 270–298; x 1085–1105, y 275–305). Use candles.
- **Four matching ledges** on walls in perspective. Build one a side, at two heights, or none if the design has no use for them.
- **Wax as scattered claw marks** (x 92–150, y 130–280). Each run starts from a lip or a candle.

Against earlier arenas: the Dormitory's clock and the Shattered Hall's mirror are also great round shapes centred on the back wall. The window off to one side and the heart on the other keep this one its own. Draw no ring of spikes.

Rejected: b (blood; a spiked heart like a weapon; a cave for a window); c as the base (spikes, a red stain, and a floor-level fire in each corner, x 145–175, y 615–683 and x 1190–1225, y 615–678).

## Round 2

None advised. The Censer Moth is the nearest to needing one: no sheet shows a usable tell and attack. But its body, wings, censer, swung-back chain and taut chain all exist across the four, and the three outlines above are enough to build from.
