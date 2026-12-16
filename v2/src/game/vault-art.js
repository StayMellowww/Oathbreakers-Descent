// The Vault of Gilded Sorrow (the Greed wing, Milestone 4.6b), drawn in code against the locked
// Vault room studies (refs/locked/vault-*.png and their lock notes): deep indigo stone, black glassy
// obsidian, dull brass and narrow gold light, side-on. The rooms run through the quarry's pipeline
// (quarry-art.js paintQuarry): the layered backdrop (hub-backdrop.js recipes), a pierced back wall
// at the play depth, play solids, props, the Vessel, then near framing. Gold stays in coin and in
// thin shafts of light; brass is dull. Shared pieces come in as `kit` (no circular import).
//   Counting Hall       the counting floor of obsidian desks, scales and chained ledgers; the
//                       auditors' dais with the assay flue's hatch
//   Balance Bridge      the deck on piers over the chasm, broken under the great balance; the
//                       rest shrine and the Ledger Room's door on the west abutment
//   Ledger Room         the clerk's presses, desk and reading loft
//   Hoard Descent       the shaft down through spilled coin and broken strongboxes (two rooms)
//   Hoard Chamber       the vault at the bottom: the hanging treasury scale, strongbox doors,
//                       coin along the walls, the cracked vault leaking gold light
import { hash } from "./materials.js";
import { REST_TICKS } from "./practice.js";

// Vault stone: the hub's indigo, deeper and a little warmer than the Spire's, with a dull lip.
export const VAULT_STONE = {
  base: [0.16, 0.15, 0.28], light: [0.22, 0.21, 0.36], dark: [0.09, 0.085, 0.17],
  mortar: [0.06, 0.055, 0.12], lip: [0.56, 0.52, 0.66], lipShade: [0.32, 0.30, 0.46],
};
const BRASS = { base: [0.44, 0.33, 0.16], light: [0.74, 0.60, 0.32], dark: [0.20, 0.14, 0.07] };
const OBSIDIAN = { base: [0.05, 0.045, 0.08], sheen: [0.30, 0.28, 0.42], edge: [0.14, 0.13, 0.22] };
const COIN = { base: [0.70, 0.52, 0.20], light: [0.96, 0.80, 0.42], dark: [0.36, 0.24, 0.08] };
const NEAR = [0.14, 0.13, 0.24], NEAR_DARK = [0.09, 0.085, 0.16];
const TIMBER = { base: [0.15, 0.10, 0.09], dark: [0.08, 0.055, 0.05], light: [0.26, 0.18, 0.14] };
const IRON = [0.20, 0.19, 0.27], IRON_DARK = [0.10, 0.095, 0.15];
const GOLD_LIGHT = [1.0, 0.82, 0.48], CANDLE = [1.0, 0.70, 0.40], COLD = [0.70, 0.68, 0.92];

// ---- Materials and pieces ----------------------------------------------------------------------

// The Vault's play solids: coursed deep stone, a dull lip, a brass strap down every climbable face
// and an obsidian tread with brass corbels for every shelf.
function vaultSolids(rect, room, lips, seed, kit) {
  for (const [i, b] of kit.blocks(room).entries()) kit.masonry(rect, b, { lip: false, seed: seed * 31 + i, tone: VAULT_STONE, course: 8 });
  for (const lip of lips) {
    rect(lip.x, lip.y, lip.w, 2, VAULT_STONE.lip, { z: 0.2, o: 1, ny: -0.85 });
    rect(lip.x, lip.y + 2, lip.w, 1, VAULT_STONE.lipShade, { z: 0.2, o: 1, ny: -0.4 });
  }
  const m = { z: 0.19, o: 1 };
  for (const f of kit.faces(room)) {
    const x = f.side < 0 ? f.x + 1 : f.x - 3;
    rect(x, f.y + 3, 3, f.h - 4, BRASS.dark, m);
    rect(f.side < 0 ? x : x + 2, f.y + 3, 1, f.h - 4, BRASS.base, { ...m, nx: f.side * 0.7, e: 0.06 });
    for (let y = f.y + 10; y < f.y + f.h - 3; y += 16) rect(x, y, 3, 2, BRASS.light, { ...m, e: 0.12 });
  }
  for (const s of kit.shelfRuns(room)) {
    const sm = { z: 0.2, o: 1 };
    rect(s.x, s.y, s.w, 2, OBSIDIAN.sheen, { ...sm, ny: -0.85, e: 0.05 });
    rect(s.x, s.y + 2, s.w, 4, OBSIDIAN.base, sm);
    rect(s.x, s.y + 6, s.w, 1, BRASS.dark, sm);
  }
  kit.stairRubble(rect, room);
  kit.supportShelves(rect, room, (r, x, top, bottom) => kit.chain(r, x, top > 8 ? top - 7 : top, bottom));
}

// A heap of tarnished coin on a floor from x0 to x1, its crown `h` px high: rows of coin edges,
// lit on top, with a few coins standing on edge and loose ones at the foot.
function coinHeap(rect, x0, x1, feet, h, seed, z = 0.26) {
  const m = { z }, w = x1 - x0;
  for (let x = x0; x < x1; x++) {
    const k = (x - x0) / w, top = Math.round(h * Math.sin(Math.PI * k) ** 0.8 * (0.85 + 0.15 * hash(seed, x >> 2)));
    if (top <= 0) continue;
    rect(x, feet - top, 1, top, (x + seed) % 4 ? COIN.base : COIN.dark, m);
    rect(x, feet - top, 1, 2, COIN.light, { ...m, e: 0.22 });
    for (let y = feet - top + 3; y < feet - 1; y += 3) {
      const g = hash(x >> 1, y, seed);
      if (g > 0.7) rect(x, y, 1, 1, COIN.light, { ...m, e: 0.14 });
      else if (g < 0.25) rect(x, y, 1, 1, COIN.dark, m);
    }
  }
  for (let i = 0; i < w / 12; i++) {
    const x = x0 + Math.floor(hash(seed, i, 7) * w);
    rect(x, feet - 2, 2, 2, COIN.base, m); rect(x, feet - 2, 2, 1, COIN.light, { ...m, e: 0.15 });
  }
}

// An obsidian counting desk on a floor: a black slab on two plinth legs, brass-edged, with coin
// stacks and a small balance on its top.
function desk(rect, x, feet, w, seed) {
  const m = { z: 0.3 }, top = feet - 28;
  rect(x, top, w, 4, OBSIDIAN.base, m);
  rect(x, top, w, 1, OBSIDIAN.sheen, { ...m, e: 0.05 });
  rect(x, top + 4, w, 1, BRASS.base, { ...m, e: 0.06 });
  rect(x, top + 1, w, 1, OBSIDIAN.edge, m);
  for (const lx of [x + 3, x + w - 9]) { rect(lx, top + 5, 6, 23, OBSIDIAN.base, m); rect(lx, top + 5, 1, 23, OBSIDIAN.sheen, { ...m, e: 0.03 }); }
  for (let i = 0; i < 3; i++) {
    const cx = x + 8 + Math.floor(hash(seed, i) * (w - 24)), ch = 2 + Math.floor(hash(seed, i, 2) * 6);
    for (let j = 0; j < ch; j++) rect(cx, top - 1 - j, 4, 1, j % 2 ? COIN.dark : COIN.base, m);
    rect(cx, top - ch, 4, 1, COIN.light, { ...m, e: 0.12 });
  }
  scales(rect, x + w - 16, top, 14, 0.29);
}

// A small brass balance standing on a surface at (x, feet), `w` across its beam.
function scales(rect, x, feet, w, z = 0.29, tilt = 0) {
  const m = { z }, h = Math.round(w * 0.9);
  rect(x - 3, feet - 2, 6, 2, BRASS.dark, m);
  rect(x, feet - h, 1, h - 2, BRASS.base, { ...m, e: 0.06 });
  for (let i = -w / 2; i <= w / 2; i++) rect(x + i, feet - h + Math.round(i * tilt), 1, 1, BRASS.light, { ...m, e: 0.1 });
  for (const s of [-1, 1]) {
    const px = x + s * w / 2, py = feet - h + Math.round(s * w / 2 * tilt);
    rect(px, py, 1, 5, BRASS.dark, m);
    rect(px - 3, py + 5, 7, 1, BRASS.base, { ...m, e: 0.08 });
  }
}

// A brass chandelier hung on a chain from y0: a ring of candle cups.
function chandelier(rect, kit, x, y0, y, tick) {
  kit.chain(rect, x, y0, y);
  const m = { z: 0.3 };
  rect(x - 22, y, 45, 2, BRASS.base, { ...m, e: 0.08 });
  rect(x - 16, y + 2, 33, 2, BRASS.dark, m);
  rect(x - 8, y + 4, 17, 2, BRASS.base, { ...m, e: 0.06 });
  rect(x - 2, y + 6, 5, 4, BRASS.light, { ...m, e: 0.1 });
  for (const dx of [-21, -14, -7, 0, 7, 14, 21]) {
    rect(x + dx - 1, y - 3, 3, 3, BRASS.dark, m);
    const f = 0.6 + 0.3 * Math.sin(tick * 0.2 + dx);
    rect(x + dx, y - 6, 1, 3, CANDLE, { ...m, e: f });
  }
}

// A lectern with a ledger chained to it.
function chainedLedger(rect, x, feet) {
  const m = { z: 0.27 };
  rect(x - 5, feet - 3, 10, 3, OBSIDIAN.base, m);
  rect(x - 1, feet - 26, 3, 23, OBSIDIAN.edge, m);
  rect(x - 9, feet - 30, 18, 4, TIMBER.base, m);
  rect(x - 8, feet - 33, 16, 3, [0.62, 0.56, 0.46], m);
  rect(x, feet - 33, 1, 3, TIMBER.dark, m);
  for (let i = 0; i < 9; i++) rect(x + 8 + (i >> 1), feet - 28 + i * 2, 1, 1, IRON, m);
}

// A crack in the vault's ceiling leaking gold light: a short broken seam in the masonry at (x, y),
// and under it a narrow shaft of slow-falling gold motes down to a lit patch on the floor.
function goldCrack(rect, x, y, feet, tick, seed) {
  const m = { z: 0.39 };
  for (let k = -6; k <= 6; k++) {
    const dy = Math.round(2 * hash(seed, k)) - (Math.abs(k) < 3 ? 0 : 1);
    rect(x + k, y + dy, 1, Math.abs(k) < 3 ? 3 : 2, VAULT_STONE.mortar, m);
    if (Math.abs(k) < 5) rect(x + k, y + dy + 1, 1, 1, GOLD_LIGHT, { ...m, e: 0.9 - Math.abs(k) * 0.12 });
  }
  // The shaft itself: a dithered wedge of faint gold, widening as it falls (the room's lights add
  // the glow along it).
  for (let j = 4; y + j < feet; j++) {
    const f = j / (feet - y), half = 2 + Math.floor(f * 5);
    for (let k = -half; k <= half; k++) {
      const edge = Math.abs(k) / (half + 1);
      if (hash(x + k, y + j, seed) < 0.5 * (1 - edge) * (1 - 0.5 * f)) rect(x + k, y + j, 1, 1, GOLD_LIGHT, { z: 0.36, e: (0.22 - 0.1 * f) * (1 - edge) });
    }
  }
  for (let i = 0; i < 18; i++) {
    const span = feet - y - 6, fall = (tick * 0.35 + hash(seed, i) * span) % span;
    const mx = x - 2 + Math.floor(hash(i, seed, 3) * 5) + Math.round(Math.sin((tick + i * 40) * 0.03));
    rect(mx, y + 4 + Math.floor(fall), 1, 1, GOLD_LIGHT, { z: 0.35, e: 0.5 * (1 - fall / span) + 0.25 });
  }
  for (let k = -8; k <= 8; k++) rect(x + k, feet - 1, 1, 1, COIN.light, { z: 0.25, e: 0.35 * (1 - Math.abs(k) / 9) });
}

// Dark ivy and roots trailing over a rim from x0 to x1 at y: deep indigo-green, never bright.
const IVY = [[0.07, 0.10, 0.10], [0.10, 0.14, 0.12], [0.05, 0.07, 0.08]];
function ivy(rect, x0, x1, y, maxLen, seed, z = 0.36) {
  for (let x = x0; x < x1; x += 3) {
    if (hash(seed, x) < 0.35) continue;
    const len = Math.floor(maxLen * (0.25 + 0.75 * hash(x, seed, 5)));
    let cx = x;
    for (let j = 0; j < len; j++) {
      if (hash(seed, x, j) > 0.85) cx += hash(j, x) > 0.5 ? 1 : -1;
      rect(cx, y + j, 1, 1, IVY[(x + j) % 3], { z });
      if (j % 4 === 1 && hash(x, j, seed) > 0.4) rect(cx + (j % 8 < 4 ? 1 : -2), y + j, 2, 2, IVY[1], { z });
    }
  }
}

// A vault door in a wall: squat, brass-faced, with a round dial, rivets and a bolt bar.
function vaultDoor(rect, x, feet, w, h, z = 0.4) {
  const m = { z }, top = feet - h, cx = x + w / 2, cy = top + h / 2;
  rect(x - 3, top - 3, w + 6, h + 3, VAULT_STONE.lipShade, m);
  rect(x, top, w, h, BRASS.dark, m);
  rect(x + 2, top + 2, w - 4, h - 4, BRASS.base, { ...m, e: 0.04 });
  for (let rx = x + 4; rx < x + w - 3; rx += 6) for (const ry of [top + 4, feet - 6]) rect(rx, ry, 2, 2, BRASS.light, { ...m, e: 0.08 });
  for (let y = -9; y <= 9; y++) {
    const hw = Math.round(Math.sqrt(81 - y * y));
    rect(cx - hw, cy + y, hw * 2, 1, y < -6 || y > 6 ? BRASS.light : BRASS.dark, { ...m, e: 0.05 });
  }
  rect(cx - 3, cy - 3, 6, 6, BRASS.light, { ...m, e: 0.1 });
  for (const a of [0, 1.57, 3.14, 4.71]) rect(Math.round(cx + Math.cos(a) * 7), Math.round(cy + Math.sin(a) * 7), 2, 2, BRASS.light, m);
  rect(x + w - 2, cy - 2, 10, 4, IRON_DARK, m); rect(x + w - 2, cy - 2, 10, 1, IRON, m);
}

// An iron-bound strongbox at (x, feet): oak, brass corners and a lock plate; `open` leaves the lid up.
function strongbox(rect, x, feet, w, h, open = false, z = 0.27) {
  const m = { z }, top = feet - h;
  rect(x, top, w, h, TIMBER.base, m);
  rect(x, top, w, 1, TIMBER.light, m);
  for (const bx of [x + 3, x + w - 5]) rect(bx, top, 2, h, IRON_DARK, m);
  rect(x, top + 3, w, 1, IRON, m);
  for (const [cx, cy] of [[x, top], [x + w - 3, top], [x, feet - 3], [x + w - 3, feet - 3]]) rect(cx, cy, 3, 3, BRASS.base, { ...m, e: 0.06 });
  rect(x + w / 2 - 2, top + 5, 4, 4, BRASS.base, { ...m, e: 0.08 });
  rect(x + w / 2 - 1, top + 6, 1, 2, NEAR_DARK, m);
  if (open) { rect(x - 2, top - 10, w + 2, 3, TIMBER.base, m); rect(x + 2, top - 3, w - 4, 3, COIN.base, { ...m, e: 0.12 }); }
}

// A black obsidian plinth on a floor, glassy on its lit edge.
function plinth(rect, x, feet, w, h, z = 0.3) {
  const m = { z };
  rect(x, feet - h, w, h, OBSIDIAN.base, m);
  rect(x, feet - h, 1, h, OBSIDIAN.sheen, { ...m, e: 0.04 });
  rect(x + 2, feet - h + 4, 1, h - 8, OBSIDIAN.edge, m);
  rect(x - 2, feet - h - 2, w + 4, 2, BRASS.base, { ...m, e: 0.06 });
  rect(x - 2, feet - 3, w + 4, 3, OBSIDIAN.edge, m);
}

// A tall ledger press against a wall: a timber case of shelves of bound ledgers, brass-bound.
function ledgerPress(rect, x, y, w, h, seed) {
  const m = { z: 0.37 };
  rect(x, y, w, h, TIMBER.dark, m);
  rect(x - 2, y - 4, w + 4, 4, TIMBER.light, m);
  rect(x - 2, y - 5, w + 4, 1, BRASS.base, { ...m, e: 0.06 });
  for (let sy = y + 4; sy < y + h - 6; sy += 16) {
    rect(x, sy + 12, w, 2, TIMBER.base, m);
    for (let bx = x + 2; bx < x + w - 4;) {
      const bw = 3 + Math.floor(hash(seed, bx, sy) * 3), bh = 9 + Math.floor(hash(sy, bx, seed) * 3);
      const c = [[0.30, 0.12, 0.10], [0.16, 0.14, 0.24], [0.34, 0.28, 0.18], [0.12, 0.10, 0.10]][Math.floor(hash(bx, sy) * 4)];
      rect(bx, sy + 12 - bh, bw, bh, c, m);
      rect(bx, sy + 14 - bh, bw, 1, BRASS.dark, m);
      bx += bw + 1;
    }
  }
  for (const sx of [x, x + w - 3]) rect(sx, y, 3, h, TIMBER.base, m);
}

// The assay flue's hatch at a door: a round iron door in a brass ring, set in the wall. Barred, an
// iron bar lies across it in its staples; open, the leaf stands ajar on a dark flue.
export function flueHatch(rect, d, barred) {
  const m = { z: 0.25 }, cx = d.x, cy = d.feet - 20, R = 18;
  for (let y = -R - 3; y <= R + 3; y++) {
    const hw = Math.round(Math.sqrt(Math.max(0, (R + 3) ** 2 - y * y)));
    rect(cx - hw, cy + y, hw * 2, 1, BRASS.dark, m);
  }
  for (let y = -R; y <= R; y++) {
    const hw = Math.round(Math.sqrt(Math.max(0, R * R - y * y)));
    rect(cx - hw, cy + y, hw * 2, 1, barred ? IRON : NEAR_DARK, m);
    if (!barred && hw > 3) rect(cx - hw, cy + y, 4, 1, IRON, m);                 // the leaf, swung back
    rect(cx - hw, cy + y, 1, 1, BRASS.light, { ...m, e: 0.12 });
  }
  for (const hy of [cy - 10, cy + 7]) { rect(cx - R - 4, hy, 14, 3, IRON, m); rect(cx - R - 4, hy, 14, 1, BRASS.light, { ...m, e: 0.06 }); } // hinge straps
  for (let y = -8; y <= 8; y++) rect(cx - 7, cy + y, 14, 1, NEAR_DARK, m);                 // soot on the leaf
  rect(cx + R - 9, cy - 5, 4, 10, BRASS.light, { ...m, e: 0.12 }); rect(cx + R - 11, cy - 1, 8, 2, BRASS.light, { ...m, e: 0.12 }); // the handle
  if (barred) {
    for (let k = -12; k <= 12; k += 8) rect(cx + k - 1, cy - 1, 2, 2, BRASS.base, { ...m, e: 0.06 }); // rivets
    rect(cx - R - 6, cy + 4, R * 2 + 12, 4, IRON_DARK, m);                           // the bar
    rect(cx - R - 6, cy + 4, R * 2 + 12, 1, IRON, m);
    for (const sx of [cx - R - 5, cx + R + 2]) rect(sx, cy + 2, 3, 8, BRASS.base, { ...m, e: 0.06 });
  } else for (let j = 0; j < 3; j++) rect(cx - 8 + j * 6, cy - 2 + j * 4, 3, 1, COLD, { ...m, e: 0.2 });
  rect(cx - 14, d.feet - 2, 28, 2, VAULT_STONE.lipShade, m);
}

// A narrow window: a tall slit with a pointed head, lit gold from beyond.
const slits = list => list.map(([x, y, w, h]) => ({ x, y, w, h, glow: [0.62, 0.44, 0.20], glowE: 0.32 }));

// ---- Rooms ---------------------------------------------------------------------------------------

const LIGHT = {
  ambient: [0.17, 0.16, 0.26], fogTop: [0.46, 0.42, 0.58], fogBottom: [0.20, 0.18, 0.30],
  fogCentre: [0.84, 0.78, 0.80], fogFocus: [0.5, 0.42], fogStrength: 0.85,
  shaft: [0.9, 0.62, 16, 0.16], mist: 0.5, bloom: 0.9, bloomThreshold: 0.74,
};
const SHAFT = { ...LIGHT, ambient: [0.15, 0.14, 0.23], fogTop: [0.38, 0.35, 0.50] };
const glow = list => list.map(([x, y, r = 100, k = 1.0, c = GOLD_LIGHT]) => ({ x, y, radius: r, color: c, intensity: k, shadow: false }));
function shrineLight(game, x, feet) {
  const room = game.room, rest = game.resting ? 1 - game.resting.age / REST_TICKS : 0, lit = room.shrineState?.lit;
  const spread = lit ? Math.max(0, 1 - (room.shrineState.since ?? Infinity) / 60) : 0;
  return lit ? { x, y: feet - 62, radius: 80 + 30 * Math.max(rest, spread), color: CANDLE, intensity: 1.2 + 0.8 * Math.max(rest, spread), shadow: false }
    : { x, y: feet - 50, radius: 50, color: [0.62, 0.60, 0.86], intensity: 0.5, shadow: false };
}

export const VAULT_ROOMS = {
  "counting-hall": {
    sky: [0.40, 0.36, 0.50], seed: 41, light: LIGHT,
    lanterns: [], furnaces: [],
    lights: () => glow([[440, 150, 170, 1.2, [0.86, 0.80, 0.84]], [136, 140, 80, 0.7], [600, 130, 80, 0.7],
      [240, 150, 90, 1.0, CANDLE], [660, 150, 90, 1.0, CANDLE], [200, 250, 60, 0.6, CANDLE], [560, 250, 60, 0.6, CANDLE], [836, 188, 50, 0.5, COLD]]),
    paint({ rect, room, tick, kit }) {
      // The back wall: four narrow lancets throwing thin gold light, and one great arch broken open
      // onto the sunken treasury beyond.
      // Two lancets still lit from beyond, two blinded with masonry; the great arch broken open.
      const openings = [...slits([[128, 70, 16, 130], [596, 56, 20, 150]]), { x: 380, y: 56, w: 120, h: 232 }];
      kit.pierced(rect, 8, 952, 16, 288, openings, NEAR, { z: 0.42 });
      for (const [x, y, w, h] of [[256, 76, 24, 124], [700, 76, 24, 124]]) {
        rect(x - 2, y - 2, w + 4, h + 2, VAULT_STONE.lipShade, { z: 0.414 });
        rect(x, y, w, h, NEAR_DARK, { z: 0.413 });
        // A tablet of accounts: a brass frame, ruled lines of tally marks, chained at its foot.
        const tm = { z: 0.412 };
        rect(x + 1, y + 2, w - 2, 2, BRASS.base, { ...tm, e: 0.06 }); rect(x + 1, y + h - 4, w - 2, 2, BRASS.base, { ...tm, e: 0.06 });
        for (const sx of [x + 1, x + w - 3]) rect(sx, y + 2, 2, h - 4, BRASS.base, { ...tm, e: 0.05 });
        for (let by = y + 12; by < y + h - 10; by += 9) {
          rect(x + 4, by + 3, w - 8, 1, COIN.dark, tm);
          for (let bx = x + 5; bx < x + w - 5; bx += 3) if (hash(bx, by, x) > 0.3) rect(bx, by, 1, 3, COIN.base, { ...tm, e: 0.08 });
        }
        for (let cy = y + h; cy < y + h + 40; cy += 3) rect(x + w / 2, cy, 1, 2, IRON, tm);
      }
      ivy(rect, 380, 500, 56, 40, 41);
      for (let x = 8; x < 952; x += 120) if (x < 360 || x > 520) { rect(x + 52, 16, 8, 272, NEAR_DARK, { z: 0.415 }); rect(x + 52, 16, 1, 272, VAULT_STONE.light, { z: 0.414, e: 0.03 }); }
      rect(8, 16, 944, 6, BRASS.dark, { z: 0.31 }); rect(8, 21, 944, 1, BRASS.base, { z: 0.31, e: 0.05 });
      chandelier(rect, kit, 240, 22, 140, tick); chandelier(rect, kit, 660, 22, 140, tick);
      vaultSolids(rect, room, this.lips, this.seed, kit);
      for (const [x, w, s] of [[160, 72, 1], [300, 64, 2], [520, 72, 3], [640, 64, 4]]) desk(rect, x, 288, w, s);
      for (const x of [96, 368, 512, 720]) chainedLedger(rect, x, 288);
      coinHeap(rect, 236, 298, 288, 14, 5); coinHeap(rect, 596, 640, 288, 12, 6); coinHeap(rect, 400, 470, 288, 18, 7);
      for (const [x, n] of [[146, 9], [152, 5], [290, 7], [504, 11], [712, 6]]) for (let j = 0; j < n; j++) rect(x, 287 - j * 2, 5, 2, j % 2 ? COIN.base : COIN.light, { z: 0.29, e: j % 2 ? 0 : 0.1 });
      // The dais: a brass rail along its lip, the auditors' strongboxes, the flue's hatch.
      for (let x = 780; x < 952; x += 10) rect(x, 192, 2, 16, BRASS.dark, { z: 0.31 });
      rect(776, 190, 176, 2, BRASS.base, { z: 0.31, e: 0.06 });
      strongbox(rect, 880, 208, 22, 16, true, 0.31);
    },
  },
  "balance-bridge": {
    sky: [0.38, 0.34, 0.48], seed: 43, light: LIGHT,
    lanterns: [{ x: 60, top: 16, at: 120 }], furnaces: [],
    gates: [],
    lights(game) {
      return glow([[480, 120, 200, 1.3, [0.86, 0.80, 0.84]], [300, 140, 120, 0.8], [660, 140, 120, 0.8], [484, 76, 70, 0.7]]).concat(shrineLight(game, 100, 208));
    },
    paint({ rect, room, tick, kit }) {
      // Great broken arches over the chasm onto the treasury's depths.
      const openings = [{ x: 260, y: 40, w: 150, h: 300 }, { x: 560, y: 40, w: 150, h: 300 }];
      kit.pierced(rect, 8, 952, 16, 344, openings, NEAR, { z: 0.42 });
      ivy(rect, 260, 410, 40, 50, 43); ivy(rect, 560, 710, 40, 50, 44);
      // Under each span, an arched spandrel from abutment to break pier: the deck stands on stone,
      // and the arches open onto the depths below.
      kit.pierced(rect, 240, 440, 224, 344, [{ x: 258, y: 246, w: 164, h: 98 }], VAULT_STONE.base, { z: 0.205 });
      kit.pierced(rect, 528, 720, 224, 344, [{ x: 546, y: 246, w: 156, h: 98 }], VAULT_STONE.base, { z: 0.205 });
      for (const [a, b] of [[240, 440], [528, 720]]) { rect(a, 224, b - a, 2, VAULT_STONE.dark, { z: 0.204 }); ivy(rect, a + 20, b - 20, 226, 24, a); }
      // The great balance: its post stands on the chasm floor in the deck's break, the beam high
      // above the deck, the pans hanging on chains well clear of it.
      const bm = { z: 0.3 }, tilt = 0.06 * Math.sin(tick * 0.01);
      rect(479, 80, 10, 264, BRASS.dark, bm); rect(479, 80, 2, 264, BRASS.base, { ...bm, e: 0.06 });
      rect(472, 336, 24, 8, BRASS.base, bm);
      rect(476, 70, 16, 12, BRASS.base, { ...bm, e: 0.08 });
      for (let i = -128; i <= 128; i++) rect(484 + i, 78 + Math.round(i * tilt), 1, 3, i % 16 ? BRASS.base : BRASS.light, { ...bm, e: 0.06 });
      for (const s of [-1, 1]) {
        const px = 484 + s * 124, py = 81 + Math.round(s * 124 * tilt);
        for (const dx of [-10, 10]) for (let y = py; y < py + 64; y += 3) rect(px + Math.round(dx * (y - py) / 64), y, 1, 2, IRON, bm);
        rect(px - 16, py + 64, 33, 3, BRASS.base, { ...bm, e: 0.08 });
        rect(px - 13, py + 67, 27, 3, BRASS.dark, bm);
        if (s < 0) coinHeap(rect, px - 12, px + 12, py + 64, 5, 9, 0.299);
      }
      vaultSolids(rect, room, this.lips, this.seed, kit);
      // The deck's brass handrail, sagging between posts, broken at the gap.
      for (const [a, b] of [[240, 464], [504, 720]]) {
        for (let x = a + 4; x < b; x += 28) rect(x, 192, 2, 16, BRASS.dark, { z: 0.31 });
        for (let x = a; x < b; x++) rect(x, 192 + Math.round(2 * Math.sin(((x - a) % 28) / 28 * Math.PI)), 1, 1, BRASS.base, { z: 0.31, e: 0.05 });
      }
      kit.shrine(rect, 100, 208, tick, room.shrineState);
      // The Ledger Room's door: a low timber door in the abutment's wall.
      const dm = { z: 0.24 };
      rect(150, 164, 28, 44, TIMBER.base, dm); rect(150, 164, 28, 2, BRASS.base, { ...dm, e: 0.06 });
      rect(148, 162, 32, 2, VAULT_STONE.lipShade, dm); rect(170, 186, 3, 3, BRASS.light, { ...dm, e: 0.1 });
      coinHeap(rect, 30, 70, 208, 4, 11);
    },
  },
  "ledger-room": {
    sky: [0.36, 0.33, 0.46], seed: 47, light: LIGHT,
    lanterns: [{ x: 400, top: 16, at: 120 }], furnaces: [],
    lights: () => glow([[480, 140, 110, 1.0], [210, 180, 70, 0.8, CANDLE]]),
    paint({ rect, room, tick, kit }) {
      kit.pierced(rect, 8, 632, 16, 288, [{ x: 360, y: 60, w: 130, h: 200 }], NEAR, { z: 0.42 });
      ivy(rect, 360, 490, 60, 44, 47);
      ledgerPress(rect, 40, 120, 56, 168, 1); ledgerPress(rect, 560, 100, 64, 188, 2);
      vaultSolids(rect, room, this.lips, this.seed, kit);
      // The clerk's desk and stool, a candle, the counting tray.
      const m = { z: 0.28 };
      rect(180, 262, 60, 4, TIMBER.light, m); rect(184, 266, 4, 22, TIMBER.base, m); rect(232, 266, 4, 22, TIMBER.base, m);
      rect(196, 250, 26, 12, [0.62, 0.56, 0.46], m); rect(208, 250, 1, 12, TIMBER.dark, m);
      rect(226, 254, 2, 8, [0.90, 0.86, 0.74], m); rect(226, 251, 2, 3, CANDLE, { ...m, e: 0.7 });
      rect(250, 276, 14, 3, TIMBER.light, m); rect(255, 279, 3, 9, TIMBER.base, m);
      for (let i = 0; i < 4; i++) strongbox(rect, 300 + i * 2, 288 - i * 0, 18, 12, false, 0.29 - i * 0.001);
      coinHeap(rect, 330, 352, 288, 3, 12);
    },
  },
  "hoard-descent": {
    sky: [0.34, 0.31, 0.46], seed: 53, light: SHAFT,
    lanterns: [], furnaces: [],
    lights: () => glow([[460, 40, 160, 1.3], [300, 180, 90, 0.6]]),
    paint({ rect, room, tick, kit }) {
      kit.pierced(rect, 8, 632, 16, 360, [{ x: 384, y: 20, w: 160, h: 340 }], NEAR, { z: 0.42 });
      ivy(rect, 384, 544, 20, 60, 53);
      kit.chain(rect, 400, 16, 150);
      rect(395, 150, 11, 12, BRASS.dark, { z: 0.3 }); rect(395, 150, 11, 2, BRASS.base, { z: 0.3, e: 0.06 }); rect(398, 154, 5, 5, BRASS.base, { z: 0.3 }); // a counterweight
      vaultSolids(rect, room, this.lips, this.seed, kit);
      coinHeap(rect, 196, 300, 264, 22, 21); coinHeap(rect, 290, 368, 264, 14, 23);
      for (let k = 0; k < 14; k++) rect(368 + Math.floor(hash(k, 53) * 6), 266 + k * 6, 2, 2, COIN.light, { z: 0.26, e: 0.15 }); // coin spilling down
      strongbox(rect, 60, 208, 24, 16, true); strongbox(rect, 120, 208, 20, 14); strongbox(rect, 150, 208, 18, 12, true);
      // A toppled column lying across the coin, its capital broken off beside it.
      rect(220, 252, 56, 10, OBSIDIAN.base, { z: 0.27 }); rect(220, 252, 56, 1, OBSIDIAN.sheen, { z: 0.27, e: 0.04 });
      for (let x = 224; x < 276; x += 6) rect(x, 254, 1, 7, OBSIDIAN.edge, { z: 0.27 });
      rect(282, 254, 12, 8, BRASS.dark, { z: 0.27 }); rect(282, 254, 12, 1, BRASS.base, { z: 0.27, e: 0.06 });
      coinHeap(rect, 568, 632, 272, 12, 22);
    },
  },
  "hoard-descent-foot": {
    sky: [0.34, 0.31, 0.46], seed: 59, light: SHAFT,
    lanterns: [], furnaces: [],
    lights: () => glow([[440, 0, 160, 1.2], [140, 220, 110, 0.7], [600, 280, 80, 0.6, COLD], [468, 120, 90, 0.8], [468, 260, 90, 0.7]]),
    paint({ rect, room, tick, kit }) {
      kit.pierced(rect, 8, 632, 0, 320, [{ x: 240, y: 60, w: 120, h: 220 }], NEAR, { z: 0.42 });
      ivy(rect, 240, 360, 60, 40, 59);
      vaultSolids(rect, room, this.lips, this.seed, kit);
      // The strongbox stack: the climbed column drawn as iron-bound boxes piled to the bracket.
      for (let y = 320, i = 0; y > 32; i++) {
        const h = 22 + Math.floor(hash(i, 59) * 14), top = Math.max(32, y - h);
        const inset = Math.floor(hash(i, 3) * 5), sm = { z: 0.195 }, bh = y - top;
        rect(432 + inset, top, 72 - inset * 2, bh, i % 2 ? TIMBER.base : BRASS.dark, sm);
        rect(432 + inset, top, 72 - inset * 2, 2, BRASS.light, { ...sm, e: 0.1 });
        rect(432 + inset, y - 2, 72 - inset * 2, 2, IRON_DARK, sm);
        for (const bx of [436 + inset, 496 - inset]) rect(bx, top + 2, 3, bh - 4, IRON, sm);
        if (i % 3 === 0) { rect(462, top + bh / 2 - 4, 9, 9, BRASS.base, { ...sm, e: 0.06 }); rect(466, top + bh / 2 - 1, 2, 2, NEAR_DARK, sm); }
        else rect(464, top + 5, 5, 4, BRASS.base, { ...sm, e: 0.06 });
        y = top;
      }
      coinHeap(rect, 8, 44, 264, 14, 31); coinHeap(rect, 200, 232, 264, 6, 35); coinHeap(rect, 240, 430, 320, 20, 32); coinHeap(rect, 504, 632, 320, 16, 33);
      strongbox(rect, 300, 320, 22, 14, true); strongbox(rect, 372, 320, 26, 16, true);
      coinHeap(rect, 436, 500, 32, 8, 34, 0.19);
    },
  },
  "hoard-chamber": {
    sky: [0.36, 0.32, 0.46], seed: 61, light: { ...LIGHT, ambient: [0.18, 0.16, 0.26], fogFocus: [0.5, 0.35] },
    lanterns: [], furnaces: [],
    lights: () => glow([[320, 80, 150, 1.0], ...[212, 428].flatMap(x => [[x, 300, 46, 1.0], [x, 240, 36, 0.7], [x, 170, 36, 0.7], [x, 100, 36, 0.7], [x, 44, 40, 0.9]]), [300, 50, 40, 0.8],
      [130, 200, 120, 1.0, [0.86, 0.80, 0.84]], [510, 200, 120, 1.0, [0.86, 0.80, 0.84]]]),
    paint({ rect, room, tick, kit }) {
      // The vault: two broken windows onto the depths, strongbox doors in the back wall, the cracked
      // vault leaking narrow gold light, the great scale hung from chains at the middle.
      kit.pierced(rect, 32, 608, 16, 312, [{ x: 80, y: 120, w: 100, h: 160 }, { x: 460, y: 120, w: 100, h: 160 }], NEAR, { z: 0.42 });
      for (const x of [238, 360]) vaultDoor(rect, x, 312, 44, 48);
      ivy(rect, 80, 180, 120, 40, 61); ivy(rect, 460, 560, 120, 40, 62);
      for (const [x, s] of [[212, 1], [428, 2], [300, 3]]) goldCrack(rect, x, 36, s === 3 ? 96 : 312, tick, s);
      vaultSolids(rect, room, this.lips, this.seed, kit);
      for (const x of [300, 340]) kit.chain(rect, x, 16, 90);
      const bm = { z: 0.3 };
      rect(316, 88, 8, 10, BRASS.base, { ...bm, e: 0.08 });
      for (let i = -70; i <= 70; i++) rect(320 + i, 96, 1, 3, i % 14 ? BRASS.base : BRASS.light, { ...bm, e: 0.06 });
      for (const s of [-1, 1]) {
        const px = 320 + s * 68;
        for (const dx of [-8, 8]) for (let y = 99; y < 140; y += 3) rect(px + Math.round(dx * (y - 99) / 41), y, 1, 2, IRON, bm);
        rect(px - 13, 140, 27, 3, BRASS.base, { ...bm, e: 0.08 }); rect(px - 10, 143, 21, 3, BRASS.dark, bm);
        if (s > 0) coinHeap(rect, px - 10, px + 10, 140, 6, 41, 0.299);
      }
      coinHeap(rect, 150, 236, 312, 24, 43); coinHeap(rect, 404, 492, 312, 24, 44);
      coinHeap(rect, 70, 154, 312, 36, 47, 0.19); coinHeap(rect, 486, 570, 312, 36, 48, 0.19);    // over the mounds
      coinHeap(rect, 40, 90, 248, 5, 45); coinHeap(rect, 550, 600, 248, 5, 46);
      for (const x of [36, 548]) for (let k = 0; k < 3; k++) rect(x + 8 + k * 20, 255, 4, 8, BRASS.dark, { z: 0.21 }); // the ledges' corbels
    },
  },
};
