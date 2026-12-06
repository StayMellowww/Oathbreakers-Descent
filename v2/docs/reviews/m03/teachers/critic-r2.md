# Wrath teachers, critic pass r2

Captures: docs/reviews/m03/teachers/r2. All coordinates are native 640x360 screen pixels. I judged each one at 1x, with crops enlarged by nearest-neighbour scaling to check single pixels.

## Verdicts

- Slag Warden: needs work. The body follows the lock. Indigo iron, a rust apron, a lavender rim on the hood, no amber on the armour, and a flat toothed rake head rather than a pick. The sweep beat reads well: a low dark head with white teeth, a dotted chain and amber sparks along the floor. The tell and recover beats are too close to the patrol pose for a first-time player at 1x.
- Slag cart: pass. At 374-414, 251-287 it reads as a heavy iron tub on a rail, about twice the Vessel's height, with a glowing slag heap on top. The buffer stop at 336-342, 276-287 is rust brown, not amber. Motion cannot be judged from a still.
- Molten drips: needs work. The falling drip and the splash read well. The forming drip and the floor marks do not.
- Rest station: pass once the chevron glyph is fixed. The niche, altar and candle read with only the hero light (rest-zero), and the hero's violet light picks out the altar block well.

## Must-fixes

1. Warden tell is too small a change. In wrath-warden-tell the only difference from patrol is a 10x3 rake head at 366-376, 260-263 resting at hood height, plus one white spark at 371, 256. The body does not move, and the white teeth sit on pale fog (backdrop about 140,130,155), so the contrast is low. Fix: rear the rake head well above the hood, to about y 248-252, with the haft visible from the hands. Lean the torso and hood back 1-2 px. Ramp the teeth from amber to white over the 30 ticks and give them a small emissive light, so the tell also shows against dark walls (see 3).
2. Warden recover does not read as an opening. In wrath-warden-recover the hood drops only about 2 px (top near y 260 against 257) and the rake head lies at 336-346, 283-287. That is nearly the patrol pose, where the head lies at 315-325, 283-287. Fix: bend the body clearly forward. Drop the hood 4-5 px and push it 2-3 px toward the rake, with the back curved over. Let the teeth cool from white through dull red to dark across the 48 ticks, and dim the face slit for that time, so the player sees the danger is off.
3. Warden on the Terrace is lost against the dark wall. In wrath-terrace-warden the Warden at about 427-451, 226-256 stands on dark brown masonry. The rim lights only the hood and its right edge, so the apron and legs (about 428-442, 240-256) disappear and only the amber slit and the faint rake teeth remain. Fix: carry the lavender rim down the back and the legs on both sides. Also place a low slag glow or a furnace mouth behind its patrol line on that terrace.
4. The face slit reads as two eyes, not a caged slit. At 354-357, 264 there are two amber pixels with one dark pixel between them. The lock asks for at least two bars over a lit slit. Fix: widen the lit slit to 5 px (about 353-357, 263-265) with dark bars on the second and fourth columns. That gives three short amber gaps behind two bars. It also separates the Warden from the Vessel's single eye.
5. The forming drip looks like a lantern. In wrath-drip-form the bead at 235-237, 169-173 is a bright amber box on the end of a chain (255,227,90). The real lanterns in the same room hang the same way, at about 97, 182 and 360, 125. Fix: draw the forming drip as a teardrop that swells from the last chain link over its form time, 1 px wide growing to 3 px wide and 4 px tall with a white-hot core. Also make the mark under it brighten while it forms (see 6), so form, mark and fall read as one event.
6. The drip floor marks are fainter than the floor's decorative cracks. On Slag Stairs the marks are 12x2 slivers at 230-242, 302-303 and 278-290, 302-303. Most of their pixels are dull (about 102-123, 37-46, 16-17). The decorative crack at 302-306, 305-310 is brighter (167,68,26), and so are the cracks at 487-516, 305-312. In wrath-foot-drips the marks at about 484-496, 311 and 544-556, 311 are just as faint, beside a T-crack at 584, 315. A first-time player cannot tell which glow is a target. Fix: make each mark a 12-14 px scorched oval at least 3 px tall, with a dark outer ring and an amber centre. Pulse it brighter during the form phase. Move the decorative cracks at least 16 px away from any mark, or cut their brightness to half of the mark's.
7. The Up chevron has a stray pixel. Above the rest station, the glyph at 95-105, 229-236 draws as a caret with a loose dot at 103, 233. In hub-art.js chevron(), the right arm is drawn at d.x + 3 where it should be d.x + 1. Fix: draw the arms at d.x - 2 and d.x + 2 (y -8), d.x - 1 and d.x + 1 (y -9), and the apex at d.x (y -10), so the glyph is symmetric and centred in its 11 px box. This helper is shared, so the hub door chevrons have the same flaw.

## Nice-to-have

- Warden silhouette: from shoulders to hood it is still a rounded teardrop, a scaled-up Vessel outline. One step of 2 px pauldron on each side at about y 266-269 would square it off as in the locked study.
- Warden patrol: the dark bush behind it at about 315-370, 220-260 puts the hood dark on dark. The rim saves it, but the patrol path could be moved, or the bush thinned there.
- Sweep: the chain dots are faint on the floor band near 300-345, 283-285. A brighter link every 4 px would show the reach before the head arrives.
- Cart: a few wheel sparks and a heap top that is flat and slightly lighter, about 386-402, 251-253, would show the pogo surface. Right now the hottest red sits exactly where the player must strike, which may read as do not touch.
- Foot drips: the source chain above 488 runs over the dark building and cannot be seen. A one-pixel lit edge on the chain would show where the drip comes from.
- Rest station: add a capture with the Vessel about 150 px away under zero Relics. The current zero shot has the hero standing at the shrine, so we cannot judge the approach.

## Overall

The Warden's body and the slag cart are on model. The sweep, the falling drip and the splash teach well. Before this goes to playtest, the Warden's tell and recover poses need to be exaggerated, the face slit needs real bars, the drip warning (the forming bead and the floor marks) must outshine the decoration, and the chevron's stray pixel needs fixing.
