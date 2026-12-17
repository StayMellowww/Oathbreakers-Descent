// The Clockwork Cloister (the Sloth wing, Milestone 4.7b), drawn in code against the locked
// Cloister room studies (refs/locked/cloister-*.png and their lock notes): dusty indigo stone (not
// grey), bronze bells, iron chain and slow tarnished gears, side-on. Clock faces carry tick marks,
// never numerals. The rooms run through the quarry's pipeline (quarry-art.js paintQuarry): the
// layered backdrop (hub-backdrop.js recipes), a pierced back wall at the play depth, play solids,
// props, the Vessel, then near framing. Shared pieces come in as `kit` (no circular import).
//   Sundial Court          the cloister arcade hung with bells; the sundial on its plinth, cogs
//                          fallen round it; the cloister wall at the east end
//   Counterweight Stair    the shaft of the cloister's works, two storeys: great gears on the walls,
//                          chains and counterweights running up through the opening
//   (head)                 the counterweight tower with the rope walk's gate on its top, the alcove
//   Sleeping Gallery       the long gallery of cots under dust and cobweb, stopped wall clocks, the
//                          long-case clock on its dais, the Keeper's Workshop's door
//   Keeper's Workshop      Obediah's drafting room: benches, a loft, gears and drawings
//   Dormitory              the great cracked clock on the back wall and the pendulum hung from the
//                          vault, cots along both walls
import { hash } from "./materials.js";
import { REST_TICKS } from "./practice.js";

// Cloister stone: the hub's indigo, dustier and cooler than the Vault's, with a pale worn lip.
export const CLOISTER_STONE = {
  base: [0.17, 0.17, 0.29], light: [0.24, 0.24, 0.38], dark: [0.10, 0.10, 0.18],
  mortar: [0.07, 0.07, 0.13], lip: [0.58, 0.57, 0.70], lipShade: [0.33, 0.33, 0.48],
};
const S = CLOISTER_STONE;
const BRONZE = { base: [0.42, 0.30, 0.15], light: [0.70, 0.54, 0.30], dark: [0.19, 0.13, 0.07] };
const IRON = [0.21, 0.21, 0.30], IRON_DARK = [0.10, 0.10, 0.16], IRON_LIGHT = [0.40, 0.40, 0.54];
const TIMBER = { base: [0.16, 0.11, 0.10], dark: [0.08, 0.06, 0.06], light: [0.28, 0.20, 0.16] };
const LINEN = { base: [0.58, 0.57, 0.66], light: [0.76, 0.75, 0.84], dark: [0.34, 0.34, 0.46] };
const FACE = { base: [0.56, 0.55, 0.62], dark: [0.30, 0.30, 0.40], tick: [0.12, 0.12, 0.20] };
const WEB = [0.40, 0.40, 0.52], DUST = [0.30, 0.30, 0.42];
const NEAR = [0.14, 0.14, 0.25], NEAR_DARK = [0.09, 0.09, 0.17];
const CANDLE = [1.0, 0.72, 0.44], COLD = [0.72, 0.72, 0.92], DAY = [0.84, 0.82, 0.90];
const IVY = [[0.07, 0.10, 0.11], [0.10, 0.14, 0.13], [0.05, 0.07, 0.09]];
const ROPE = { base: [0.40, 0.33, 0.23], light: [0.60, 0.50, 0.34], dark: [0.20, 0.16, 0.11] };

// ---- Materials and pieces ----------------------------------------------------------------------

// The Cloister's play solids: coursed stone, a pale lip, an iron chain run down every climbable
// face and an iron gear-bracket tread for every shelf.
function cloisterSolids(rect, room, lips, seed, kit, { hung = true } = {}) {
  for (const [i, b] of kit.blocks(room).entries()) kit.masonry(rect, b, { lip: false, seed: seed * 31 + i, tone: S, course: 8 });
  for (const lip of lips) {
    rect(lip.x, lip.y, lip.w, 2, S.lip, { z: 0.2, o: 1, ny: -0.85 });
    rect(lip.x, lip.y + 2, lip.w, 1, S.lipShade, { z: 0.2, o: 1, ny: -0.4 });
  }
  for (const f of kit.faces(room)) {
    const x = f.side < 0 ? f.x + 2 : f.x - 3;
    kit.chain(rect, x, f.y + 4, f.y + f.h - 2, { z: 0.19, o: 1 });
    for (let y = f.y + 12; y < f.y + f.h - 4; y += 24) rect(f.side < 0 ? f.x : f.x - 4, y, 4, 3, IRON, { z: 0.19, o: 1, e: 0.03 });
  }
  for (const s of kit.shelfRuns(room)) {
    const m = { z: 0.2, o: 1 };
    rect(s.x, s.y, s.w, 2, IRON_LIGHT, { ...m, ny: -0.85, e: 0.04 });
    rect(s.x, s.y + 2, s.w, 3, IRON, m);
    rect(s.x, s.y + 5, s.w, 1, IRON_DARK, m);
    for (let x = s.x + 4; x < s.x + s.w - 4; x += 16) { rect(x, s.y + 6, 5, 2, BRONZE.dark, m); rect(x + 1, s.y + 8, 3, 2, BRONZE.base, m); }
  }
  kit.stairRubble(rect, room);
  // Shelves hang on chains from the vault, except where the room stands its own on posts.
  if (hung) kit.supportShelves(rect, room, (r, x, top, bottom) => kit.chain(r, x, top > 8 ? top - 7 : top, bottom));
}

// A gear at (cx, cy), radius r, turned to `rot`: a rim with teeth, spokes and a hub, lit from the
// upper left. Drawn as row spans so a large wheel stays a few hundred rects.
export function gear(rect, cx, cy, r, rot, z = 0.3, tone = BRONZE, spokes = 6) {
  const m = { z }, ri = r - (r > 24 ? 5 : 3);
  for (let y = -r; y <= r; y++) {
    const ho = Math.round(Math.sqrt(r * r - y * y));
    const hi = Math.abs(y) < ri ? Math.round(Math.sqrt(ri * ri - y * y)) : -1;
    const c = y < -r * 0.5 ? tone.light : tone.base;
    if (hi < 0) rect(cx - ho, cy + y, ho * 2 + 1, 1, c, m);
    else { rect(cx - ho, cy + y, ho - hi, 1, c, m); rect(cx + hi + 1, cy + y, ho - hi, 1, y > r * 0.5 ? tone.dark : c, m); }
  }
  const n = Math.max(8, Math.round(r * 0.55));
  for (let i = 0; i < n; i++) {
    const a = rot + i * 2 * Math.PI / n;
    rect(Math.round(cx + Math.cos(a) * (r + 1.5)) - 1, Math.round(cy + Math.sin(a) * (r + 1.5)) - 1, 3, 3, Math.sin(a) < -0.3 ? tone.light : tone.base, m);
  }
  for (let s = 0; s < spokes; s++) {
    const a = rot + s * 2 * Math.PI / spokes;
    for (let k = 4; k < ri; k += 2) rect(Math.round(cx + Math.cos(a) * k), Math.round(cy + Math.sin(a) * k), 2, 2, tone.base, m);
  }
  rect(cx - 4, cy - 4, 9, 9, tone.dark, m);
  rect(cx - 3, cy - 3, 7, 7, tone.base, m);
  rect(cx - 1, cy - 1, 3, 3, tone.light, { ...m, e: 0.06 });
}

// A bronze bell hung on a chain from y0, its crown at y, `w` across the mouth, swinging by `swing` px.
function bell(rect, kit, x, y0, y, w, swing = 0) {
  kit.chain(rect, x, y0, y, { z: 0.3 });
  const m = { z: 0.3 }, h = Math.round(w * 1.05), bx = x + swing;
  rect(bx - 2, y - 2, 5, 3, BRONZE.dark, m);
  for (let k = 0; k < h; k++) {
    const t = k / h, hw = Math.round(w * (0.22 + 0.16 * t + 0.14 * t ** 6));
    rect(bx - hw, y + k, hw * 2 + 1, 1, BRONZE.base, m);
    rect(bx - hw, y + k, 2, 1, BRONZE.light, { ...m, e: 0.08 });
    rect(bx + hw - 1, y + k, 2, 1, BRONZE.dark, m);
  }
  rect(bx - Math.round(w * 0.55), y + h, Math.round(w * 1.1) + 1, 2, BRONZE.light, { ...m, e: 0.08 });
  rect(bx - 1, y + h + 1, 3, 4, BRONZE.dark, m); // the clapper
}

// A clock face at (cx, cy), radius r: a pale dial in a bronze ring, tick marks (never numerals),
// stopped hands; `cracks` breaks it.
function clockFace(rect, cx, cy, r, z = 0.4, hands = [-2.1, -0.4], cracks = 0, seed = 0) {
  const m = { z };
  for (let y = -r - 3; y <= r + 3; y++) {
    const ho = Math.round(Math.sqrt(Math.max(0, (r + 3) ** 2 - y * y)));
    rect(cx - ho, cy + y, ho * 2 + 1, 1, y < 0 ? BRONZE.base : BRONZE.dark, m);
  }
  for (let y = -r; y <= r; y++) {
    const ho = Math.round(Math.sqrt(Math.max(0, r * r - y * y)));
    rect(cx - ho, cy + y, ho * 2 + 1, 1, y > r * 0.6 ? FACE.dark : FACE.base, m);
  }
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6, long = i % 3 === 0;
    for (let k = r - (long ? 6 : 3); k < r - 1; k++) rect(Math.round(cx + Math.cos(a) * k), Math.round(cy + Math.sin(a) * k), long ? 2 : 1, long ? 2 : 1, FACE.tick, m);
  }
  for (const [j, a] of hands.entries()) {
    const len = r * (j ? 0.78 : 0.52);
    for (let k = 0; k < len; k++) rect(Math.round(cx + Math.cos(a) * k), Math.round(cy + Math.sin(a) * k), 2, 2, FACE.tick, m);
  }
  rect(cx - 2, cy - 2, 5, 5, BRONZE.light, { ...m, e: 0.05 });
  // Cracks radiate from one blow, up and to the right of the hub, wandering as they run out.
  const ix = cx + Math.round(r * 0.35), iy = cy - Math.round(r * 0.3);
  for (let c = 0; c < cracks; c++) {
    let a = c * 2 * Math.PI / cracks + hash(seed, c) * 0.8, x = ix, y = iy;
    for (let k = 0; k < r * 1.1; k++) {
      a += (hash(seed, c, k) - 0.5) * 0.35; x += Math.cos(a); y += Math.sin(a);
      if ((x - cx) ** 2 + (y - cy) ** 2 > r * r) break;
      rect(Math.round(x), Math.round(y), 1, 1, FACE.tick, m);
    }
  }
}

// A cot on a floor: a timber frame and posts, a linen mattress and a pillow; a sleeper lies under
// the sheet where `sleeper` is set, a long dusty shape.
function cot(rect, x, feet, w, sleeper, face = 1, z = 0.28) {
  const m = { z }, top = feet - 14;
  for (const px of [x, x + w - 3]) rect(px, feet - 20, 3, 20, TIMBER.base, m);
  rect(face > 0 ? x + w - 3 : x, feet - 26, 3, 6, TIMBER.light, m);
  rect(x, top, w, 3, TIMBER.light, m);
  rect(x + 2, top - 3, w - 4, 3, LINEN.base, m);
  rect(x + 2, top - 3, w - 4, 1, LINEN.light, { ...m, e: 0.03 });
  const px = face > 0 ? x + w - 14 : x + 3;
  rect(px, top - 6, 11, 4, LINEN.light, m);
  if (sleeper) {
    for (let k = 0; k < w - 20; k++) {
      const t = k / (w - 20), hgt = Math.round(5 + 3 * Math.sin(Math.PI * t) + (t < 0.2 ? 2 : 0));
      const sx = face > 0 ? px - 2 - k : px + 13 + k;
      rect(sx, top - 3 - hgt, 1, hgt, LINEN.base, m);
      rect(sx, top - 3 - hgt, 1, 1, DUST, m);
    }
  }
  rect(x + 3, feet - 5, w - 6, 1, TIMBER.dark, m);
}

// A cobweb in a corner at (x, y), reaching `s` px down and toward `dx`: threads fanning from the
// corner and sagging rings between them.
function cobweb(rect, x, y, s, dx, z = 0.36) {
  const m = { z };
  for (const a of [0.08, 0.5, 0.95, 1.4]) for (let k = 0; k < s; k += 1) rect(x + Math.round(dx * Math.cos(a) * k), y + Math.round(Math.sin(a) * k), 1, 1, WEB, m);
  for (const k of [s * 0.35, s * 0.65, s * 0.92]) for (let i = 0; i <= 14; i++) {
    const a = 0.08 + (1.32 * i) / 14, sag = Math.sin(Math.PI * i / 14) * k * 0.08;
    rect(x + Math.round(dx * (Math.cos(a) * (k - sag))), y + Math.round(Math.sin(a) * (k - sag)), 1, 1, DUST, m);
  }
}

// Dark ivy and roots trailing over a rim from x0 to x1 at y: deep indigo-green, never bright.
function ivy(rect, x0, x1, y, maxLen, seed, z = 0.36) {
  for (let x = x0; x < x1; x += 3) {
    if (hash(seed, x) < 0.4) continue;
    const len = Math.floor(maxLen * (0.25 + 0.75 * hash(x, seed, 5)));
    let cx = x;
    for (let j = 0; j < len; j++) {
      if (hash(seed, x, j) > 0.85) cx += hash(j, x) > 0.5 ? 1 : -1;
      rect(cx, y + j, 1, 1, IVY[(x + j) % 3], { z });
      if (j % 4 === 1 && hash(x, j, seed) > 0.4) rect(cx + (j % 8 < 4 ? 1 : -2), y + j, 2, 2, IVY[1], { z });
    }
  }
}

// An iron counterweight hung on a chain: a banded block with a ring at its head.
function counterweight(rect, kit, x, y0, y, w, h) {
  kit.chain(rect, x, y0, y, { z: 0.3 });
  const m = { z: 0.3 };
  rect(x - 4, y - 2, 9, 2, BRONZE.base, { ...m, e: 0.06 }); rect(x - 4, y, 2, 4, BRONZE.base, m); rect(x + 3, y, 2, 4, BRONZE.base, m); // the shackle
  rect(x - w / 2, y + 3, w, h, IRON, m);
  rect(x - w / 2, y + 3, w, 2, IRON_LIGHT, { ...m, e: 0.08 });
  rect(x - w / 2, y + 3, 2, h, IRON_LIGHT, { ...m, e: 0.05 });
  rect(x + w / 2 - 2, y + 3, 2, h, IRON_DARK, m);
  for (let by = y + 9; by < y + h - 2; by += 10) { rect(x - w / 2, by, w, 3, BRONZE.dark, m); rect(x - w / 2, by, w, 1, BRONZE.base, { ...m, e: 0.05 }); }
}

// A column against a back wall: base, shaft and a carved capital.
function column(rect, x, top, feet, w = 14, z = 0.41) {
  const m = { z };
  rect(x - w / 2 - 3, feet - 8, w + 6, 8, S.lipShade, m);
  rect(x - w / 2, top + 10, w, feet - top - 18, S.base, m);
  rect(x - w / 2, top + 10, 2, feet - top - 18, S.light, { ...m, e: 0.02 });
  rect(x + w / 2 - 2, top + 10, 2, feet - top - 18, S.dark, m);
  rect(x - w / 2 - 4, top + 4, w + 8, 6, S.lipShade, m);
  rect(x - w / 2 - 6, top, w + 12, 4, S.lip, m);
}

// A balustrade along a floor from x0 to x1: a rail on squat balusters.
function balustrade(rect, x0, x1, feet, h = 18, z = 0.33) {
  const m = { z };
  rect(x0, feet - h, x1 - x0, 3, S.lipShade, m);
  rect(x0, feet - h, x1 - x0, 1, S.lip, m);
  for (let x = x0 + 3; x < x1 - 3; x += 8) { rect(x, feet - h + 3, 4, h - 5, S.base, m); rect(x + 1, feet - h + 6, 2, 4, S.light, m); }
  rect(x0, feet - 2, x1 - x0, 2, S.dark, m);
}

// The rope walk's gate (passage 1-3) on a door: a timber frame lashed with rope. Behind it, side-on,
// the rope walk leaves westward into the haze as a sagging span of planks under two hand-ropes,
// thinning and paling as it goes. Barred, the opening is black, two planks are nailed across it, a
// heavy iron bar with a padlock lies over them and a chain hangs in a loop; open, the opening is
// lit faintly from beyond and the span's first planks show through it.
export function ropeGate(rect, d, barred) {
  const x = d.x, f = d.feet, top = f - 48, back = { z: 0.26 }, m = { z: 0.25 };
  // Only the rope walk's ties stay at the frame: its two hand-ropes leave the west post high and
  // run back into the haze, and its first planks hang from them. The span itself is in the
  // backdrop (hub-backdrop.js ropeSpan), well behind the play, so nothing here looks walkable.
  // The ties leave the post on the side the span runs: east at the Cloister's end, west at the Spire's.
  const dir = d.latchSide ? 1 : -1, px = dir > 0 ? x + 18 : x - 19;
  for (let k = 0; k < 16; k++) {
    rect(px + dir * k, top + 8 - Math.round(k * 0.5), 1, 1, ROPE.base, back);
    rect(px + dir * k, top + 22 - Math.round(k * 0.4), 1, 1, ROPE.dark, back);
  }
  for (const [k, h] of [[3, 9], [8, 7], [13, 5]]) { rect(px + dir * k, top + 22 - Math.round(k * 0.4), 1, h, ROPE.dark, back); rect(px + dir * k - 2, top + 21 - Math.round(k * 0.4) + h, 4, 2, TIMBER.base, back); }
  // The frame's opening: black and boarded when barred, lit faintly when open.
  rect(x - 14, top + 4, 28, 44, barred ? [0.02, 0.02, 0.04] : NEAR_DARK, m);
  if (!barred) {
    for (let y = top + 6; y < f; y++) rect(x - 13, y, 26, 1, COLD.map(v => v * (0.18 + 0.22 * (y - top) / 48)), { ...m, e: 0.12 });
    for (let k = 0; k < 26; k++) rect(x - 13 + k, top + 22, 1, 1, ROPE.base, m); // the hand-rope seen through it
  }
  for (const px of [x - 18, x + 14]) {
    rect(px, top, 4, 48, TIMBER.base, m);
    rect(px, top, 1, 48, TIMBER.light, m);
    for (let y = top + 6; y < top + 20; y += 3) rect(px - 1, y, 6, 2, ROPE.base, m);
    rect(px - 1, top + 6, 6, 1, ROPE.light, m);
  }
  rect(x - 20, top - 4, 40, 5, TIMBER.light, m);
  rect(x - 20, top - 4, 40, 1, ROPE.light, m);
  for (let k = 0; k < 3; k++) rect(x + 20, f - 3 - k * 2, 8, 2, k % 2 ? ROPE.dark : ROPE.base, m); // a coil of rope
  if (barred) {
    // Two planks nailed across in an X.
    for (let k = 0; k < 40; k++) {
      const y = top + 6 + k;
      rect(x - 14 + Math.round(k * 0.7), y, 4, 1, TIMBER.light, m);
      rect(x + 10 - Math.round(k * 0.7), y, 4, 1, k % 7 ? TIMBER.base : TIMBER.light, m);
    }
    // The bar: heavy, dark, bright on its top edge, in bronze staples, with a padlock.
    rect(x - 23, f - 28, 46, 6, IRON_DARK, m);
    rect(x - 23, f - 28, 46, 1, IRON_LIGHT, { ...m, e: 0.1 });
    for (const sx of [x - 22, x + 18]) rect(sx, f - 31, 4, 11, BRONZE.base, { ...m, e: 0.06 });
    rect(x - 4, f - 22, 9, 8, BRONZE.base, { ...m, e: 0.08 }); rect(x - 2, f - 25, 5, 3, BRONZE.dark, m);
    rect(x, f - 19, 1, 2, IRON_DARK, m);
    // The chain, hanging in a loop from post to post.
    for (let k = -16; k <= 16; k += 2) rect(x + k, f - 12 + Math.round(6 * Math.cos((k / 16) * Math.PI / 2)), 2, 2, k % 4 ? IRON : IRON_LIGHT, m);
  }
  rect(x - 16, f - 2, 32, 2, S.lipShade, m);
}

// ---- Rooms ---------------------------------------------------------------------------------------

const LIGHT = {
  ambient: [0.17, 0.17, 0.27], fogTop: [0.44, 0.44, 0.60], fogBottom: [0.20, 0.20, 0.32],
  fogCentre: [0.82, 0.80, 0.88], fogFocus: [0.5, 0.42], fogStrength: 0.85,
  shaft: [0.82, 0.82, 16, 0.14], mist: 0.5, bloom: 0.85, bloomThreshold: 0.76,
};
const SHAFT = { ...LIGHT, ambient: [0.15, 0.15, 0.24], fogTop: [0.38, 0.38, 0.54] };
const glow = list => list.map(([x, y, r = 100, k = 1.0, c = DAY]) => ({ x, y, radius: r, color: c, intensity: k, shadow: false }));
function shrineLight(game, x, feet) {
  const room = game.room, rest = game.resting ? 1 - game.resting.age / REST_TICKS : 0, lit = room.shrineState?.lit;
  const spread = lit ? Math.max(0, 1 - (room.shrineState.since ?? Infinity) / 60) : 0;
  return lit ? { x, y: feet - 62, radius: 80 + 30 * Math.max(rest, spread), color: CANDLE, intensity: 1.2 + 0.8 * Math.max(rest, spread), shadow: false }
    : { x, y: feet - 50, radius: 50, color: [0.62, 0.60, 0.86], intensity: 0.5, shadow: false };
}
// The cloister's gears turn, but barely: a full turn of a large wheel takes minutes.
const turn = (tick, k = 1) => tick * 0.0015 * k;

export const CLOISTER_ROOMS = {
  "sundial-court": {
    sky: [0.40, 0.40, 0.54], seed: 71, light: LIGHT,
    lanterns: [], furnaces: [],
    lights: () => glow([[200, 140, 150, 1.0], [440, 130, 160, 1.1], [680, 140, 150, 1.0], [292, 230, 90, 0.8],
      [120, 120, 50, 0.5, CANDLE], [360, 120, 50, 0.5, CANDLE], [560, 120, 50, 0.5, CANDLE], [880, 150, 70, 0.5, COLD]]),
    paint({ rect, room, tick, kit }) {
      // The arcade: four pointed bays open onto the drowned cloister beyond, columns between them.
      const bays = [[64, 160], [264, 160], [464, 160], [664, 96]];
      kit.pierced(rect, 8, 952, 16, 288, bays.map(([x, w]) => ({ x, y: 48, w, h: 210 })), NEAR, { z: 0.42 });
      for (const [x, w] of bays) ivy(rect, x + 10, x + w - 10, 48, 54, x);
      for (const x of [56, 244, 444, 644]) { column(rect, x, 40, 288); ivy(rect, x - 8, x + 8, 44, 150, x + 3, 0.405); }
      balustrade(rect, 16, 760, 288, 30, 0.41);
      // Bells hung in the bays, each swinging a little out of step.
      for (const [i, x] of [120, 196, 330, 410, 530, 610, 712].entries()) bell(rect, kit, x, 16, 70 + (i % 2) * 22, 18, Math.round(1.5 * Math.sin(tick * 0.01 + i)));
      cloisterSolids(rect, room, this.lips, this.seed, kit);
      // The sundial: a thick pale dial slab standing proud on the plinth, rimmed in bronze, tick
      // marks cut along its lit top edge; the gnomon a solid bronze blade pierced with a pattern.
      const dm = { z: 0.205 };
      rect(244, 254, 96, 10, FACE.base, dm); rect(244, 254, 96, 2, [0.70, 0.69, 0.76], { ...dm, e: 0.04 });
      rect(244, 262, 96, 2, FACE.dark, dm); rect(242, 252, 100, 2, BRONZE.base, { ...dm, e: 0.06 });
      for (const x of [242, 340]) rect(x, 252, 2, 12, BRONZE.dark, dm);
      for (let x = 248; x < 338; x += 6) rect(x, 256, 1, (x - 248) % 24 ? 2 : 4, FACE.tick, dm);
      const gm = { z: 0.27 }, gh = 68;
      for (let k = 0; k < 50; k++) {
        const h = Math.round(k * gh / 50), x = 268 + k;
        rect(x, 252 - h, 1, h, BRONZE.base, gm);
        rect(x, 252 - h, 1, 2, BRONZE.light, { ...gm, e: 0.08 });
        rect(x, 250, 1, 2, BRONZE.dark, gm);
      }
      // A row of narrow slots pierced along the blade, under a pale hypotenuse edge.
      for (let k = 12; k < 46; k += 6) { const h = Math.round(k * gh / 50); rect(268 + k, 252 - h + 7, 2, Math.max(3, Math.round(h * 0.45)), NEAR_DARK, gm); }
      for (let k = 0; k < 50; k++) rect(268 + k, 251 - Math.round(k * gh / 50), 1, 1, FACE.base, { ...gm, e: 0.06 });
      rect(316, 184, 3, 68, BRONZE.dark, gm);
      gear(rect, 330, 244, 8, 0.6, 0.271); gear(rect, 258, 247, 5, 0.2, 0.271);
      // Cogs fallen round the court, one leaning against the plinth.
      gear(rect, 150, 282, 7, 0.3, 0.28); gear(rect, 370, 278, 11, 0.9, 0.28); gear(rect, 470, 283, 6, 0.1, 0.28);
      for (const [x, w] of [[90, 30], [380, 22], [560, 26]]) { rect(x, 286, w, 2, BRONZE.dark, { z: 0.27 }); rect(x + 2, 286, w - 6, 1, BRONZE.base, { z: 0.27 }); }
      // The cloister wall's top: a parapet with a small bell-cote over the way on.
      balustrade(rect, 776, 952, 208, 16, 0.3);
      bell(rect, kit, 860, 120, 150, 14, Math.round(Math.sin(tick * 0.012)));
      rect(842, 116, 36, 4, S.lipShade, { z: 0.31 }); for (const x of [842, 874]) rect(x, 120, 4, 72, S.base, { z: 0.31 });
      cobweb(rect, 8, 16, 26, 1);
    },
  },
  "counterweight-stair": {
    sky: [0.36, 0.36, 0.50], seed: 73, light: SHAFT,
    lanterns: [{ x: 470, top: 16, at: 170 }], furnaces: [],
    lights: () => glow([[320, 0, 180, 1.2], [320, 200, 110, 0.7], [60, 170, 70, 0.6, CANDLE], [580, 230, 90, 0.6, COLD], [575, 140, 110, 0.9]]),
    paint({ rect, room, tick, kit }) {
      kit.pierced(rect, 8, 632, 16, 312, [{ x: 248, y: 30, w: 144, h: 282 }], NEAR, { z: 0.42 });
      ivy(rect, 248, 392, 30, 60, 73);
      // The works: great gears on the shaft's walls, meshing, turning slowly.
      gear(rect, 100, 110, 42, turn(tick), 0.41); gear(rect, 168, 52, 22, -turn(tick, 42 / 22) + 0.2, 0.41);
      gear(rect, 520, 150, 46, -turn(tick), 0.41); gear(rect, 580, 70, 24, turn(tick, 46 / 24), 0.41);
      gear(rect, 440, 240, 18, turn(tick, 2.4), 0.405, BRONZE, 5);
      // Chains and counterweights running up through the opening, hung clear of the brackets.
      counterweight(rect, kit, 320, 0, 180 + Math.round(6 * Math.sin(tick * 0.004)), 14, 30);
      kit.chain(rect, 312, 0, 312, { z: 0.31 }); kit.chain(rect, 328, 0, 120, { z: 0.31 });
      // The great counterweights over the weights' landing, each hung on its own chain.
      for (const [x, y, h] of [[530, 120, 44], [574, 96, 52], [612, 150, 40]]) counterweight(rect, kit, x, 16, y + Math.round(3 * Math.sin(tick * 0.003 + x)), 24, h);
      cloisterSolids(rect, room, this.lips, this.seed, kit);
      // The ledge's doorway onto the court, a lamp niche, and the counterweight wall's iron hoop.
      balustrade(rect, 8, 90, 208, 14, 0.3);
      rect(40, 150, 12, 16, NEAR_DARK, { z: 0.31 }); rect(45, 156, 2, 6, CANDLE, { z: 0.31, e: 0.6 });
      for (const y of [150, 220, 290]) { rect(158, y, 70, 3, IRON, { z: 0.2 }); rect(158, y, 70, 1, IRON_LIGHT, { z: 0.2 }); }
      gear(rect, 560, 300, 9, 0.4, 0.28); gear(rect, 420, 304, 6, 1.1, 0.28);
      cobweb(rect, 8, 16, 30, 1); cobweb(rect, 632, 16, 22, -1);
    },
  },
  "counterweight-stair-head": {
    sky: [0.38, 0.38, 0.52], seed: 79, light: SHAFT,
    lanterns: [], furnaces: [],
    lights: () => glow([[320, 0, 170, 1.2], [532, 60, 90, 0.8, COLD], [30, 200, 60, 0.6, CANDLE], [400, 260, 90, 0.6]]),
    paint({ rect, room, tick, kit }) {
      kit.pierced(rect, 8, 632, 16, 320, [{ x: 248, y: 30, w: 144, h: 260 }, { x: 500, y: 24, w: 100, h: 60 }], NEAR, { z: 0.42 });
      ivy(rect, 248, 392, 30, 50, 79);
      gear(rect, 130, 120, 36, -turn(tick, 1.2), 0.41); gear(rect, 190, 190, 16, turn(tick, 2.7), 0.41, BRONZE, 5);
      kit.chain(rect, 312, 16, 360, { z: 0.31 }); kit.chain(rect, 328, 16, 230, { z: 0.31 });
      kit.chain(rect, 336, 16, 70, { z: 0.31 }); rect(331, 70, 11, 4, IRON, { z: 0.31 }); // the drive's pulley
      gear(rect, 320, 30, 14, turn(tick, 3), 0.31);
      // The floor's opening shows the dark shaft below, the chains running on down into it.
      for (let y = 320; y < 360; y++) rect(240, y, 160, 1, [0.05, 0.05, 0.09].map(v => v + (360 - y) * 0.0015), { z: 0.41 });
      cloisterSolids(rect, room, this.lips, this.seed, kit);
      // The counterweight tower: a great wheel set in its face, a parapet along its top.
      gear(rect, 556, 200, 40, turn(tick, 0.8), 0.195);
      for (const x of [492, 620]) rect(x, 100, 4, 210, IRON_DARK, { z: 0.195 });
      balustrade(rect, 600, 632, 96, 12, 0.3);
      // The alcove: a bracketed shelf under a little arch, a dusty bell left on it.
      rect(10, 180, 44, 44, NEAR_DARK, { z: 0.3 }); rect(8, 176, 48, 4, S.lipShade, { z: 0.3 });
      // Two stepped stone corbels carry the alcove's slab.
      for (const x of [9, 33]) for (const [k, w] of [20, 14, 8].entries()) { rect(x + k * 3, 240 + k * 6, w, 6, S.lipShade, { z: 0.19, o: 1 }); rect(x + k * 3, 240 + k * 6, w, 1, S.lip, { z: 0.19, o: 1, e: 0.04 }); rect(x + k * 3, 245 + k * 6, w, 1, S.dark, { z: 0.19, o: 1 }); }
      bell(rect, kit, 34, 182, 196, 12);
      cobweb(rect, 8, 178, 18, 1, 0.31);
    },
  },
  "sleeping-gallery": {
    sky: [0.38, 0.38, 0.52], seed: 83, light: LIGHT,
    lanterns: [{ x: 300, top: 16, at: 120 }, { x: 900, top: 16, at: 110 }], furnaces: [],
    lights(game) {
      return glow([[400, 110, 150, 1.0], [740, 110, 150, 1.0], [576, 150, 90, 0.7, COLD], [804, 210, 60, 0.6, CANDLE], [240, 200, 70, 0.4, COLD]]).concat(shrineLight(game, 120, 256));
    },
    paint({ rect, room, tick, kit }) {
      // Tall tracery windows over the cots, one broken through onto the haze.
      const wins = [[360, 80], [700, 80]];
      kit.pierced(rect, 8, 952, 16, 256, wins.map(([x, w]) => ({ x, y: 40, w, h: 170 })), NEAR, { z: 0.42 });
      for (const [x, w] of wins) {
        for (const dx of [w / 3, (2 * w) / 3]) rect(x + dx - 1, 60, 3, 150, NEAR, { z: 0.415 });
        rect(x, 120, w, 3, NEAR, { z: 0.415 });
        ivy(rect, x + 6, x + w - 6, 40, 48, x);
      }
      for (const x of [200, 520, 840]) clockFace(rect, x, 96, 16, 0.41, [-1.2 + x * 0.003, 0.6 - x * 0.002], 0, x);
      // An upper gallery of bunks high on the back wall: a floor on corbels, a rail along it, and
      // bunks in niches on it.
      for (const [a, b] of [[16, 340], [860, 952]]) {
        rect(a, 182, b - a, 5, S.lipShade, { z: 0.412 }); rect(a, 182, b - a, 1, S.lip, { z: 0.412 });
        for (let x = a + 10; x < b - 8; x += 32) for (let k = 0; k < 3; k++) rect(x + k, 187 + k * 4, 10 - k * 2, 4, S.base, { z: 0.412 });
        balustrade(rect, a, b, 182, 12, 0.411);
      }
      for (const x of [24, 140, 260, 900]) { rect(x, 120, 44, 62, NEAR_DARK, { z: 0.414 }); rect(x - 2, 116, 48, 4, S.lipShade, { z: 0.414 }); cot(rect, x + 2, 150, 40, true, 1, 0.413); cot(rect, x + 2, 176, 40, x !== 140, 1, 0.413); }
      for (let x = 12; x < 952; x += 120) if (x < 340 || (x > 460 && x < 680) || x > 790) { rect(x + 50, 16, 8, 240, NEAR_DARK, { z: 0.416 }); rect(x + 50, 16, 1, 240, S.light, { z: 0.415, e: 0.02 }); ivy(rect, x + 48, x + 60, 20, 130, x, 0.409); }
      cloisterSolids(rect, room, this.lips, this.seed, kit);
      kit.shrine(rect, 120, 256, tick, room.shrineState);
      // The cots: sleepers under dusty sheets, all along the gallery floor.
      for (const [x, s, f] of [[180, true, 1], [250, true, -1], [330, false, 1], [400, true, 1], [700, true, -1], [880, true, 1]]) cot(rect, x, 256, 54, s, f);
      balustrade(rect, 440, 500, 256, 16, 0.31);
      // The long-case clock on the dais, stopped, with a hanging bell beside it.
      const cm = { z: 0.3 };
      rect(556, 110, 40, 98, TIMBER.base, cm); rect(556, 110, 40, 2, TIMBER.light, cm); rect(552, 104, 48, 8, TIMBER.light, cm);
      rect(566, 160, 20, 44, NEAR_DARK, cm); kit.chain(rect, 576, 160, 196, { z: 0.3 }); rect(571, 196, 11, 6, BRONZE.base, cm);
      clockFace(rect, 576, 132, 15, 0.299, [-1.6, 0.2]);
      bell(rect, kit, 660, 16, 140, 16);
      // The Keeper's Workshop's door: a narrow timber door in a stone frame with a bronze plate.
      const wm = { z: 0.24 };
      rect(788, 206, 34, 50, S.lipShade, wm); rect(792, 210, 26, 46, TIMBER.base, wm);
      for (const y of [220, 244]) rect(792, y, 26, 2, IRON, wm);
      rect(812, 230, 3, 4, BRONZE.light, { ...wm, e: 0.1 }); rect(796, 214, 18, 6, BRONZE.base, { ...wm, e: 0.05 });
      // Over the door a great stopped clock; beside it the keeper's bench and his tools.
      clockFace(rect, 805, 166, 26, 0.3, [-2.6, -1.0], 2, 805);
      const tm = { z: 0.27 };
      rect(830, 232, 44, 3, TIMBER.light, tm); for (const x of [832, 868]) rect(x, 235, 3, 21, TIMBER.base, tm);
      rect(836, 226, 8, 6, IRON, tm); rect(848, 228, 12, 4, BRONZE.base, tm); gear(rect, 866, 228, 4, 0.5, 0.27);
      for (const [x, h] of [[838, 12], [848, 9], [858, 14]]) { rect(x, 206 - h, 1, h, IRON_LIGHT, tm); rect(x - 2, 206 - h, 5, 2, IRON, tm); }
      rect(834, 206, 30, 2, TIMBER.base, tm);
      cobweb(rect, 8, 16, 34, 1); cobweb(rect, 952, 16, 34, -1); cobweb(rect, 552, 104, 16, 1, 0.31);
    },
  },
  "keepers-workshop": {
    sky: [0.36, 0.36, 0.50], seed: 89, light: LIGHT,
    lanterns: [{ x: 160, top: 16, at: 140 }], furnaces: [],
    lights: () => glow([[300, 120, 120, 0.9], [356, 230, 70, 0.9, CANDLE], [500, 190, 70, 0.7, CANDLE], [560, 80, 90, 0.7]]),
    paint({ rect, room, tick, kit }) {
      kit.pierced(rect, 8, 632, 16, 288, [{ x: 240, y: 50, w: 120, h: 150 }, { x: 520, y: 30, w: 80, h: 110 }], NEAR, { z: 0.42 });
      ivy(rect, 240, 360, 50, 36, 89);
      // The great drawing pinned to the back wall: a pale sheet ruled with a mechanism's plan.
      const pm = { z: 0.41 };
      rect(60, 70, 120, 90, [0.50, 0.48, 0.46], pm); rect(60, 70, 120, 2, [0.64, 0.62, 0.58], pm);
      for (let y = 80; y < 156; y += 9) rect(66, y, 108, 1, [0.36, 0.36, 0.46], pm);
      for (const [cx, cy, r] of [[100, 112, 18], [140, 100, 11], [150, 134, 8]]) for (let a = 0; a < 6.28; a += 0.12) rect(Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r), 1, 1, [0.20, 0.20, 0.32], pm);
      for (const x of [62, 176]) rect(x, 68, 3, 3, BRONZE.light, pm);
      // Tools on a pegboard and gears on the wall.
      rect(392, 84, 112, 36, TIMBER.dark, pm);
      for (const [i, x] of [398, 412, 426, 440, 456, 472, 488].entries()) {
        const h = 14 + (i % 3) * 4, kind = i % 3;
        rect(x + 2, 88, 1, 2, IRON_DARK, pm);
        rect(x + 2, 92, 2, h, kind === 1 ? TIMBER.light : IRON_LIGHT, pm);
        if (kind === 0) rect(x - 1, 90, 8, 4, IRON_LIGHT, pm);                                  // a hammer
        else if (kind === 1) { rect(x, 90, 6, 3, IRON, pm); rect(x + 5, 90, 2, 6, IRON, pm); }     // a wrench's jaw
        else { rect(x, 92, 1, h, IRON_LIGHT, pm); rect(x + 5, 92, 1, h, IRON_LIGHT, pm); }        // calipers
      }
      gear(rect, 450, 150, 20, turn(tick, 2), 0.41); gear(rect, 476, 176, 11, -turn(tick, 3.6), 0.41, BRONZE, 5);
      // The workshop's furniture stands on its own legs and posts, not on chains.
      cloisterSolids(rect, room, this.lips, this.seed, kit, { hung: false });
      // The bench (256): legs to the floor, a vice, an open loupe and loose cogs.
      const bm = { z: 0.28 };
      for (const x of [324, 384]) rect(x, 260, 4, 28, TIMBER.base, bm);
      rect(330, 248, 10, 8, IRON, bm); rect(352, 250, 8, 6, BRONZE.base, bm); rect(354, 252, 4, 2, COLD, { ...bm, e: 0.2 });
      gear(rect, 372, 251, 4, 0.2, 0.28); rect(360, 254, 2, 2, CANDLE, { ...bm, e: 0.6 });
      // The loft (224) on posts, and a drafting table on it; the gear shelf (192) above.
      for (const x of [418, 490, 564]) { rect(x, 228, 4, 60, TIMBER.base, bm); rect(x, 228, 1, 60, TIMBER.light, bm); }
      for (const x of [466, 530]) { rect(x, 198, 3, 26, TIMBER.base, bm); rect(x - 2, 222, 7, 2, TIMBER.dark, bm); }
      balustrade(rect, 418, 450, 224, 12, 0.3);
      rect(500, 204, 30, 3, TIMBER.light, bm); rect(504, 207, 3, 17, TIMBER.base, bm); rect(522, 207, 3, 17, TIMBER.base, bm);
      rect(502, 198, 24, 6, [0.56, 0.54, 0.50], bm); rect(520, 196, 2, 8, CANDLE, { ...bm, e: 0.5 });
      for (const [x, r] of [[476, 8], [496, 5], [520, 10]]) gear(rect, x, 192 - r - 1, r, 0.3 * x, 0.29);
      // Shelves of parts and a wall clock with its works open.
      clockFace(rect, 600, 210, 12, 0.3, [-2.4, -0.1]);
      for (const [x, n] of [[40, 5], [90, 3], [250, 4]]) for (let j = 0; j < n; j++) rect(x + j * 7, 282, 6, 6, j % 2 ? BRONZE.dark : BRONZE.base, bm);
      cobweb(rect, 8, 16, 26, 1); cobweb(rect, 632, 16, 26, -1);
    },
  },
  "dormitory": {
    sky: [0.38, 0.38, 0.52], seed: 97, light: { ...LIGHT, ambient: [0.18, 0.18, 0.28], fogFocus: [0.5, 0.35] },
    lanterns: [], furnaces: [],
    lights: () => glow([[320, 110, 160, 1.1], [320, 240, 120, 0.9], [96, 70, 60, 0.6], [544, 70, 60, 0.6], [80, 200, 60, 0.6, CANDLE], [560, 200, 60, 0.6, CANDLE]]),
    paint({ rect, room, tick, kit }) {
      // The great clock fills the back wall, cracked, its works showing through the break; the wall
      // broken open under it onto the haze.
      kit.pierced(rect, 32, 608, 16, 312, [{ x: 236, y: 196, w: 168, h: 116 }, { x: 80, y: 46, w: 28, h: 50 }, { x: 532, y: 46, w: 28, h: 50 }], NEAR, { z: 0.42 });
      ivy(rect, 236, 404, 196, 30, 97);
      // Its minute hand is Obediah's clock: it steps one mark a beat, so it creeps round faster as
      // the clock tightens and slower as blows slow it; it stops when he falls.
      const keeper = room.actors?.find(x => x.kind === "obediah");
      clockFace(rect, 320, 110, 76, 0.41, [-2.3, keeper ? -Math.PI / 2 + keeper.beats * Math.PI / 30 : -0.75], 5, 97);
      for (const [x, y, r, k] of [[300, 120, 18, 1], [338, 98, 13, -1.4], [326, 140, 10, 1.8], [292, 92, 9, -2]]) gear(rect, x, y, r, turn(tick, k), 0.409);
      for (const x of [140, 500]) { column(rect, x, 30, 312, 16); ivy(rect, x - 8, x + 8, 34, 170, x + 5, 0.405); }
      // Arched cells on each side wall, cots set in them.
      for (const x of [56, 168, 456, 560]) { rect(x - 20, 252, 40, 60, NEAR_DARK, { z: 0.415 }); rect(x - 22, 248, 44, 4, S.lipShade, { z: 0.414 }); }
      cloisterSolids(rect, room, this.lips, this.seed, kit);
      for (const [x, f] of [[40, 1], [112, -1], [474, 1], [546, -1]]) cot(rect, x, 312, 54, false, f);
      // The ledges' corbels, a book and a box left on them.
      for (const x of [40, 80, 552, 592]) rect(x, 240, 6, 8, S.lipShade, { z: 0.21 });
      rect(70, 224, 14, 8, TIMBER.base, { z: 0.28 }); rect(560, 222, 10, 10, BRONZE.dark, { z: 0.28 });
      // The Great Pendulum's lesser cousin, hung from the vault: a long rod and a bronze bob,
      // swinging slow.
      // Its hanger: an iron beam across the vault on two straps, the pivot block under it.
      rect(276, 30, 88, 6, IRON_DARK, { z: 0.3 }); rect(276, 30, 88, 1, IRON_LIGHT, { z: 0.3, e: 0.04 });
      for (const x of [282, 354]) rect(x, 16, 4, 14, IRON, { z: 0.3 });
      rect(313, 36, 15, 7, IRON, { z: 0.3 }); rect(318, 38, 5, 3, BRONZE.base, { z: 0.3 });
      // Its swing is Obediah's clock (obediah.js): it keeps his tempo, and in phase two it hangs lower.
      // At his fall it slows and hangs still, from wherever it was, over two seconds.
      const still = keeper && keeper.state === "defeated" ? Math.exp(-Math.max(0, tick - (keeper.defeatedAt ?? -1e9)) / 40) : 1;
      const len = keeper?.len ?? 192, py = 40, a = keeper ? still * keeper.swing * Math.sin(keeper.phi) : 0.32 * Math.sin(tick * 0.012);
      const bx = 320 + Math.sin(a) * len, by = py + Math.cos(a) * len;
      for (let k = 0; k < len; k += 2) rect(Math.round(320 + Math.sin(a) * k), Math.round(py + Math.cos(a) * k), 2, 2, k % 8 ? BRONZE.dark : BRONZE.base, { z: 0.3 });
      // Lowered (phase two) the bob is a hazard and is drawn in front of the play (obediah-art.js).
      const low = keeper?.phase === 2 && keeper.alive, bz = 0.3;
      if (!low) for (let y = -13; y <= 13; y++) {
        const hw = Math.round(Math.sqrt(169 - y * y));
        rect(Math.round(bx) - hw, Math.round(by) + y, hw * 2 + 1, 1, y < -5 ? BRONZE.light : y > 6 ? BRONZE.dark : BRONZE.base, { z: bz, e: y < -5 ? 0.06 : 0 });
      }
      cobweb(rect, 32, 16, 34, 1); cobweb(rect, 608, 16, 34, -1);
    },
  },
};
