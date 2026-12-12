// The Gilded Spire (the Pride wing, Milestone 4.5b), drawn in code against the locked Spire room
// studies (refs/locked/spire-*.png and their lock notes): pale indigo stone under lilac-white haze,
// gilded iron and stained-glass light, side-on. The rooms run through the quarry's pipeline
// (quarry-art.js paintQuarry): the layered backdrop (hub-backdrop.js recipes), a pierced back wall
// at the play depth, play solids, props, the Vessel, then near framing. Gold stays in gilding and
// window light; the stone stays indigo. Shared pieces come in as `kit` (no circular import).
//   Pilgrim Landing   an arcade of three great arches onto the cloud sea; banners; a gilt rail
//   Bell Shaft        a narrow stone shaft, gilded brackets up the bell wall; bell ropes
//   Bell Shaft head   the bell frame with its bells; the side bay; the way out high on the pier
//   Choir Landing     the choir slab over its tracery undercroft; clerestory, organ, stalls,
//                     lectern; the rest shrine; the sealed gilded door to the belfry
//   Choir Archive     the book presses and the reading gallery between its end walls
//   Gilded Spire      the open belfry: three arches onto the sky, the great bell on its straps
import { aureliaTremor } from "./aurelia-fx.js";
import { hash } from "./materials.js";
import { REST_TICKS } from "./practice.js";

// Spire stone: the hub's indigo, a little paler and colder, with a lilac-white lip.
export const SPIRE_STONE = {
  base: [0.19, 0.185, 0.33], light: [0.25, 0.245, 0.41], dark: [0.11, 0.11, 0.21],
  mortar: [0.075, 0.075, 0.15], lip: [0.72, 0.70, 0.90], lipShade: [0.44, 0.42, 0.62],
};
const GILT = { base: [0.54, 0.40, 0.16], light: [0.94, 0.80, 0.44], dark: [0.24, 0.16, 0.06] };
const NEAR = [0.17, 0.165, 0.28], NEAR_DARK = [0.11, 0.105, 0.19];
const TIMBER = { base: [0.15, 0.10, 0.09], dark: [0.08, 0.055, 0.05], light: [0.26, 0.18, 0.14] };
const GLASS = [[0.55, 0.62, 0.95], [0.86, 0.66, 0.36], [0.72, 0.46, 0.74], [0.50, 0.78, 0.86]];
const COLD = [0.80, 0.82, 1.0], CANDLE = [1.0, 0.70, 0.40];
const BANNER = { base: [0.40, 0.12, 0.16], dark: [0.22, 0.06, 0.09], trim: GILT.light };

// ---- Materials and pieces ----------------------------------------------------------------------

// The Spire's play solids: coursed pale stone, a lilac lip, a gilt strap down every climbable face
// (so the faces read as climb lines) and gilded brackets for every shelf.
function spireSolids(rect, room, lips, seed, kit, piers = []) {
  for (const [i, b] of kit.blocks(room).entries()) kit.masonry(rect, b, { lip: false, seed: seed * 31 + i, tone: SPIRE_STONE, course: 9 });
  for (const lip of lips) {
    rect(lip.x, lip.y, lip.w, 2, SPIRE_STONE.lip, { z: 0.2, o: 1, ny: -0.85 });
    rect(lip.x, lip.y + 2, lip.w, 1, SPIRE_STONE.lipShade, { z: 0.2, o: 1, ny: -0.4 });
  }
  const m = { z: 0.19, o: 1 };
  for (const f of kit.faces(room)) {
    // A 3 px gilt strap set 1 px in from the edge, lit on its outer edge, with a boss every 12 px.
    const x = f.side < 0 ? f.x + 1 : f.x - 3;
    rect(x, f.y + 3, 3, f.h - 4, GILT.dark, m);
    rect(f.side < 0 ? x : x + 2, f.y + 3, 1, f.h - 4, GILT.base, { ...m, nx: f.side * 0.7, e: 0.08 });
    for (let y = f.y + 8; y < f.y + f.h - 3; y += 12) rect(x + (f.side < 0 ? 0 : 1), y, 2, 2, GILT.light, { ...m, e: 0.18 });
  }
  // Shelves: a stone tread. One against a pier or wall stands on a solid stone bracket that touches
  // both, its edge gilt; any other hangs from gilt chains to the stone above it.
  const backed = [];
  for (const s of kit.shelfRuns(room)) {
    const sm = { z: 0.2, o: 1 };
    rect(s.x, s.y, s.w, 2, SPIRE_STONE.lip, { ...sm, ny: -0.85, e: 0.08 });
    rect(s.x, s.y + 2, s.w, 4, SPIRE_STONE.base, sm);
    rect(s.x, s.y + 6, s.w, 1, SPIRE_STONE.dark, sm);
    const p = piers.find(([x0, x1, top, bottom]) => s.y > top && s.y < bottom && (Math.abs(x1 - s.x) <= 2 || Math.abs(x0 - s.x - s.w) <= 2));
    if (!p) continue;
    backed.push(s);
    const left = Math.abs(p[1] - s.x) <= 2, reach = Math.round(s.w * 0.72), drop = 24;
    for (let j = 0; j < drop; j++) {
      const w = Math.max(2, Math.round(reach * (1 - j / drop) ** 1.25)), x = left ? s.x : s.x + s.w - w;
      rect(x, s.y + 7 + j, w, 1, j % 8 === 7 ? SPIRE_STONE.mortar : SPIRE_STONE.base, sm);
      rect(left ? x + w - 2 : x, s.y + 7 + j, 2, 1, GILT.base, { ...sm, e: 0.08 });
    }
  }
  kit.stairRubble(rect, room);
  const free = room.map.shelves.filter(o => !backed.some(s => o.y === s.y && o.x >= s.x && o.x < s.x + s.w));
  kit.supportShelves(rect, { ...room, map: { cells: room.map.cells, shelves: free } }, (r, x, top, bottom) => kit.chain(r, x, top > 8 ? top - 7 : top, bottom));
}

// A stained-glass lancet's glass: panes of coloured light inside a pierced opening (x, y, w, h).
function glassPanes(rect, o, seed, e = 0.35, head = 0.34) {
  const spans = o.rows;
  spans.forEach((sp, j) => {
    if (!sp || sp[1] - sp[0] < 4 || j > o.h * head) return;
    for (let u = sp[0] + 1; u < sp[1] - 1; u += 4) {
      if ((j + u) % 13 === 0) continue;                                 // a broken pane: the sky shows
      const c = GLASS[Math.floor(hash(seed, (u >> 2), (j >> 3)) * GLASS.length)];
      rect(o.x + u, o.y + j, Math.min(3, sp[1] - 1 - u), 1, c, { z: 0.415, e: e * (0.6 + 0.4 * hash(u, j >> 3)) });
    }
  });
}

// The way between stacked rooms, cut through a floor or ceiling (x, y, w, h): dark inside, with
// a pale lip at each side, so the drop or the climb reads as a shaft and not a hole onto the sky.
function shaftVoid(rect, x, y, w, h, bracket = null) {
  const m = { z: 0.2, o: 1 };
  rect(x, y, w, h, [0.03, 0.03, 0.055], m);
  // The cut stone either side, lit on its edge, so the way reads as a cut and not a hole.
  for (const [ex, dir] of [[x - 2, 1], [x + w, -1]]) {
    rect(ex, y, 2, h, SPIRE_STONE.lipShade, m);
    rect(dir > 0 ? ex + 1 : ex, y, 1, h, SPIRE_STONE.lip, { ...m, e: 0.1 });
  }
  // The next room's bracket glimpsed through the cut: its gilt underside.
  if (bracket) { rect(bracket[0], bracket[1], bracket[2], 3, SPIRE_STONE.base, m); rect(bracket[0], bracket[1] + 3, bracket[2], 1, GILT.base, { ...m, e: 0.15 }); }
}

// A gilded beam set into the walls from x0 to x1 at y, with bosses.
function giltBeam(rect, x0, x1, y, h = 8, z = 0.3) {
  const m = { z, o: 0.6 };
  rect(x0, y, x1 - x0, h, TIMBER.base, m);
  rect(x0, y, x1 - x0, 2, GILT.base, { ...m, ny: -0.6, e: 0.08 });
  rect(x0, y + h - 2, x1 - x0, 2, GILT.dark, m);
  for (let x = x0 + 12; x < x1 - 6; x += 32) { rect(x, y + 2, 4, h - 4, GILT.base, m); rect(x + 1, y + 3, 1, 1, GILT.light, { ...m, e: 0.25 }); }
}

// A bronze bell centred at x, its crown at y, `w` wide: crown loop, shoulders, waist, a flared lip
// and the clapper inside, gilt-lit on its left.
function bronzeBell(rect, x, y, w, z = 0.3, swing = 0) {
  const m = { z }, h = Math.round(w * 0.95), BRONZE = [0.42, 0.30, 0.14], SHADE = [0.27, 0.19, 0.09], DARK = [0.13, 0.085, 0.04];
  rect(x - Math.max(2, w >> 4), y, Math.max(4, w >> 3), 3, GILT.dark, m);   // the crown loop
  const half = k => w * (k < 0.15 ? 0.17 + 0.23 * Math.sqrt(k / 0.15) : k < 0.6 ? 0.40 - 0.05 * (k - 0.15) / 0.45 : 0.35 + 0.18 * ((k - 0.6) / 0.4) ** 2);
  for (let j = 0; j < h; j++) {
    const k = j / h, hw = Math.round(half(k)), sx = Math.round(swing * j * 0.08), x0 = x - hw + sx, ww = hw * 2;
    rect(x0, y + 3 + j, ww, 1, BRONZE, m);
    rect(x0 + Math.round(ww * 0.62), y + 3 + j, Math.ceil(ww * 0.38), 1, SHADE, m);   // the shaded flank
    rect(x0 + 1, y + 3 + j, Math.max(1, ww >> 3), 1, GILT.base, { ...m, e: 0.08 });    // the lit flank
    rect(x0, y + 3 + j, 1, 1, GILT.light, { ...m, e: 0.22 });
    rect(x0 + ww - 1, y + 3 + j, 1, 1, DARK, m);
    if (j === Math.round(h * 0.12) || j === Math.round(h * 0.8)) rect(x0, y + 3 + j, ww, 1, GILT.base, { ...m, e: 0.12 }); // bands
  }
  const lipW = Math.round(half(1)) * 2 + 2, ly = y + 3 + h, lsx = Math.round(swing * h * 0.08);
  rect(x - lipW / 2 + lsx, ly, lipW, 2, GILT.base, { ...m, e: 0.12 });                // the flared lip
  rect(x - lipW / 2 + 3 + lsx, ly + 2, lipW - 6, 1, DARK, m);                          // the mouth
  const cl = Math.max(3, w >> 4);
  rect(x - (cl >> 1) + Math.round(swing * (h + 4) * 0.1), ly + 1, cl, cl + 1, DARK, m); // the clapper
}

// A hanging banner on a gilt rod fixed to a wall at (x, y): oxblood cloth, a gilt border and a
// swallowtail, with a pale sun sigil.
function banner(rect, x, y, w = 16, h = 60, seed = 0, cordTop = null) {
  const m = { z: 0.38 };
  // Gilt cords from the rod's ends up to the beam it hangs from.
  if (cordTop !== null) for (const cx of [x - 3, x + w + 1]) { rect(cx, cordTop, 2, y - 2 - cordTop, GILT.base, { ...m, e: 0.12 }); rect(cx - 1, cordTop, 4, 2, GILT.light, { ...m, e: 0.2 }); }
  rect(x - 3, y - 2, w + 6, 2, GILT.base, { ...m, e: 0.1 });
  rect(x - 4, y - 3, 2, 4, GILT.light, { ...m, e: 0.2 });
  for (let j = 0; j < h; j++) {
    const sway = Math.round(Math.sin(j * 0.08 + seed) * (j / h) * 1.5);
    const cut = j > h - 8 ? Math.round(((j - (h - 8)) / 8) * (w / 2)) : 0;
    rect(x + sway, y + j, w, 1, j % 9 === 0 ? BANNER.dark : BANNER.base, m);
    if (cut) rect(x + sway + w / 2 - cut, y + j, cut * 2, 1, NEAR_DARK, m);
    rect(x + sway, y + j, 1, 1, BANNER.trim, { ...m, e: 0.12 });
    rect(x + sway + w - 1, y + j, 1, 1, BANNER.trim, { ...m, e: 0.12 });
  }
  const cx = x + w / 2, cy = y + 18;
  for (let a = 0; a < 8; a++) rect(Math.round(cx + Math.cos(a * Math.PI / 4) * 4), Math.round(cy + Math.sin(a * Math.PI / 4) * 4), 1, 1, BANNER.trim, { ...m, e: 0.2 });
  rect(cx - 1, cy - 1, 2, 2, BANNER.trim, { ...m, e: 0.3 });
}

// A gilt balustrade on a floor (feet) from x0 to x1: a rail on turned posts, standing behind play.
function balustrade(rect, x0, x1, feet, h = 18) {
  const m = { z: 0.3 };
  rect(x0, feet - h, x1 - x0, 2, GILT.base, { ...m, e: 0.1, ny: -0.7 });
  rect(x0, feet - h + 2, x1 - x0, 1, GILT.dark, m);
  rect(x0, feet - 3, x1 - x0, 3, SPIRE_STONE.base, m);
  for (let x = x0 + 3; x < x1 - 2; x += 8) {
    rect(x, feet - h + 3, 2, h - 6, GILT.dark, m);
    rect(x, feet - h + 6, 2, 3, GILT.base, { ...m, e: 0.06 });
  }
}

// Choir stalls on a floor: carved timber seats in a row with a tall back and pinnacles.
function stalls(rect, x0, x1, feet) {
  const m = { z: 0.31 };
  rect(x0, feet - 30, x1 - x0, 30, TIMBER.base, m);
  rect(x0, feet - 30, x1 - x0, 2, TIMBER.light, { ...m, ny: -0.6 });
  rect(x0, feet - 12, x1 - x0, 3, TIMBER.light, m);
  for (let x = x0 + 4; x < x1 - 4; x += 14) {
    rect(x, feet - 28, 10, 14, TIMBER.dark, m);
    rect(x + 4, feet - 38, 2, 8, TIMBER.base, m);
    rect(x + 4, feet - 39, 2, 1, GILT.base, { ...m, e: 0.15 });
  }
}

// Organ pipes in a gilded case from x0, base at y: ranks of pipes stepping up to the middle.
function organ(rect, x0, w, base, h) {
  const m = { z: 0.36 };
  rect(x0 - 4, base, w + 8, 20, TIMBER.base, m);
  rect(x0 - 4, base, w + 8, 2, GILT.base, { ...m, e: 0.1 });
  for (let x = x0, i = 0; x < x0 + w; x += 6, i++) {
    const k = 1 - Math.abs((x - x0) / w - 0.5) * 1.4, ph = Math.round(h * (0.45 + 0.55 * k));
    rect(x, base - ph, 4, ph, [0.30, 0.28, 0.40], m);
    rect(x, base - ph, 1, ph, [0.62, 0.60, 0.78], { ...m, e: 0.06 });
    rect(x, base - ph - 2, 4, 2, GILT.base, { ...m, e: 0.15 });
    rect(x + 1, base - 10, 2, 3, NEAR_DARK, m);                          // the mouth
  }
}

// A gilt eagle lectern standing on a floor at x.
function lectern(rect, x, feet) {
  const m = { z: 0.24 };
  rect(x - 6, feet - 3, 12, 3, GILT.dark, m);
  rect(x - 1, feet - 30, 3, 27, GILT.base, { ...m, e: 0.08 });
  rect(x - 1, feet - 30, 1, 27, GILT.light, { ...m, e: 0.2 });
  rect(x - 9, feet - 36, 18, 4, GILT.base, { ...m, e: 0.12 });              // the eagle's spread wings
  rect(x - 9, feet - 36, 18, 1, GILT.light, { ...m, e: 0.25 });
  rect(x + 7, feet - 40, 4, 4, GILT.base, { ...m, e: 0.12 });               // its head
  rect(x - 7, feet - 40, 12, 3, [0.70, 0.66, 0.58], m);                      // the open book
}

// The sealed gilded door at the choir's east end: two gilt-bound leaves under a pointed head, a
// thin cold seam of light, the sun of Pride on the boss.
function giltDoor(rect, x, feet, tick, w = 52, h = 92) {
  const m = { z: 0.24 }, top = feet - h, spring = top + 26, half = w / 2;
  for (let y = top; y < feet; y++) {
    const k = y < spring ? (y - top) / (spring - top) : 1, hw = Math.round(half * Math.sqrt(k * (2 - k)));
    if (hw <= 0) continue;
    rect(x - hw - 3, y, hw * 2 + 6, 1, SPIRE_STONE.lipShade, m);
    rect(x - hw, y, hw * 2, 1, TIMBER.base, m);
    rect(x - hw, y, 1, 1, GILT.base, { ...m, e: 0.1 });
    rect(x + hw - 1, y, 1, 1, GILT.dark, m);
  }
  for (const y of [top + 34, top + 58, feet - 16]) rect(x - half + 2, y, w - 4, 3, GILT.base, { ...m, e: 0.1 });
  const pulse = 0.5 + 0.2 * Math.sin(tick * 0.05);
  rect(x - 1, top + 8, 2, h - 9, COLD, { ...m, e: pulse });
  for (let a = 0; a < 12; a++) rect(Math.round(x + Math.cos(a * Math.PI / 6) * 7), Math.round(top + 46 + Math.sin(a * Math.PI / 6) * 7), 1, 1, GILT.light, { ...m, e: 0.4 });
  rect(x - 2, top + 44, 4, 4, GILT.light, { ...m, e: 0.5 });
}

// A tall book press against a wall: a timber case of shelves and spines, on a stone corbel.
function bookPress(rect, x, y, w, h, seed) {
  const m = { z: 0.37 };
  rect(x, y, w, h, TIMBER.dark, m);
  rect(x - 2, y - 4, w + 4, 4, TIMBER.light, m);
  rect(x - 2, y - 6, w + 4, 2, GILT.base, { ...m, e: 0.08 });
  for (let sy = y + 4; sy < y + h - 6; sy += 16) {
    rect(x, sy + 12, w, 2, TIMBER.base, m);
    for (let bx = x + 2; bx < x + w - 3;) {
      const bw = 2 + Math.floor(hash(seed, bx, sy) * 3), bh = 8 + Math.floor(hash(sy, bx, seed) * 4);
      const c = [[0.36, 0.14, 0.16], [0.22, 0.24, 0.38], [0.40, 0.34, 0.24], [0.20, 0.28, 0.24]][Math.floor(hash(bx, sy) * 4)];
      rect(bx, sy + 12 - bh, bw, bh, c, m);
      if (hash(bx, sy, 3) > 0.7) rect(bx, sy + 13 - bh, bw, 1, GILT.base, { ...m, e: 0.12 });
      bx += bw + (hash(bx, sy, 5) > 0.85 ? 3 : 0);
    }
  }
  for (const sx of [x, x + w - 3]) rect(sx, y, 3, h, TIMBER.base, m);
}

// Gilded iron ribs of the spire's roof converging overhead from the walls to an apex at (ax, ay).

// A blind arch: a shallow recess in a back wall, darker than any lip, with a thin worn edge.
function blindArch(rect, kit, x, y, w, h) {
  kit.archSpans(w, h).forEach((sp, j) => {
    if (!sp) return;
    rect(x + sp[0], y + j, sp[1] - sp[0], 1, NEAR_DARK, { z: 0.418 });
    rect(x + sp[0], y + j, 1, 1, SPIRE_STONE.light, { z: 0.417, e: 0.04 });
    rect(x + sp[1] - 1, y + j, 1, 1, SPIRE_STONE.dark, { z: 0.417 });
  });
  rect(x - 2, y + h, w + 4, 1, SPIRE_STONE.light, { z: 0.417, e: 0.04 });
  rect(x - 2, y + h + 1, w + 4, 2, SPIRE_STONE.dark, { z: 0.417 });
}

// An inner pier of the shaft standing from the floor to the vault (x0-x1, top to bottom): coursed
// stone a step nearer than the back wall, lit on its west edge, with a gilt band every 48 px.
function pier(rect, x0, x1, top, bottom) {
  const m = { z: 0.3, o: 1 };
  rect(x0, top, x1 - x0, bottom - top, SPIRE_STONE.base, m);
  rect(x0, top, 1, bottom - top, SPIRE_STONE.lipShade, { ...m, e: 0.05 });
  rect(x1 - 2, top, 2, bottom - top, SPIRE_STONE.dark, m);
  for (let y = top + 9; y < bottom; y += 9) rect(x0 + 1, y, x1 - x0 - 3, 1, SPIRE_STONE.mortar, m);
  for (let y = top + 40; y < bottom - 8; y += 48) { rect(x0, y, x1 - x0, 2, GILT.base, { ...m, e: 0.1 }); rect(x0, y + 2, x1 - x0, 1, GILT.dark, m); }
}

// ---- Rooms ---------------------------------------------------------------------------------------

const LIGHT = {
  ambient: [0.19, 0.18, 0.28], fogTop: [0.60, 0.58, 0.76], fogBottom: [0.26, 0.24, 0.36],
  fogCentre: [0.92, 0.90, 1.0], fogFocus: [0.5, 0.42], fogStrength: 0.9,
  shaft: [0.78, 0.3, 18, 0.2], mist: 0.55, bloom: 0.9, bloomThreshold: 0.72,
};
const SHAFT = { ...LIGHT, ambient: [0.16, 0.15, 0.24], fogTop: [0.48, 0.46, 0.64], fogCentre: [0.84, 0.84, 0.98], shaft: [0.8, 0.3, 18, 0.24] };

// Window light: a soft cold light at each lit opening's middle.
const windowLights = list => list.map(([x, y, r = 110, k = 1.1]) => ({ x, y, radius: r, color: COLD, intensity: k, shadow: false }));

// The Bell Shaft's inner piers flank its opening through both rooms at the same x; the lancet runs
// between them from the head down into the foot.
const SHAFT_PIERS = [[228, 240], [400, 412]];
const ROPE = [0.52, 0.44, 0.34];
const rope = (rect, x, top, bottom) => { for (let y = top; y < bottom; y += 2) rect(x + (y % 6 === 0 ? 1 : 0), y, 1, 2, ROPE, { z: 0.3 }); };

export const SPIRE_ROOMS = {
  "pilgrim-landing": {
    sky: [0.62, 0.60, 0.80], seed: 71, light: LIGHT,
    lanterns: [{ x: 84, top: 22, at: 150 }, { x: 860, top: 22, at: 130 }],
    furnaces: [],
    lights: () => windowLights([[200, 150, 140, 1.2], [470, 140, 170, 1.4], [740, 150, 140, 1.2]]),
    paint({ rect, room, tick, kit }) {
      const near = { z: 0.42 };
      // The arcade: three great arches onto the cloud sea, the middle one framing the far spire.
      const openings = [{ x: 140, y: 50, w: 120, h: 190 }, { x: 400, y: 34, w: 140, h: 210 }, { x: 680, y: 50, w: 120, h: 190 }];
      kit.pierced(rect, 8, 952, 16, 300, openings, NEAR, near);
      for (const [i, o] of openings.entries()) glassPanes(rect, { ...o, rows: kit.archSpans(o.w, o.h) }, 71 + i, 0.3, 0.16);
      for (const x of [328, 620]) blindArch(rect, kit, x, 60, 44, 180);
      giltBeam(rect, 8, 952, 12, 8, 0.4);
      for (const x of [104, 296, 584, 836]) banner(rect, x, 40, 16, 70, x, 20);
      spireSolids(rect, room, this.lips, this.seed, kit);
      balustrade(rect, 410, 586, 256);
      balustrade(rect, 650, 900, 256);
    },
  },
  "bell-shaft": {
    sky: [0.58, 0.56, 0.76], seed: 73, light: SHAFT,
    lanterns: [{ x: 96, top: 16, at: 220 }],
    furnaces: [],
    lights: () => windowLights([[320, 150, 150, 1.3], [538, 180, 90, 0.8]]),
    paint({ rect, room, tick, kit }) {
      const openings = [{ x: 290, y: -140, w: 60, h: 420, mullion: true, transoms: true }, { x: 520, y: 120, w: 36, h: 120 }];
      kit.pierced(rect, 8, 632, 0, 312, openings, NEAR, { z: 0.42 });
      for (const x of [432, 576]) blindArch(rect, kit, x, 96, 48, 190);
      for (const [x0, x1] of SHAFT_PIERS) pier(rect, x0, x1, 0, 312);
      shaftVoid(rect, 240, 0, 50, 16); shaftVoid(rect, 350, 0, 50, 16);
      // The bell ropes, down from the bells in the head, ending in tassels.
      for (const [x, end] of [[268, 150], [372, 120]]) {
        rope(rect, x, 0, end);
        rect(x - 1, end, 3, 6, BANNER.base, { z: 0.3 }); rect(x - 1, end + 6, 3, 2, GILT.base, { z: 0.3, e: 0.15 });
      }
      spireSolids(rect, room, this.lips, this.seed, kit, SHAFT_PIERS.map(([a, b]) => [a, b, 0, 312]));
    },
  },
  "bell-shaft-head": {
    sky: [0.60, 0.58, 0.78], seed: 79, light: SHAFT,
    lanterns: [{ x: 560, top: 16, at: 60 }],
    furnaces: [],
    lights: () => windowLights([[320, 150, 140, 1.2], [36, 186, 70, 0.8]]).concat([{ x: 320, y: 56, radius: 120, color: [0.95, 0.80, 0.50], intensity: 0.8, shadow: false }]),
    paint({ rect, room, tick, kit }) {
      const openings = [{ x: 290, y: 40, w: 60, h: 330, mullion: true }, { x: 16, y: 150, w: 40, h: 72 }];
      kit.pierced(rect, 8, 632, 0, 360, openings, NEAR, { z: 0.42 }); // down through the floor's opening
      glassPanes(rect, { ...openings[0], rows: kit.archSpans(60, 330) }, 79, 0.35, 0.26);
      const piers = [...SHAFT_PIERS, [112, 144]];
      for (const [x0, x1] of piers) pier(rect, x0, x1, 0, 320);
      shaftVoid(rect, 240, 320, 50, 40); shaftVoid(rect, 350, 320, 50, 40);
      // The bell frame: a gilded beam between the shaft's piers on stone corbels, its bells on it;
      // the two small bells' ropes run down the shaft into the foot.
      const fm = { z: 0.31 };
      for (const cx of [240, 388]) { rect(cx, 36, 12, 6, SPIRE_STONE.base, fm); rect(cx, 36, 12, 1, SPIRE_STONE.lip, fm); rect(cx + 2, 42, 8, 3, SPIRE_STONE.dark, fm); }
      giltBeam(rect, 240, 400, 26, 10, 0.31);
      rect(240, 26, 160, 1, GILT.light, { ...fm, e: 0.2 });
      for (const x of [250, 390]) for (let j = 0; j < 14; j++) rect(x + (x < 320 ? j : -j), 25 - j, 2, 1, GILT.dark, fm); // braces up to the vault
      const swing = Math.sin(tick * 0.02);
      for (const [x, w] of [[268, 22], [320, 32], [372, 22]]) { rect(x - 1, 36, 2, 4, GILT.dark, fm); bronzeBell(rect, x, 40, w, 0.31, swing * (w < 30 ? 1 : 0.5)); }
      for (const x of [268, 372]) rope(rect, x, 66, 360);
      spireSolids(rect, room, this.lips, this.seed, kit, piers.map(([a, b]) => [a, b, 0, 360]));
    },
  },
  "choir-landing": {
    sky: [0.60, 0.58, 0.78], seed: 83, light: LIGHT,
    lanterns: [{ x: 173, top: 18, at: 130 }, { x: 720, top: 18, at: 150 }],
    furnaces: [],
    gates: [2],
    lights(game) {
      const room = game.room, rest = game.resting ? 1 - game.resting.age / REST_TICKS : 0, lit = room.shrineState?.lit;
      const spread = lit ? Math.max(0, 1 - (room.shrineState.since ?? Infinity) / 60) : 0;
      return windowLights([[130, 120, 120, 1.0], [426, 110, 160, 1.3], [840, 120, 110, 1.0]]).concat([
        lit ? { x: 100, y: 210, radius: 80 + 30 * Math.max(rest, spread), color: CANDLE, intensity: 1.2 + 0.8 * Math.max(rest, spread), shadow: false }
          : { x: 100, y: 222, radius: 50, color: [0.62, 0.60, 0.86], intensity: 0.5, shadow: false },
        { x: 920, y: 220, radius: 70, color: COLD, intensity: 0.9, shadow: false },
      ]);
    },
    paint({ rect, room, tick, kit }) {
      const openings = [
        { x: 110, y: 60, w: 40, h: 110, mullion: true },
        { x: 380, y: 30, w: 92, h: 160, mullion: true, transoms: true },
        { x: 820, y: 70, w: 40, h: 100, mullion: true },
      ];
      kit.pierced(rect, 8, 952, 16, 272, openings, NEAR, { z: 0.42 });
      for (const [i, o] of openings.entries()) glassPanes(rect, { ...o, rows: kit.archSpans(o.w, o.h) }, 83 + i, 0.3);
      // The bracket ladder climbs between two piers to the archive's opening.
      const piers = [[196, 208], [336, 348]];
      for (const [x0, x1] of piers) pier(rect, x0, x1, 16, 272);
      organ(rect, 560, 120, 230, 150);
      for (const [a, b] of [[8, 240], [320, 640], [720, 952]]) giltBeam(rect, a, b, 16, 8, 0.4);
      shaftVoid(rect, 240, 0, 80, 24, [240, 9, 48]); shaftVoid(rect, 640, 0, 80, 24);
      kit.shrine(rect, 100, 272, tick, room.shrineState);
      spireSolids(rect, room, this.lips, this.seed, kit, piers.map(([a, b]) => [a, b, 16, 272]));
      // The slab's face: the open tracery of the undercroft beneath it, a pointed arcade.
      for (let x = 24; x < 940; x += 56) {
        const ax = x, aw = 40, ay = 292, ah = 60;
        kit.archSpans(aw, ah).forEach((sp, j) => { if (sp) rect(ax + sp[0], ay + j, sp[1] - sp[0], 1, [0.05, 0.05, 0.09], { z: 0.19, o: 1 }); });
        rect(ax + aw / 2 - 1, ay + 18, 2, ah - 18, SPIRE_STONE.base, { z: 0.189, o: 1 });
      }
      stalls(rect, 380, 540, 272);
      stalls(rect, 740, 880, 272);
      lectern(rect, 600, 272);
      giltDoor(rect, 920, 272, tick);
    },
  },
  "choir-archive": {
    sky: [0.60, 0.58, 0.78], seed: 89, light: LIGHT,
    lanterns: [{ x: 424, top: 18, at: 110 }, { x: 600, top: 18, at: 120 }],
    furnaces: [],
    lights: () => windowLights([[280, 120, 120, 1.1], [496, 110, 120, 1.1], [680, 120, 120, 1.1]]),
    paint({ rect, room, tick, kit }) {
      const openings = [{ x: 255, y: 50, w: 50, h: 150, mullion: true }, { x: 471, y: 40, w: 50, h: 140, mullion: true }, { x: 655, y: 50, w: 50, h: 150, mullion: true }];
      kit.pierced(rect, 160, 800, 16, 320, openings, NEAR, { z: 0.42 });
      for (const [i, o] of openings.entries()) glassPanes(rect, { ...o, rows: kit.archSpans(o.w, o.h) }, 89 + i, 0.3);
      // The presses stand on the floor between the windows and the openings; the west corner is the
      // carved saint's (confession-art.js).
      bookPress(rect, 326, 140, 52, 180, 2);
      bookPress(rect, 728, 120, 64, 200, 3);
      giltBeam(rect, 160, 800, 16, 8, 0.4);
      shaftVoid(rect, 240, 320, 80, 40); shaftVoid(rect, 640, 320, 80, 40);
      spireSolids(rect, room, this.lips, this.seed, kit, [[232, 240, 320, 360]]); // the opening's west side
      lectern(rect, 496, 272);
    },
  },
  "spire-trial": {
    gates: [1], // the way out is the belfry's own doorway in the west wall
    sky: [0.70, 0.68, 0.86], seed: 97, light: { ...LIGHT, ambient: [0.22, 0.21, 0.30], fogFocus: [0.5, 0.35] },
    lanterns: [],
    furnaces: [],
    lights: () => windowLights([[130, 240, 130, 1.3], [320, 236, 140, 1.4], [510, 240, 130, 1.3], [130, 90, 110, 1.0], [510, 90, 110, 1.0]]).concat([{ x: 320, y: 80, radius: 110, color: [0.95, 0.80, 0.50], intensity: 1.0, shadow: false }]),
    paint({ rect, room, tick, kit }) {
      // The open belfry, two storeys of it: tall arches onto the sky below the string course, the
      // upper storey's lights above it, their glass long broken but for a few panes in the heads.
      // The great bell hangs on straps from a beam set into both walls.
      const lower = [{ x: 80, y: 176, w: 100, h: 136 }, { x: 270, y: 168, w: 100, h: 144 }, { x: 460, y: 176, w: 100, h: 136 }];
      const upper = [{ x: 80, y: 40, w: 100, h: 100 }, { x: 282, y: 40, w: 76, h: 100 }, { x: 460, y: 40, w: 100, h: 100 }];
      kit.pierced(rect, 32, 608, 16, 312, [...lower, ...upper], NEAR, { z: 0.42 });
      for (const [i, o] of [...lower, ...upper].entries()) glassPanes(rect, { ...o, rows: kit.archSpans(o.w, o.h) }, 97 + i, 0.3, 0.2);
      // The string course between the storeys: the upper storey's floor line.
      const sm = { z: 0.415, o: 1 };
      // Wall-toned, above the galleries' row and stopping short of them, so it never reads as a ledge.
      for (let x = 92; x < 548; x += 12) rect(x, 147, 5, 4, NEAR_DARK, sm);
      rect(88, 142, 464, 5, NEAR, sm);
      rect(88, 144, 464, 1, GILT.dark, { ...sm, e: 0.06 });
      // Stone that Aurelia sounds shakes where it stands: the roof beam here, the galleries below.
      const keeper = room.actors?.find(a => a.kind === "aurelia"), tremor = aureliaTremor(keeper, tick);
      giltBeam(rect, 32, 608, 14 + (tremor.find(q => q.roof)?.dy ?? 0), 12, 0.32);
      // The headstock and straps.
      const bm = { z: 0.31 };
      for (const sx of [306, 331]) { rect(sx, 26, 3, 14, TIMBER.light, bm); rect(sx, 30, 3, 1, GILT.base, { ...bm, e: 0.15 }); rect(sx, 36, 3, 1, GILT.base, { ...bm, e: 0.15 }); }
      rect(298, 38, 44, 6, TIMBER.base, bm); rect(298, 38, 44, 1, TIMBER.light, bm); rect(298, 43, 44, 1, GILT.dark, bm);
      bronzeBell(rect, 320, 44, 64, 0.31, Math.sin(tick * 0.012) * 0.4 + (tremor.some(q => q.roof || q.bell) ? Math.sin(tick * 0.12) * 1.2 : 0));
      // Every gallery is corbelled out of the belfry's side walls.
      const shaken = tremor.filter(q => q.side);
      const stone = !shaken.length ? rect : (x, y, w, h, c, m) => {
        const q = w <= 48 && shaken.find(q => y >= q.y && y < q.y + 31 && (q.side < 0 ? x >= 32 && x + w <= 80 : x >= 560 && x + w <= 608));
        return q ? rect(x + q.dx, y + q.dy, w, h, c, m) : rect(x, y, w, h, c, m);
      };
      spireSolids(stone, room, this.lips, this.seed, kit, [[24, 32, 0, 312], [608, 616, 0, 312]]);
      // The way out, cut through the west wall: a dark passage lit violet from the choir.
      const m = { z: 0.185, o: 1 };
      for (let y = 268; y < 312; y++) {
        const k = y < 278 ? (y - 268) / 10 : 1, hw = Math.round(11 * Math.sqrt(k * (2 - k)));
        if (hw > 0) { rect(21 - hw, y, hw * 2, 1, [0.035, 0.03, 0.05], m); if (hw > 3 && y > 272) rect(24 - hw, y, hw * 2 - 6, 1, [0.32, 0.27, 0.50], { z: 0.186, e: 0.24 }); }
      }
    },
  },
};

export const SPIRE_ROOM_IDS = Object.keys(SPIRE_ROOMS);
