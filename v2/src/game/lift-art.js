// The Abyssal lift, drawn in code (4.2): two iron rails from the headframe down to the floor, a pulley
// wheel where the headframe shows, two chains down to the cage's roof, and the cage: a dark iron box
// of bars on a floor plate, a small lamp on its roof. During a ride (lift.js) the cage moves by its
// offset, the gate's crossbars drop across its front, and in the Undercroft the floor is drawn back
// over the cage as it sinks into its well. Lift spec: { x, feet, top } (top: the rails' top, world y).
import { chain, hash, IRON, masonry, STONE } from "./materials.js";
import { gateOpen } from "./lift.js";

const LAMP = [1.0, 0.70, 0.40], INTERIOR = [0.05, 0.06, 0.09];
const H = 52; // the cage's height, floor plate to roof bar

// Rails, headframe, pulley, chains and the cage body: behind the Vessel.
export function liftShaft(rect, lift, offset, tick) {
  const { x, feet, top } = lift, m = { z: 0.24 }, cage = feet + offset;
  // Rails: a lit inner edge and a shaded outer one, from the headframe to the floor.
  for (const rx of [x - 26, x + 23]) {
    rect(rx, top, 3, feet - top, IRON.base, m);
    rect(rx + (rx < x ? 2 : 0), top, 1, feet - top, IRON.light, { ...m, nx: rx < x ? 0.6 : -0.6 });
    // Rail clamps into the rock every 40 px.
    for (let y = top + 18; y < feet - 8; y += 40) rect(rx - 2, y, 7, 3, IRON.dark, m);
  }
  // The headframe beam and its pulley wheel, where the shaft's top is in the room.
  let hang = top;
  if (top >= 0) {
    rect(x - 32, top, 64, 6, IRON.base, m);
    rect(x - 32, top + 6, 64, 1, IRON.light, m);
    const wy = top + 32, spin = tick * 0.02 * (offset ? 4 : 0);
    for (let a = 0; a < 40; a++) {
      const t = a / 40 * Math.PI * 2;
      rect(Math.round(x + Math.cos(t) * 12), Math.round(wy + Math.sin(t) * 12), 2, 2, IRON.light, m);
    }
    for (let k = 0; k < 4; k++) {
      const t = spin + k * Math.PI / 4;
      for (let r = -11; r <= 11; r += 2) rect(Math.round(x + Math.cos(t) * r), Math.round(wy + Math.sin(t) * r), 1, 1, IRON.base, m);
    }
    rect(x - 2, wy - 2, 4, 4, IRON.dark, m);
    hang = wy;
  }
  // The chains run from the pulley (or the shaft above the frame) to the cage roof; a third,
  // slack counterweight chain beside them shows the cage's travel.
  const roof = cage - H;
  if (roof - 15 > hang) { chain(rect, x - 10, hang, roof - 9, m); chain(rect, x + 10, hang, roof - 9, m); }
  if (top >= 0) chain(rect, x + 15, top + 40, Math.max(top + 44, feet - 60 - offset), m);
  if (roof > feet + 4 || cage < -4) return;
  // The cage: a domed roof of iron ribs with the lamp at its crown, the roof bar, dark interior, side
  // bars, floor plate.
  for (let dx = -21; dx <= 21; dx++) {
    const h = Math.round(Math.sqrt(1 - (dx / 22) ** 2) * 11);
    rect(x + dx, roof - h, 1, h, dx % 7 ? INTERIOR : IRON.base, { z: 0.245 });
    rect(x + dx, roof - h, 1, 1, dx < 0 ? IRON.light : IRON.base, { ...m, ny: -0.8 });
  }
  rect(x - 3, roof - 15, 7, 4, IRON.base, m);
  rect(x - 2, roof - 14, 5, 2, LAMP, { z: 0.24, e: 0.9 + 0.1 * hash(Math.floor(tick / 5), 3) });
  rect(x - 22, roof, 44, 3, IRON.light, m);
  rect(x - 22, roof + 3, 44, 1, IRON.dark, m);
  rect(x - 20, roof + 3, 40, H - 3, INTERIOR, { z: 0.245 });
  for (let bx = x - 20; bx < x + 22; bx += 5) rect(bx, roof + 3, 1, H - 3, IRON.light, m);
  rect(x - 24, cage - 3, 48, 3, IRON.base, m);
  rect(x - 24, cage - 3, 48, 1, STONE.lip, { ...m, ny: -0.85 });
}

// The gate's crossbars, drawn in front of the Vessel: retracted under the roof when open, three bars
// across the cage front when shut. Only while a ride runs (at rest the gate stands open).
export function cageFront(rect, lift, offset, ride) {
  if (!ride) return;
  const { x, feet } = lift, cage = feet + offset, roof = cage - H, open = gateOpen(ride), m = { z: 0.14 };
  if (roof > 360 || cage < 0) return;
  for (const [k, y] of [[0, 14], [1, 28], [2, 42]]) {
    const drop = Math.round((1 - open) * y);
    if (drop < 2 && k) continue;
    rect(x - 21, roof + 3 + drop, 42, 2, IRON.base, m);
    rect(x - 21, roof + 3 + drop, 42, 1, IRON.light, m);
  }
  // The gate's uprights, sliding down with the lowest bar.
  const low = roof + 3 + Math.round((1 - open) * 42);
  for (let bx = x - 18; bx < x + 20; bx += 9) rect(bx, roof + 3, 1, low - roof - 1, IRON.light, m);
}

// The Undercroft's well. Always: an iron-framed opening let into the quay under the cage, its rim
// riveted, a dark slot each side of the floor plate. While the cage is below the floor, the masonry of
// the well's throat is drawn back over it, so the cage and the Vessel sink out of sight into the rock.
export function wellMask(rect, lift, offset) {
  const { x, feet } = lift, m = { z: 0.12, o: 1 };
  if (offset > 0) {
    masonry(rect, { x: x - 30, y: feet, w: 60, h: 128 }, { z: 0.12, lip: false, seed: 77 });
    rect(x - 25, feet + 3, 50, 3, INTERIOR, m);
  }
  // The iron frame: a rim flush with the quay, lit on top, with a rivet every 8 px and corner plates.
  rect(x - 31, feet, 62, 3, IRON.base, m);
  rect(x - 31, feet, 62, 1, IRON.light, { ...m, ny: -0.85 });
  rect(x - 31, feet + 3, 62, 1, IRON.dark, m);
  for (let rx = x - 28; rx <= x + 28; rx += 8) rect(rx, feet + 1, 1, 1, STONE.lip, m);
  for (const cx of [x - 34, x + 30]) { rect(cx, feet - 1, 5, 5, IRON.dark, m); rect(cx + 1, feet - 1, 3, 1, IRON.light, m); }
  if (offset <= 0) for (const sx of [x - 30, x + 26]) rect(sx, feet + 1, 4, 2, INTERIOR, m);
}
