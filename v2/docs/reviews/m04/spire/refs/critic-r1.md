# Milestone 4.5a reference studies: critic review, round 1

Reviewer: independent critic, 2026-12-09. I viewed all 28 images at full size and checked each against the WORLD rows for the Gilded Spire ("Pale distance, cold height, gilded iron and stained-glass shafts"; Choir Sentinel; Bell Moth), BOSSES (Aurelia: an aerial fight in a vertical belfry reached by wall jumps), STORY (Aurelia, Choir-Seraph, a lesser angel and Vespera's sister-in-arms), the locked lock notes in `refs/locked/README.md`, the Wrath precedent in `docs/reviews/m03/refs/critic-r1.md` and the hero authority `refs/owner-concepts/vessel-simplified.png`. Coordinates are pixels in the 1344×768 candidate images.

`round-1/record.json` holds provenance and hashes but not the prompts. The subject briefs were taken from the 4.5a table in `docs/design/M4-BUILD.md`. Add the prompts to the record before anything is locked.

## Picks

| Subject | Lock | Why it wins |
| --- | --- | --- |
| Choir Sentinel | **sentinel-d** | The only sheet with three clearly different beats: guard, overhead wind-up, then a low lunging sweep along the floor. No halo on the Sentinel, and the hero stand-in is correct (one lavender eye, thorned halo). |
| Bell Moth | **bell-moth-d** | Its middle frame is the only real tell: the bell tips mouth-forward and lights up. Front and side views agree. It has no text and a correct hero stand-in. |
| Aurelia turnaround | **aurelia-turn-c** | The most consistent of the four across all three views: the bell-headed staff, the gold cuirass, the cream robe with gold hem and the shoulder-rooted wings are the same in each. It has no hero eye dot (turn-a) and no extra wings on the skirt (turn-a, turn-d). |
| Aurelia tells | **aurelia-tells-b**, pose guide only, with tells-a frame 1 for the wing beat | The only sheet whose four poses read as four distinct silhouettes at thumbnail size: column, diagonal dive, arms-up V, low kneel. It drifts from the turnaround, so it guides poses only (see below). A round 2 is recommended. |
| Pilgrim Landing | **pilgrim-landing-b** | Three arches frame the gilded far spire and the cloud sea. The banners hang from the vault, and the gold iron balustrade is the clearest. Landing-a has banners floating in the open arch; landing-c puts the spire's base on the balustrade, which breaks the scale. |
| Bell Shaft | **bell-shaft-c** | All the bells hang from one gilded frame on wall brackets. Zigzag bracket ledges run up both walls (the wall-jump read), and a single tall stained-glass lancet forms the light shaft. The arched niche at the right can be the Bell Moth's side bay. |
| Choir Landing | **choir-landing-c** | The only one that shows a real *landing*: a raised slab with an open tracery undercroft below its lip, which suits the base-jump loop to the Choir Archive. The gilded Archive door and the corbelled book press are clear. It has no signature (b does) and no floor cable (a does). |
| Gilded Spire trial | **spire-trial-a** | The bell hangs by straps from a yoke under a cross-beam set into the vault. Both walls carry shattered stained-glass windows and corbel ledges. It has no signature (b does), and its bell frame does not float (c's posts end in mid-air). |

## Flags

### Text, labels and signatures

- **bell-moth-c:** the caption "The Tell" (x 620–790, y 535–575). Not picked.
- **choir-landing-b:** a signature at the lower left (x 20–130, y 725–750). Not picked.
- **spire-trial-b:** a signature at the lower right (x 1255–1335, y 730–760). Not picked.
- No other image carries text. The tells sheets' sound rings are effects art, not labels (see Aurelia below).

### Halos and hero features

- **sentinel-a and sentinel-b:** the Sentinel wears the hero's lavender thorned halo (a: x 135–265, y 200–290; b: x 120–250, y 220–300). Sentinel-b also wears two white eyes in a black void (x 185–235, y 345–365) and swings the hero's lavender crescent slash (x 505–655, y 210–350). Sentinel-c swings the same crescent (x 590–790, y 160–320). The crescent is the Vessel's attack and must not be given to an enemy.
- **Wrong hero stand-ins:** sentinel-a (two eyes, no halo), sentinel-b (a white ghost), and every Aurelia turnaround (two eyes in turn-a to turn-d). The hero has one lavender eye. Sentinel-c, sentinel-d and all four Bell Moth sheets have it right.
- **aurelia-turn-a:** a single pale eye dot in a black hood void (x 200, y 285; x 662, y 285). That is the hero's face scaled up. It is disqualified.
- **Aurelia's halo, all eight sheets:** she wears the hero's lavender thorned halo. That will read as a big Vessel. See the Aurelia notes for the fix.
- **aurelia-tells-d and aurelia-turn-d:** two eye dots in a black void (lavender in tells-d at x 175–200, y 265; white in turn-d at x 650–685, y 235). These are too close to the hero's face.

### Statues, figures and props (all rooms)

The lock notes forbid statues and people:
- **Choir Landing, all three:** a robed saint in the left shrine (c: x 185–230, y 355–500).
- **Bell Shaft a and c:** a statue in the right niche (c: x 985–1030, y 490–580).
- **Spire trial, all three:** small figures on the ledges (a: x 345–365, y 445–490 and x 985–1010, y 425–490; b and c have more).
- **pilgrim-landing-b:** a red figure in the right window (x 1190–1220, y 330–390).
- **Microphones:** choir-landing-a has two gooseneck mic stands and a floor cable (x 415–500, y 425–635). Landing-b (x 360–395, y 425–460) and landing-c (x 393–412, y 460–480) have a gooseneck on the lectern. None of these belongs in the game.

## Lock notes

### Choir Sentinel: sentinel-d

Keep:
- The bell-shaped gold helm. It ties the Sentinel to the wing.
- Gold plate and pauldrons over a long cream robe, and a long halberd.
- The three beats: guard (x 60–290, y 100–665), overhead wind-up (x 455–725, y 100–665), and a low lunge with the haft level and the blade at hip height (x 755–1320, y 320–665). The lunge drops the helm to about 70% of standing height and plants a wide stance, so the sweep reads as low.
- Scale: about 2.8× the Vessel (helm to foot 455 px against 160 px), or about 45 px in game plus the halberd.

Do not copy:
- **The wind-up arms** (x 540–720, y 230–410) are a tangle with no clear grip. Show both fists on the haft, the blade drawn back over the far shoulder.
- **The sparkle crosses** (x 455–505, y 160–210; x 680–715, y 205–240; x 1215–1260, y 445–490).
- **The visor.** It is a plain white horizontal slit, too close to Malakor's amber slit. Take the T-shaped visor from sentinel-c (x 200–265, y 285–345), dark with a pale cold-gold edge and no eye pixels.
- The grey feather ruff from sentinel-c (x 140–320, y 330–390) is optional. Use it only if it reads at game scale.
- No halo and no lavender anywhere on the Sentinel.

### Bell Moth: bell-moth-d

Keep:
- A gold bell for a body, with a clapper hanging below and two pale veined cream wings.
- The front view (x 40–520, y 190–480) and the side view (x 985–1210, y 105–510).
- The tell (x 615–820, y 105–500): the bell tips mouth-forward and brightens before the dive.

Do not copy:
- **The soft radial bloom** behind the tell frame (x 600–830, y 280–500). In code the tell is a 1 px rim brightening plus the clapper swinging back. Use no soft glow.
- **The single white eye dot** in the tell and side frames (x 765, y 355; x 1035, y 340). A single pale dot is the hero's face. Use two small cold-gold eyes on the head, or none.
- **The antlered antennae** (x 775–820, y 280–330) are too large at game scale. Use two short feelers.
- **The four eyes of bell-moth-a** (two on the head, two on the bell, x 245–300, y 285–375).
- **The dive itself** is not drawn. Build it from bell-moth-b. Take b's long clapper, used as a stinger (x 270–290, y 370–495), and b's frame 3 tilt (x 1005–1175, y 115–485), and dive mouth-first on a diagonal with the wings swept back.
- **Scale.** The sheet's wingspan is about 2.7 Vessel heights. In game the span is about 28–32 px and the bell body about 12 px.

### Aurelia turnaround: aurelia-turn-c

Keep:
- The tall bell-headed staff, with the bell in a gothic arch finial (x 90–140, y 195–265). It is the same in all three views.
- The gold cuirass and pauldrons over a long cream robe with a gold embroidered hem (x 160–330, y 540–615).
- Large gold feathered wings rooted at the shoulder blades. The back view shows the harness (x 1040–1110, y 340–380).
- The white hood.
- Scale: the body is about 5.2× the Vessel (440 px against 85 px), about 6.7× with the wings. That passes the 2–3× rule. In game aim for a body of about 80 px, near Malakor's 96.

Do not copy:
- **The lavender thorned halo.** It is the hero's halo, and on a large hooded figure it makes her read as a big Vessel. Give her an intact thin cold-gold ring with no thorns. She is the angel who kept hers; Vespera broke hers. If the owner wants a cracked or dimming halo as a phase-two beat, it stays gold.
- **The face.** Lavender vertical bars over a black void (x 610–660, y 225–285) echo the Slag Warden's cage bars and the hero's lavender. Draw a closed gold visor-mask under the hood with one narrow vertical slit lit pale gold. That makes it distinct from the hero's dot, Malakor's horizontal amber slit and the Warden's bars.
- **The side view is 3/4.** The left figure's chest and robe face the viewer (x 150–330, y 290–620). For an aerial fight the side profile is what the player sees most. Author it in code: one wing forward, one behind, the staff held level.
- **The back-view sigil.** Do not take the eye sigil from turn-d (x 1040–1110, y 320–400), and do not take turn-b's ribbon wraps in the back view (x 950–1140, y 420–600); neither appears in the front views.
- No hero stand-in colour: every stand-in on these sheets has two eyes.

### Aurelia tells: aurelia-tells-b, pose guide only

Do the tells read as distinct silhouettes for an aerial fight? **Yes in tells-b, only partly elsewhere.**
- **tells-b:** a tall hovering column, a hard diagonal dive, an arms-up V inside rings, and a wide low triangle for the kneel. These survive at thumbnail size, which is the 640×360 test.
- **tells-c:** frames 1 and 3 are both upright columns with wings down (x 50–330 and x 700–950). Only the effect rings separate them.
- **tells-d:** frames 1 and 4 are both upright standing figures (x 40–330 and x 1035–1310). Its stagger does not go to ground.
- **tells-a:** has the best wing beat but no dive. Its "dive" (x 300–680, y 320–720) sits on the floor line and reads as a second ground pose beside the kneel.

The beats, from the brief (wing beat, dive, hymn cast, grounded stagger):
- **Wing beat:** use tells-a frame 1 (x 30–610, y 50–380), wings fully spread flat. tells-b frame 1 has its wings folded down (x 40–350, y 85–620), which is a hover, not a beat. At a 640×360 read the flat spread also separates the beat from the hymn column.
- **Dive:** tells-b frame 2 (x 390–700, y 90–615). Keep the body on a hard diagonal, one wing swept back and the staff leading down. tells-c frame 2 (x 370–700, y 35–675) is a valid alternate with a cleaner wing sweep.
- **Hymn cast:** tells-b frame 3 (x 700–960, y 40–640). Keep both arms up and the staff raised overhead. The concentric rings are the sound wave; they are fine as a code-drawn hymn effect (thin, pale gold), but drop the scattered sparkle dots around them (x 680–990, y 40–300).
- **Grounded stagger:** tells-b frame 4 (x 950–1320, y 330–645). Keep the kneel, the wings drooped to the floor on both sides and the staff dropped beside her.

Design drift from turn-c. The build takes the body from the turnaround, never from the tells:
- **The staff head** changes to a lamp or chalice (x 240–285, y 180–235; x 730–775, y 90–140) and to a cup bell at the dive's tip (x 630–690, y 560–615). It is the arched bell finial in every pose.
- **The palette** shifts to a grey-lavender robe with violet shadows and a dark violet underlayer (x 145–240, y 500–600). It is cream and warm gold, as in turn-c.
- **The cuirass** shrinks to a small bodice, and the gold hem is gone.
- **The face** changes in every frame: a void with faint dots in frame 1 (x 185–200, y 225), a white block with lavender drips in frame 2 (x 540–620, y 315–390), and bars in frame 4 (x 1105–1145, y 455–500). Use the gold vertical-slit visor from the turnaround notes in every pose.
- **The dark tendrils** at the hover's feet (x 95–110 and x 290–310, y 450–480) read as demonic. She refused the demon's liturgy, so nothing about her is corrupted.
- **The halo** is the hero's lavender halo, as in the turnaround. Use the gold ring.

## Rooms: shared faults

All twelve room images share these faults. The build must not copy them:
- **Perspective.** Floors, stairs, pews and shaft walls recede into depth. The game is side-on: floors are flat strips, stairs are walked as slopes, and the bell shaft's walls are the screen's left and right climbing faces.
- **Palette.** The stone is neutral grey. For this wing, the pale white haze is on-brief ("pale distance, cold height"), so keep it pale but tint it cold lilac-white over indigo stone, with gold only on the iron (balustrades, bell frames, doors).
- **Snow flecks and floating debris.** None of the dotted noise and none of the drifting shards.
- **No water, foliage or ruin to speak of.** The house rule asks for all three in every backdrop. Follow the Descent depth recipe in `refs/locked/README.md`:
  - meltwater falls only from visible gargoyle spouts or broken gutters, dropping into the cloud sea;
  - frosted lilac-grey moss and white crystal sprigs on ledges and tracery, never green;
  - broken tracery and crumbling far spires in the ghost-spire and tower layers.

## Room lock notes

### Pilgrim Landing: pilgrim-landing-b

Keep:
- The three-arch loggia (x 340–1000, y 0–540) framing the gilded far spire (x 570–790, y 55–470) above a cloud sea, with ghost spires either side (x 375–420, y 270–420; x 915–960, y 265–410).
- The gilded iron balustrade with finials along the drop (x 205–1255, y 450–610).
- The stained-glass side windows (x 110–185, y 130–465; x 1140–1225, y 140–445), each throwing one light shaft.
- Blue-and-gold banners hung from the vault (x 245–325 and x 1050–1125, y 0–360). In code, give each a visible rod on a bracket.

Do not copy:
- **The stair** is a perspective flight (x 100–360, y 450–640). Draw it as a side-on slope with a handrail.
- **The finial posts standing loose on rubble** at the right (x 1200–1260, y 480–620). Every finial sits on the balustrade.
- The red figure in the right window, and the flecks.
- pilgrim-landing-a's banners hanging in the open arch from nothing (x 500–540, y 120–375; x 810–865, y 70–335) are the fault to avoid.

### Bell Shaft: bell-shaft-c

Keep:
- The gilded bell frame on carved brackets (x 510–830, y 20–215), carrying all five bells, with the ropes falling from the bells into the shaft.
- The bracket ledges that zigzag up both walls (left x 495–590, y 245–610; right x 745–840, y 255–580). This is the wall-jump ladder of the climb.
- The tall central stained-glass lancet (x 650–690, y 180–660) as the wing's "stained-glass shaft" of light.
- The arched niche at the right (x 940–1100, y 390–600). Emptied, it is the Bell Moth's side bay, clear of the main climb.
- The dark real-stone frame.

Do not copy:
- **The shaft is seen head-on in perspective** (the walls converge, x 400–560 and x 790–930). In the game the two climbing walls are the screen edges, and the bells hang in the open middle.
- **The statue in the niche** and the trinkets on the brackets (x 565–585, y 465–490; x 770–790, y 405–420).
- **The snow flecks.**
- Rope ends may hang free, but no rope may end in a loop at a ledge, or it reads as a grab point.

### Choir Landing: choir-landing-c

Keep:
- The broad raised landing slab with an open tracery undercroft beneath its lip (x 150–1210, y 620–760). The Sentinel holds this slab, and the base-jump loop to the Archive drops off the lip.
- The gilded Choir Archive door on the right (x 1085–1160, y 355–605).
- Organ-pipe galleries carried on corbels (x 340–540, y 0–400; x 815–990, y 60–380).
- The rose window (x 590–755, y 30–355).
- The book press on a corbelled ledge (x 980–1230, y 120–300), a hint of the Archive.
- The candle stand at the lectern (x 450–490, y 405–630), as the room's one warm light.

Do not copy:
- **The receding pews** (x 320–600 and x 765–1035, y 480–590). Side-on, show one low row in profile, or none.
- **The saint statue in the shrine** (x 185–230, y 355–500). Use an empty niche with a candle.
- **The gooseneck mic** on the lectern (x 393–412, y 460–480).
- **The fog bands** cutting across the pipes (y 280–330).

### Gilded Spire trial: spire-trial-a

Keep:
- The bell hung by straps from a yoke slung under a cross-beam that sits in the vault ribs (x 385–920, y 150–220; bell x 610–740, y 230–370). It is the belfry's anchor and the arena's high point.
- Shattered stained-glass windows on both walls with broken leading (x 120–215, y 125–500; x 1135–1225, y 130–500). This gives ruin and stained glass in one element.
- Corbel ledges on both walls (x 320–430, y 485–525; x 920–1030, y 485–515) as wall-jump perches.
- Gilded vault ribs.
- Open lancets onto the cloud sea and the ghost spires (x 820–900, y 530–620), giving the cold height.

Do not copy:
- **The room is wide, not tall.** BOSSES asks for a vertical belfry reached by wall jumps. Treat this image as one storey: stack two or three storeys of ledges and broken windows up a tall shaft, with the bell at the top.
- **The figurines on the ledges** (x 345–365, y 445–490; x 985–1010, y 425–490).
- **The floating shards and the dangling pane** (x 450–495, y 360–410; x 860–890, y 450–480). A broken pane stays inside its leading, or lies on a ledge.
- **The broken bracket at x 450–545, y 535–590.** It reads as floating. Every ledge meets the wall.
- **The perspective floor.**
- spire-trial-c's bell frame is the fault to avoid: its posts stop in mid-air (x 540–570 and x 775–805, y 90–280).

## Round 2

None of the eight subjects has to be regenerated: each has a usable pick, and every fault above can be fixed in code. One round 2 is **recommended**, for the Aurelia tells, because the pose guide drifts from the turnaround in face, staff, palette and halo, and it has no true wing beat. Cost: 4 Nano Banana Edit images, about $0.16. Fed `aurelia-turn-c.png` (the front view, cropped) as the image reference.

Corrected prompt:

> Pixel-art boss pose sheet, side view, facing right, four poses in a row on a flat dark background (#141218), no text, no labels, no arrows. The same character in every pose as the reference image: a tall angel in a white hood, a closed gold visor-mask with one narrow vertical slit glowing pale gold, a thin intact cold-gold ring halo with no spikes, a gold cuirass and pauldrons over a long cream robe with a gold embroidered hem, two large gold feathered wings from the shoulder blades, and a tall gold staff topped with a bell in a pointed arch. (1) Wing beat: hovering, both wings spread fully flat and level to the sides, robe hanging, staff held across the body. (2) Dive: body on a steep diagonal pointing down-right, both wings swept back tight, staff thrust ahead bell-first. (3) Hymn cast: hovering upright, both arms raised, staff held high overhead, thin pale gold sound rings spreading from the bell. (4) Grounded stagger: down on one knee on the floor line, head bowed, both wings drooped to the floor, staff fallen beside her. No lavender, no purple, no thorned halo, no eye dots, no dark tendrils, no sparkles. Include a small hooded figure with one lavender eye and a thorned lavender halo at one fifth of her standing height, for scale.

If no round 2 is run, build the tells from the poses named above (tells-a frame 1; tells-b frames 2, 3 and 4), with the body and gear redrawn from turn-c.
