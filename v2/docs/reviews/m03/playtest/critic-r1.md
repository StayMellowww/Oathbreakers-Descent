# Playtest fixes: visual critique, round 1

The judgement comes only from the captures in this folder, viewed at 1x and 2x and zoomed with nearest-neighbour scaling. All coordinates are in game pixels (640×360).

| Item | Verdict |
|---|---|
| 1. Arena portcullis | **Reads.** One small must-fix. |
| 2. Checkpoint shrine | **Reads as a shrine.** The lighting sequence does not show in the captures, so there are must-fixes. |
| 3. Slag Warden flail | **Does not read yet.** It is no longer a rake, but the weapon floats in the tell and the ball looks like a small creature's face. |

---

## 1. Arena door (Cinder-Anvil, west wall)

**Verdict: it reads.** In boss-dormant the arched doorway is open: the opening runs about x 13–29 and y 257–295, inside a dark stone arch ring. In boss-card and boss-idle the portcullis fills that opening. Its bars run about x 12–30, which matches the jambs to within 1 px on each side. Its foot meets the threshold at y≈295, and there is no gap above the floor. It no longer hangs in front of the wall face, and it is centred in the opening. The pale opening behind it makes the dark bars easy to see at 1x.

**Must-fix**
- **The arch top is lost when sealed.** The gate's spiked top rail reaches to y≈252. That covers the arch ring, which runs about y 252–257, so the arch outline disappears and the top edge looks ragged (zoom: boss-card, door crop). Either clip the gate's top to the inner curve of the arch (y≥257 at the centre, following the curve down to the springers at about y 262), or draw the arch ring one layer above the gate. Then the door reads as a gate dropped into the arch, not a grille pasted over it.

**Nice-to-have**
- The gate is close in value to the wall around it. A 1 px cool highlight on the left side of each vertical bar would help it read on dim screens.
- A short dark slot in the stone above the arch, about x 12–30 at y≈250, would show where the gate is stored when raised.
- A small dark stub sticks out of the right jamb at about x 32, y 259 (it shows in both states). Check that it is meant to be there, such as a hinge or bracket. If not, remove it.

---

## 2. Checkpoint shrine (Offering Floor)

**Verdict: the object reads, but the ritual does not.** The gothic niche arch (about x 80–118, y 231–282), the iron cross, the altar slab with a cross on its front, and the steps down to the floor all read clearly as a shrine. Every part is supported: the arch stands on the altar and the altar stands on the floor. In the zero-light capture it stays readable because the candle glow lights it. The cold state works: unlit wax stubs and a dim cross.

**Must-fix**
- **"Kindle" looks like "lit".** In wrath-shrine-kindle-1x, all of the roughly 11 candles are already burning, and they are brighter than in the lit capture. So the owner's beat, where the player's candle lights first and the rest follow one by one, never shows. Either capture earlier, or slow the stagger so a mid-kindle frame shows the centre candle (x≈100) plus one or two neighbours lit and the rest still cold stubs. This is the emotional point of the change, so it has to be visible.
- **The 2x and 1x captures do not match.** wrath-shrine-cold-2x shows the candles lit, while cold-1x shows them cold. Either the capture tool takes the 2x shot at a different tick or state, or the shrine's lit state carries over between the two shots. Fix this before the next review, or the 2x files cannot be trusted for this item.
- **The interact prompt covers the arch apex and the top of the cross.** The `^` box sits at about x 96–104, y 229–237, right over the point of the arch and the top of the cross upright. Move it above the apex (y ≤ 224), or hide it once the shrine is lit.
- **When lit, the candles merge into one comb of flame.** In the kindle frame especially, the candle bodies are as bright as the flames, so the row reads as a strip of fire rather than separate votives (about x 88–112, y 268–282). Keep the wax bodies a dull cream or ochre with one dark outline pixel on each side, and make only the top 1–2 px bright yellow. Leave a 1 px gap between neighbouring candles.

**Nice-to-have**
- Make the player's own candle different: a little taller (it already is), a different holder, or set slightly forward. That way the player recognises "mine" on later visits.
- The cross is 1 px wide and low in contrast against the niche back once it is lit. Add a 1 px warm rim on its right edge, the side facing the flames, so it stays as clear as it is in the cold state.
- A small brown box sits to the right of the altar (about x 126–138, y 306–311). Its purpose is unclear: kneeler, offering box or leftover? Make it clearly a kneeler or an offering box, or remove it.
- A faint glow on the floor in front of the altar once it is lit would mark the respawn spot.

---

## 3. The Slag Warden (Furnace Walk)

**Verdict: it does not read yet.** The good news is that nobody will see a rake now. Only the sweep frames clearly tell the new story: in sweep, the ball sits on the floor at x≈285–299, a dashed chain runs back to the Warden's hand at x≈348, and embers fly along the chain. A first-time player would understand "it flings a weight on a chain along the floor" from those frames alone. The other states fail in the ways below.

**Must-fix**
- **The ball floats in the tell, with no chain.** This shows in tell-early, tell, zero and terrace-warden. The ball hangs over and to the right of the head: about x 354–370, y 240–253 in tell-early, and x 369–383, y 245–259 in tell and zero. Nothing visibly links it to the Warden. All that shows is a tiny T or stub above the hood (about x 359–365, y 251–257), with a gap of about 4–5 px to the ball. Draw the haft in the raised hand, then a continuous chain of 1–2 px links from the haft tip to the ball on every frame of the whirl.
- **The Warden's arms do not move during the tell or the sweep.** In patrol, tell, sweep, retract and terrace, the arms stay folded at chest height (about y 268–275), so nothing seems to be whirling or throwing. In the tell, raise one arm above the hood (hand at about y 248) holding the haft. In the sweep, push the arm forward and down toward the chain, with a slight lunge.
- **The ball looks like a creature's face.** It has two orange heat pixels side by side, a third pixel below them, and two spikes on top. Together these read as eyes, a mouth and ears: a black cat or imp head. This shows in tell, sweep (around x 289, y 281), recover (around x 333, y 281) and terrace (x 416–428, y 221–234, where it sits right beside the hood like a second head). Break the symmetry. Place the heat glints off the centre line and never in a horizontal pair. Give it 6–8 spikes spread evenly around the outline, not just two on top. Add a 1–2 px grey-iron highlight on the upper-left of the sphere so it reads as metal.
- **In patrol, the ball does not hang and is lost against the body.** Around x 317–331, y 275–286, the ball sits on the floor line and overlaps the front leg. It is near-black against a near-black body, with a knob on top that makes it look like a cast-iron pot or a bomb. No haft or chain shows. Hang it from a visible haft and 3–4 chain links, with its bottom at y≈282 (at least 4 px clear of the floor). Keep it clear of the leg silhouette, and give it the same iron highlight and spikes as above.
- **Recover is too close to patrol.** The hood drops only about 2–3 px. The ball and chain pile at x 327–345 read as "standing next to its ball", not as "doubled over, open to attack". Drop the hood 6–8 px, tip the torso forward, dim the eyes to 1 px or to the dark accent colour, and let the slack chain lie in a visible loop on the floor between hand and ball.

**Nice-to-have**
- In sweep and retract the chain is dark-on-dark along the floor. A 1 px cool highlight on every second link would make the 50–60 px reach readable without the embers. Retract has no embers, so there the chain almost disappears.
- Show the ball rolling: shift its spike pattern by a frame, or move the glint, between sweep frames.
- In patrol the ball should visibly swing. The single capture cannot show this, so check in motion that it moves at least ±3 px.
- In zero light, the Warden's body and rim light hold up, and the tell's heat glow keeps the ball visible. The chain will vanish in zero light unless the links get a highlight, so the highlight above also fixes the zero case.
- The Warden often stands in front of the dark tree silhouette (about x 310–370, y 215–260), which swallows the hood outline. The rim light saves it, but where possible the tell position should put the raised ball against the lighter fog, not the tree.

**Clipping and support:** the ball does not clip through the body in sweep, retract or recover. In patrol it overlaps the leg (see above). In the tell and terrace frames it is unsupported (see above).

---

## Must-fix summary
1. Door: clip the portcullis top below the arch ring, or draw the ring over the gate (y≈252–257, x 12–30).
2. Shrine: make the kindle frame show the one-by-one lighting (the centre candle first, the rest cold).
3. Shrine: fix the 2x capture, which shows the shrine lit when it should be cold.
4. Shrine: move the `^` prompt off the arch apex and cross top (it sits at about x 96–104, y 229–237).
5. Shrine: separate the votives (bright tips only, darker bodies, 1 px gaps).
6. Warden: show a haft and continuous chain in every tell frame. The ball currently floats about 4–5 px off a stub.
7. Warden: raise the arm in the tell and extend it in the sweep. The arms are currently fixed at the chest.
8. Warden: redesign the ball's glints and spikes so it stops reading as a face. Add an iron highlight.
9. Warden: in patrol, hang the ball clear of the floor and the leg, on a visible haft and chain.
10. Warden: make the recover pose a clear slump (hood down 6–8 px, eyes dimmed, slack chain looped).
