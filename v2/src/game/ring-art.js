// Reliquary Ring crossing, drawn in code against refs/locked/ring-crossing.png and the cathedral
// anchor: pale distance, layered indigo masonry, dark framing and warm lantern focal points.
// Layers, back to front: sky (z 1), far spires (0.9), mid arcade (0.66), near walls (0.42), water,
// play solids (0.2, occluding), props, the Vessel (0.15) and dark foreground framing (0.02).
// Returns the room's lighting record for the renderer.
import { RELICS, heroLight } from "./armory.js";
import {
  arch, archSpans, banner, candle, chain, flora, hangingLantern, hash, IRON, lantern, masonry, slab, spire, STONE,
  swingLantern,
} from "./materials.js";
import { door, waterArcade, waterShrine } from "./hub-art.js";
import { backdropBands, paintBackdrop } from "./hub-backdrop.js";
import {
  candleCluster, ceilingMasses, cobwebs, cracksAndChips, crystalClumps, faceMoss, foreFoliage, frostCrust,
  ash, cacheLayer, hangingMoss, motes, rubble, setDetailView, stainedGlass, wallCrack, wallIvy, waterFor,
} from "./hub-detail.js";
import { dressSolids, stairRubble, supportShelves, wallRelief } from "./hub-dressing.js";

const FAR = [0.34, 0.33, 0.52], MID = [0.25, 0.24, 0.40], NEAR = [0.15, 0.14, 0.25], NEAR_DARK = [0.10, 0.095, 0.17];
const FRAME = [0.035, 0.035, 0.06], WATER = [0.06, 0.07, 0.13];
const STATUE = [0.33, 0.37, 0.37], STATUE_DARK = [0.20, 0.23, 0.24];
const WARM = [1.0, 0.66, 0.32], TEAL = [0.30, 0.95, 0.88];
export const RING = { x: 300, y: 222, outer: 50, inner: 43, sockets: 7 };
// Socket glow for each sacrificed Relic, in RELICS order.
export const RELIC_GLOW = {
  censer: [1.0, 0.30, 0.12], wings: [0.92, 0.90, 0.82], chalice: [0.85, 0.22, 0.32], aegis: [0.50, 0.70, 1.0],
  crown: [1.0, 0.86, 0.40], veil: [0.70, 0.45, 1.0], lantern: [0.95, 0.50, 0.12],
};
// Lanterns: anchor (chain top or post base), body top, and sway phase. kind: chain | post.
const LANTERNS = [
  { x: 200, top: 0, at: 62, kind: "chain", phase: 0.3 },
  { x: 372, top: 0, at: 140, kind: "chain", phase: 1.9 },
  { x: 424, top: 0, at: 48, kind: "chain", phase: 3.1 },
  { x: 100, top: 168, at: 148, kind: "post", phase: 0 },
  { x: 110, top: 224, at: 202, kind: "post", phase: 0 },
  { x: 545, top: 128, at: 136, kind: "chain", phase: 4.4 },
];

const lanternPosition = swingLantern;

// Positions take the Ring's centre: the crossing's (RING) or the Great Door's (4.2, door-art.js).
export function socketPosition(i, at = RING) {
  const t = -Math.PI / 2 + i * Math.PI * 2 / RING.sockets;
  const r = (RING.outer + RING.inner) / 2;
  return { x: Math.round(at.x + Math.cos(t) * r), y: Math.round(at.y + Math.sin(t) * r) };
}

// A wall from x0..x1, y0..y1 with pointed-arch openings cut through it (only wall pixels are drawn).
export function pierced(rect, x0, x1, y0, y1, openings, color, material) {
  const spans = openings.map(o => ({ ...o, rows: archSpans(o.w, o.h) }));
  for (let y = y0; y < y1; y++) {
    const holes = [];
    for (const o of spans) {
      const span = y >= o.y && y < o.y + o.h ? o.rows[y - o.y] : null;
      if (span) holes.push([o.x + span[0], o.x + span[1]]);
    }
    holes.sort((a, b) => a[0] - b[0]);
    let from = x0;
    for (const [l, r] of holes) {
      if (l > from) rect(from, y, l - from, 1, color, material);
      from = Math.max(from, r);
    }
    if (from < x1) rect(from, y, x1 - from, 1, color, material);
  }
  for (const o of spans) {
    if (o.glow) o.rows.forEach((span, j) => {
      if (span && span[1] - span[0] > 2) rect(o.x + span[0] + 1, o.y + j, span[1] - span[0] - 2, 1, o.glow, { ...material, e: o.glowE ?? 0.7 });
    });
    windowTracery(rect, o, color, material);
  }
}

// Open-window tracery after the anchor: windows (mullion) get twin pointed lights on a central
// column with a capital, a stone head pierced by a quatrefoil oculus, transoms when tall,
// colonnettes and a sill; small windows get a chamfered frame and sill; arcade arches only the
// chamfer. Stone is the wall's colour with a lit left edge; openings stay see-through.
const tone = (c, k) => c.map(v => Math.min(1, v * k));
export function windowTracery(rect, o, color, material) {
  const m = { ...material, z: (material?.z ?? 0.42) - 0.01 }, lit = tone(color, 1.7), shade = tone(color, 0.55);
  o.rows.forEach((sp, j) => {
    if (!sp) return;
    rect(o.x + sp[0], o.y + j, 1, 1, lit, m);
    rect(o.x + sp[1] - 1, o.y + j, 1, 1, shade, m);
  });
  const small = o.w < 20 && !o.mullion;
  if (!o.mullion && !small) return;
  rect(o.x - 2, o.y + o.h, o.w + 4, 2, lit, m);
  rect(o.x - 2, o.y + o.h + 2, o.w + 4, 1, shade, m);
  if (small) {
    // A trefoil head (two cusps), a shadowed reveal and colonnettes on the jambs.
    const cy = o.y + Math.round(o.w * 0.6);
    rect(o.x + 1, cy, 2, 2, color, m); rect(o.x + o.w - 3, cy, 2, 2, color, m);
    rect(o.x + 1, cy, 2, 1, lit, m);
    rect(o.x + o.w - 2, o.y + Math.round(o.w * 0.5), 1, o.h - Math.round(o.w * 0.5), shade, m);
    for (const jx of [o.x - 2, o.x + o.w + 1]) { rect(jx, o.y + Math.round(o.h * 0.35), 1, o.h - Math.round(o.h * 0.35), lit, m); rect(jx - 1, o.y + Math.round(o.h * 0.35), 3, 1, lit, m); }
    return;
  }
  const col = o.w >= 36 ? 4 : 3, hw = Math.floor((o.w - col) / 2);
  const subH = Math.round(hw * 1.1), spring = o.y + Math.max(Math.round(o.w * 0.62), subH + 12);
  const sub = archSpans(hw, subH), subTop = spring - sub.length;
  const ocx = o.x + o.w / 2, ocy = o.y + (subTop - o.y) * 0.55 + 1, R = Math.max(3, Math.min(o.w * 0.2, (subTop - o.y) * 0.42));
  // The stone head: everything above the springing that is not a sub-arch or the oculus. Each
  // member is lit on faces toward the upper left and shaded on the others.
  const isOpen = (u, y) => {
    const sp = o.rows[y - o.y];
    if (!sp || u <= sp[0] || u >= sp[1] - 1) return false;
    if (y >= spring) return true;
    const r = y >= subTop ? sub[y - subTop] : null;
    if (r) for (const lx of [0, hw + col]) if (u - lx >= r[0] && u - lx < r[1] && u - lx > 0 && u - lx < hw) return true;
    const dx = o.x + u + 0.5 - ocx, dy = y + 0.5 - ocy, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
    return d < R * (0.6 + 0.4 * Math.abs(Math.cos(2 * a))) - 1;
  };
  for (let y = o.y + 2; y < spring; y++) {
    const sp = o.rows[y - o.y];
    if (!sp) continue;
    let start = -1;
    for (let u = sp[0] + 1; u <= sp[1] - 1; u++) {
      const open = u === sp[1] - 1 || isOpen(u, y);
      if (!open && start < 0) start = u;
      if (open && start >= 0) { rect(o.x + start, y, u - start, 1, color, m); start = -1; }
    }
    for (let u = sp[0] + 1; u < sp[1] - 1; u++) {
      if (isOpen(u, y)) continue;
      if (isOpen(u - 1, y) || isOpen(u, y - 1)) rect(o.x + u, y, 1, 1, lit, m);
      else if (isOpen(u + 1, y) || isOpen(u, y + 1)) rect(o.x + u, y, 1, 1, shade, m);
    }
  }
  // One stone head: a reveal just inside the arch and a hood moulding outside it, jamb to jamb.
  o.rows.forEach((sp, j) => { if (sp && o.y + j < spring) { rect(o.x + sp[0] + 1, o.y + j, 1, 1, shade, m); rect(o.x + sp[1] - 2, o.y + j, 1, 1, shade, m); } });
  archSpans(o.w + 4, o.h + 2).forEach((sp, j) => { if (sp && o.y - 2 + j < spring) { rect(o.x - 2 + sp[0], o.y - 2 + j, 1, 1, lit, m); rect(o.x - 3 + sp[1], o.y - 2 + j, 1, 1, lit, m); } });
  // Central column with a capital and base, transoms, and colonnettes on the jambs.
  const cx = o.x + hw;
  rect(cx, spring, col, o.y + o.h - spring, color, m);
  rect(cx, spring, 1, o.y + o.h - spring, lit, m);
  rect(cx - 1, spring, col + 2, 2, lit, m);
  rect(cx - 1, o.y + o.h - 3, col + 2, 3, color, m);
  if (o.transoms) for (let ty = spring + 34; ty < o.y + o.h - 12; ty += 34) { rect(o.x, ty, o.w, 2, color, m); rect(o.x, ty, o.w, 1, lit, m); }
  for (const jx of [o.x - 3, o.x + o.w + 1]) {
    rect(jx, spring - 4, 2, o.y + o.h - spring + 4, lit, m);
    rect(jx - 1, spring - 4, 4, 2, lit, m);
  }
}

function sky(rect) {
  rect(0, 0, 640, 360, [0.42, 0.40, 0.62], { z: 1 });
}

// The near walls carry the hub's relief, glass, ivy and cracks (hub-dressing, hub-detail).
const WEST_WALL = [{ x: 22, y: 34, w: 40, h: 108, mullion: true }, { x: 84, y: 34, w: 40, h: 108, mullion: true }];
const EAST_WALL = [
  { x: 484, y: 50, w: 34, h: 100, mullion: true },
  { x: 540, y: 28, w: 44, h: 80, mullion: true, transoms: true, glow: [0.62, 0.34, 0.20], glowE: 0.14 },
];

function nearLayer(rect) {
  const m = { z: 0.42 };
  pierced(rect, 8, 156, 0, 224, WEST_WALL, NEAR, m);
  wallRelief(rect, 8, 156, 0, 224, WEST_WALL, NEAR, 81);
  stainedGlass(rect, { x: 84, y: 34, w: 40, h: 108, tint: "cool", e: 0.18 });
  rect(150, 0, 6, 224, NEAR_DARK, m);
  pierced(rect, 470, 632, 0, 224, EAST_WALL, NEAR, m);
  wallRelief(rect, 470, 632, 0, 224, EAST_WALL, NEAR, 82);
  stainedGlass(rect, { x: 540, y: 28, w: 44, h: 80, tint: "rose", e: 0.3 });
  wallIvy(rect, 8, 150, 4, 8, [[22, 40], [84, 40]]);
  wallIvy(rect, 476, 632, 4, 9, [[484, 34], [540, 44]]);
  wallCrack(rect, 40, 160, 50, 11);
  wallCrack(rect, 600, 170, 40, 12);
  rect(470, 0, 6, 224, NEAR_DARK, m);
  // The Undercroft stair's gatehouse: the deck door (x 164) is cut into its gabled face. It stands
  // against the west terrace block, so wall fills the space behind the deck, and stays clear of
  // the Ring.
  {
    const x0 = 120, x1 = 208, cx = 164, top = 206;
    rect(x0, top, x1 - x0, 280 - top, NEAR, m);
    for (let j = 1; j <= 24; j++) {
      const half = Math.round((x1 - x0) / 2 - j * 1.55);
      rect(cx - half, top - j, half * 2, 1, NEAR, m);
      rect(cx - half, top - j, 2, 1, NEAR_DARK, m);
      rect(cx + half - 2, top - j, 2, 1, NEAR_DARK, m);
    }
    wallRelief(rect, x0, x1, top, 280, [], NEAR, 83);
    rect(x0, top, x1 - x0, 2, NEAR_DARK, m);
    rect(x1 - 4, top, 4, 280 - top, NEAR_DARK, m);
    // Coping: a lit row along both slopes, and a kneeler block where each slope meets the face.
    const LIT = STONE.lip;
    for (let j = 1; j <= 25; j++) {
      const half = Math.round((x1 - x0) / 2 - j * 1.55);
      rect(cx - half, top - j - 1, 2, 1, LIT, m);
      rect(cx + half - 2, top - j - 1, 2, 1, LIT, m);
    }
    for (const kx of [x0 - 1, x1 - 5]) { rect(kx, top - 4, 6, 4, NEAR_DARK, m); rect(kx, top - 4, 6, 1, LIT, m); }
    rect(cx - 1, top - 31, 2, 8, NEAR_DARK, m);
    rect(cx - 3, top - 28, 6, 2, NEAR_DARK, m);
  }
  // The right near wall meets the east stair through a rubble heap, not an edge in the air.
  for (let x = 466; x < 512; x += 2) {
    const top = 222 - Math.floor(hash(x, 61) * 4) - (x > 500 ? 0 : 0);
    rect(x, top, 2, 64, NEAR_DARK, m);
    if (hash(x, 62) > 0.6) rect(x, top - 1, 2, 1, NEAR, m);
  }
  // Tops of the near walls break into crenellated parapets against the haze.
  for (let x = 8; x < 156; x += 12) rect(x, 0, 6, 4, NEAR_DARK, m);
  // Upper ceiling vault between the walls, mostly lost in the haze.
  for (let x = 156; x < 470; x += 2) {
    const sag = Math.round(10 + 8 * Math.sin((x - 156) / 314 * Math.PI));
    rect(x, 0, 2, 22 - sag, NEAR_DARK, m);
  }
}

// Under the deck: the hub's water arcade, teal under the font, with lantern reflections, waterline
// crystals and a small lit shrine far back at the waterline.
function underDeck(rect, tick) {
  // The water stands high under the deck: the arcade piers stand in it on footings, and the
  // shrine's arch rises just clear of it.
  waterArcade(rect, 8, 632, 296, tick, TEAL, LANTERNS, 26, true);
  waterShrine(rect, 520, 322, tick, 15);
}

// Merge vertically stacked tile runs into blocks so masonry courses line up.
export function blocks(room) {
  const merged = [];
  const open = new Map();
  for (const t of [...room.drawSolids].sort((a, b) => a.y - b.y || a.x - b.x)) {
    const key = `${t.x}|${t.w}`;
    const block = open.get(key);
    if (block && block.y + block.h === t.y) block.h += t.h;
    else { const b = { ...t }; merged.push(b); open.set(key, b); }
  }
  return merged;
}

export function solids(rect, room, lips) {
  for (const [i, b] of blocks(room).entries()) masonry(rect, b, { lip: false, seed: i });
  for (const lip of lips) {
    rect(lip.x, lip.y, lip.w, 2, STONE.lip, { z: 0.2, o: 1, ny: -0.85 });
    rect(lip.x, lip.y + 2, lip.w, 1, STONE.lipShade, { z: 0.2, o: 1, ny: -0.4 });
  }
  for (const [i, shelf] of room.map.shelves.entries()) if (!shelf.timber) slab(rect, shelf, { seed: i });
}

// A low wrought-iron fence on the deck behind the Ring (owner request): rails, spear-tipped bars
// every 4 px, and posts with ball finials every 37 px and at the ends. Not walkable.
function ironFence(rect, x0, x1, feet) {
  const m = { z: 0.26 }, h = 12;
  rect(x0, feet - h + 2, x1 - x0, 1, IRON.base, m);
  rect(x0, feet - 3, x1 - x0, 1, IRON.base, m);
  for (let x = x0 + 2; x < x1 - 1; x += 4) {
    rect(x, feet - h + 1, 1, h - 1, IRON.dark, m);
    rect(x, feet - h, 1, 1, IRON.light, m);
    rect(x - 1, feet - h + 1, 3, 1, IRON.dark, m);
  }
  const posts = [x0];
  for (let x = x0 + 37; x < x1 - 12; x += 37) posts.push(x);
  posts.push(x1 - 3);
  for (const x of posts) {
    rect(x, feet - h - 2, 3, h + 2, IRON.base, m);
    rect(x, feet - h - 2, 1, h + 2, IRON.light, m);
    rect(x - 1, feet - h - 3, 5, 1, IRON.dark, m);
    rect(x, feet - h - 5, 3, 2, IRON.base, m);
    rect(x, feet - h - 5, 1, 1, IRON.light, m);
  }
}

// The iron band alone, with radial normals: outer half faces out, inner half faces in.
export function ringIron(rect, { x, y }) {
  const { outer, inner } = RING, mid = (outer + inner) / 2, half = (outer - inner) / 2, m = { z: 0.22, o: 1 };
  for (let dy = -outer; dy <= outer; dy++) {
    let run = null;
    const flush = () => { if (run) rect(run.x, y + dy, run.w, 1, run.c, run.m); run = null; };
    for (let dx = -outer; dx <= outer; dx++) {
      // Runs never cross the centre line, so each half of the band can be drawn apart (the Door's
      // Ring splits at its seam, 4.4).
      if (dx === 0) flush();
      const d = Math.hypot(dx, dy);
      if (d > outer + 0.5 || d < inner - 0.5) { flush(); continue; }
      const k = Math.max(-1, Math.min(1, (d - mid) / half));
      const nx = Math.round(dx / d * k * 4) / 5, ny = Math.round(dy / d * k * 4) / 5;
      const c = Math.abs(k) > 0.75 ? IRON.dark : ny < -0.2 ? IRON.light : IRON.base;
      const key = `${c}|${nx}|${ny}`;
      if (run && run.key === key) run.w++;
      else { flush(); run = { x: x + dx, w: 1, c, m: { ...m, nx, ny }, key }; }
    }
    flush();
  }
}

// The Ring's iron band and its seven sockets, centred on `at`; `stand` adds the crossing's legs and plinth.
export function ringBand(rect, filled, tick, at = RING, stand = at === RING, iron = true) {
  const { x, y } = at;
  const m = { z: 0.22, o: 1 };
  // Stand: two splayed legs and a plinth on the deck.
  if (stand) {
    for (const side of [-1, 1]) {
      for (let j = 0; j < 30; j++) rect(x + side * (14 + j * 0.45) - 1, y + 28 + j, 3, 1, IRON.base, m);
    }
    rect(x - 16, 274, 32, 6, STONE.base, m);
    rect(x - 16, 274, 32, 1, STONE.lip, { ...m, ny: -0.85 });
  }
  if (iron) ringIron(rect, at);
  // Seven sockets: an iron collar each, glowing with the Relic sacrificed into it.
  RELICS.forEach((relic, i) => {
    const s = socketPosition(i, at);
    for (let dy = -5; dy <= 5; dy++) for (let dx = -5; dx <= 5; dx++) {
      const d = Math.hypot(dx, dy);
      if (d <= 5.4 && d >= 3.2) rect(s.x + dx, s.y + dy, 1, 1, d > 4.6 ? IRON.dark : IRON.light, { ...m, nx: dx / 8, ny: dy / 8 });
      else if (d < 3.2) {
        // Sacrificed: a saturated rim and a dimmer core keep each Relic's hue through bloom.
        // Empty: a black hollow with one cold catchlight.
        const lit = filled.has(relic.id), glow = RELIC_GLOW[relic.id];
        if (lit) {
          const pulse = d < 0.8 + 0.6 * (0.5 + 0.5 * Math.sin(tick * 0.05 + i));
          const c = d > 2 ? glow : pulse ? glow.map(v => Math.min(1, v * 0.6 + 0.4)) : glow.map(v => v * 0.55);
          rect(s.x + dx, s.y + dy, 1, 1, c, { z: 0.22, e: d > 2 ? 0.8 : 0.45 });
        } else {
          const catchlight = dx === -1 && dy === -1;
          rect(s.x + dx, s.y + dy, 1, 1, catchlight ? [0.50, 0.55, 0.72] : [0.02, 0.02, 0.04], { z: 0.22 });
        }
      }
    }
  });
}

// The seven locks (3.7): a Keeper's lock hangs from the Ring's rim outside each socket, the Door's
// binding held by the seven Keepers (STORY). When a Keeper falls the lock glows from within,
// shakes, snaps and falls away; a broken lock leaves only the open shackle on the rim.
export const LOCK = { heat: 36, shake: 52, gone: 100 };
export function lockPosition(i, at = RING) {
  const t = -Math.PI / 2 + i * Math.PI * 2 / RING.sockets;
  return { x: Math.round(at.x + Math.cos(t) * (RING.outer + 3)), y: Math.round(at.y + Math.sin(t) * (RING.outer + 3)) + 6, t };
}
export function ringLocks(rect, game, tick, at = RING) {
  const broken = game.locksBroken ?? [], b = game.lockBreak, m = { z: 0.215 };
  const HOT = [1.0, 0.82, 0.55], RIM = [0.74, 0.72, 0.88], BODY = [0.30, 0.28, 0.40];
  for (let i = 0; i < RING.sockets; i++) {
    const p = lockPosition(i, at), out = [Math.cos(p.t), Math.sin(p.t)];
    const breaking = b?.wing === i ? b.age : null, gone = broken.includes(i) || (breaking !== null && breaking >= LOCK.shake);
    if (gone) {
      // The shackle left hooked over the rim, sprung open: its left leg hangs, its right leg is
      // swung out and bent, and nothing hangs below it.
      const sx = p.x, sy = p.y;
      rect(sx - 4, sy - 9, 1, 8, IRON.dark, m); rect(sx - 3, sy - 9, 1, 8, RIM, { ...m, e: 0.5 });
      rect(sx - 2, sy - 10, 4, 1, RIM, { ...m, e: 0.55 }); rect(sx - 2, sy - 11, 4, 1, IRON.dark, m); rect(sx + 2, sy - 9, 1, 2, RIM, { ...m, e: 0.5 });
      rect(sx + 3, sy - 7, 1, 1, RIM, { ...m, e: 0.45 }); rect(sx + 4, sy - 6, 1, 2, RIM, { ...m, e: 0.4 });
      rect(sx - 3, sy - 1, 1, 1, [0.55, 0.30, 0.16], { ...m, e: 0.2 });   // the snapped end, still warm
      if (breaking === null || breaking >= LOCK.gone) continue;
    }
    const shake = !gone && breaking !== null && breaking >= LOCK.heat ? (tick % 2 ? 1 : -1) : 0;
    const x = p.x + shake, y = p.y;
    if (!gone) {
      // The shackle: a hoop over the rim, down into the body hanging below it.
      rect(x - 3, y - 9, 1, 6, IRON.base, m); rect(x + 2, y - 9, 1, 6, IRON.base, m);
      rect(x - 2, y - 10, 4, 1, RIM, { ...m, e: 0.14 }); rect(x - 3, y - 9, 1, 1, RIM, { ...m, e: 0.14 });
      // The body: a squat iron padlock, lit along its top and left, dark on its right.
      rect(x - 4, y - 4, 9, 8, BODY, m);
      rect(x - 4, y - 4, 9, 1, RIM, { ...m, e: 0.18 }); rect(x - 4, y - 3, 1, 7, RIM, { ...m, e: 0.08 });
      rect(x + 4, y - 3, 1, 7, IRON.dark, m); rect(x - 4, y + 3, 9, 1, IRON.dark, m);
      const heat = breaking !== null ? Math.min(1, breaking / LOCK.heat) : 0;
      rect(x, y - 2, 1, 2, heat > 0 ? HOT : [0.02, 0.02, 0.03], heat > 0 ? { ...m, e: 0.3 + 1.6 * heat } : m);   // the keyhole
      rect(x - 1, y, 3, 1, heat > 0 ? HOT : [0.02, 0.02, 0.03], heat > 0 ? { ...m, e: 0.3 + 1.6 * heat } : m);
      if (heat > 0.5) { rect(x - 3, y + 1, 2, 1, HOT, { ...m, e: 1.4 * heat }); rect(x + 2, y - 3, 1, 2, HOT, { ...m, e: 1.2 * heat }); }
    } else {
      // Snapped: the two halves of the body and a spray of sparks fall away.
      const s = breaking - LOCK.shake, g = 0.09;
      for (const [side, spin] of [[-1, 0.7], [1, 1.1]]) {
        const hx = p.x + side * (3 + s * 0.6 * spin) + out[0] * s * 0.5, hy = p.y + out[1] * s * 0.5 - s * 0.9 + g * s * s;
        // Each half still glows at its torn edge and leaves a short hot smear above it, so it reads
        // as falling debris, not as another lock.
        // The two halves fall at different rates, each tilted away from the centre (a stepped 4 x 5
        // body), so they never pair up as a matched set.
        const fx = Math.round(hx), fy = Math.round(hy + (side > 0 ? 3 + s * 0.08 : 0)), cool = Math.max(0, 1 - s / 48);
        rect(fx - 2, fy - 2 + (side > 0 ? 1 : 0), 2, 4, BODY, m);
        rect(fx, fy - 2 + (side > 0 ? 0 : 1), 2, 4, BODY, m);
        rect(fx - 2, fy + 2, 4, 1, IRON.dark, m);
        rect(side < 0 ? fx + 1 : fx - 2, fy - 1, 1, 3, HOT, { ...m, e: 0.3 + 0.7 * cool });
        rect(side < 0 ? fx + 1 : fx - 2, fy - 4, 1, 3, [0.55, 0.30, 0.16], { ...m, e: 0.25 * cool });
      }
      for (let k = 0; k < 14; k++) {
        const u = s / 30, a = hash(k, i) * Math.PI * 2, v = 10 + hash(i, k) * 20;
        if (u < 1) rect(Math.round(p.x + Math.cos(a) * v * u), Math.round(p.y + Math.sin(a) * v * u + 10 * u * u), 1, 1, HOT, { z: 0.21, e: 1.5 * (1 - u) });
      }
    }
  }
}

// A faint veil shimmers inside the Ring, thicker with every Relic it holds.
export function ringVeil(rect, count, tick, at = RING) {
  if (!count) return;
  const { inner } = RING, { x, y } = at;
  const phase = Math.floor(tick / 6);
  for (let dy = -inner + 3; dy < inner - 2; dy++) for (let dx = -inner + 3; dx < inner - 2; dx++) {
    if (Math.hypot(dx, dy) > inner - 3) continue;
    if (hash(dx + 64, dy + 64, phase + ((dx + dy) & 3)) > 0.006 * count) continue;
    rect(x + dx, y + dy, 1, 1, [0.70, 0.62, 0.95], { z: 0.23, e: 0.5 });
  }
  const sweep = Math.round(((tick * 0.6) % (inner * 4)) - inner * 2);
  for (let dy = -inner + 4; dy < inner - 3; dy += 2) {
    const dx = sweep + Math.round(dy * 0.3);
    if (Math.hypot(dx, dy) < inner - 3) rect(x + dx, y + dy, 1, 1, [0.80, 0.74, 1.0], { z: 0.23, e: 0.35 * count / 7 });
  }
}

function font(rect, tick) {
  const m = { z: 0.22 };
  rect(366, 266, 30, 2, TEAL, { ...m, e: 1 });
  rect(363, 268, 36, 2, STONE.lip, { ...m, ny: -0.85 });
  rect(365, 270, 32, 3, STONE.base, m);
  rect(368, 273, 26, 2, STONE.dark, m);
  rect(376, 275, 10, 3, STONE.base, m);
  rect(372, 278, 18, 2, STONE.lipShade, m);
  for (let i = 0; i < 9; i++) {
    const life = (tick * 0.35 + i * 17) % 40;
    const px = 368 + Math.floor(hash(i, 11) * 26) + Math.round(Math.sin((tick + i * 9) * 0.06));
    rect(px, 265 - life * 0.9, 1, 1, TEAL, { ...m, e: 1 - life / 50 });
  }
}

// A hooded penitent saint on a stepped plinth, hands folded on the pommel of a sword held point
// down: a frontal figure whose robe flares to the hem, lit from the upper left (rim on the left
// edge, the right side in shade), with fold lines and a dark face opening under the hood.
export function statue(rect, x, base) {
  const m = { z: 0.24 }, lit = { ...m, nx: -0.7, ny: -0.3 }, shade = { ...m, nx: 0.7 };
  const LIGHT = [0.46, 0.50, 0.50], DEEP = [0.12, 0.14, 0.15];
  // Plinth: footing, die and cap.
  rect(x - 11, base - 4, 23, 4, STONE.base, m);
  rect(x - 11, base - 4, 23, 1, STONE.lip, { ...m, ny: -0.85 });
  rect(x - 9, base - 13, 19, 9, STONE.base, m);
  rect(x - 9, base - 13, 1, 9, STONE.lip, lit);
  rect(x + 8, base - 13, 2, 9, STONE.dark, shade);
  rect(x - 10, base - 15, 21, 2, STONE.base, m);
  rect(x - 10, base - 15, 21, 1, STONE.lip, { ...m, ny: -0.85 });
  // Robe and hood as one row profile, feet to crown.
  const top = base - 58, foot = base - 15;
  const half = y => {
    const u = (foot - y) / (foot - top); // 0 at the hem, 1 at the crown
    if (u < 0.08) return 8;                         // hem flare
    if (u < 0.62) return Math.round(7 - u * 3);     // robe narrowing to the waist and chest
    if (u < 0.74) return 6;                         // shoulders
    if (u < 0.78) return 4;                         // neck under the hood
    return Math.max(1, Math.round(5 * Math.sqrt(Math.max(0, 1 - ((u - 0.78) / 0.22) ** 2)))); // hood dome
  };
  for (let y = top; y < foot; y++) {
    const h = half(y);
    rect(x - h, y, h * 2 + 1, 1, STATUE, m);
    rect(x - h, y, 1, 1, LIGHT, lit);
    rect(x + h - 1, y, 2, 1, STATUE_DARK, shade);
  }
  // Robe folds and the hem.
  rect(x - 3, foot - 22, 1, 20, STATUE_DARK, m);
  rect(x + 3, foot - 18, 1, 16, STATUE_DARK, m);
  rect(x - 8, foot - 1, 17, 1, STATUE_DARK, m);
  // Face in the hood's shadow, and the hood's lit brow.
  rect(x - 1, top + 5, 3, 4, DEEP, m);
  rect(x - 2, top + 6, 1, 2, STATUE_DARK, m);
  rect(x + 2, top + 6, 1, 2, STATUE_DARK, m);
  rect(x - 2, top + 4, 5, 1, LIGHT, { ...m, ny: -0.6 });
  // Sword held point down before the robe: blade, guard, grip, and the folded hands on the pommel.
  rect(x, foot - 20, 1, 18, LIGHT, lit);
  rect(x + 1, foot - 20, 1, 18, STATUE_DARK, m);
  rect(x - 4, foot - 21, 9, 2, STATUE, m);
  rect(x - 4, foot - 21, 9, 1, LIGHT, { ...m, ny: -0.6 });
  rect(x, foot - 25, 2, 4, STATUE_DARK, m);
  rect(x - 3, foot - 29, 7, 4, STATUE, m);
  rect(x - 3, foot - 29, 7, 1, LIGHT, { ...m, ny: -0.6 });
  rect(x + 2, foot - 28, 2, 3, STATUE_DARK, m);
  // Sleeves falling from the shoulders to the hands.
  rect(x - 6, foot - 32, 3, 6, STATUE_DARK, m);
  rect(x + 4, foot - 32, 3, 6, STATUE_DARK, m);
  // A little frost on the shoulders and hood.
  rect(x - 6, foot - 33, 3, 1, [0.80, 0.80, 0.92], { ...m, e: 0.08 });
}

function doors(rect) {
  // West walk: a dark arched door on the terrace with a teal sill. East walk: a warm grille.
  arch(rect, 18, 186, 26, 38, STONE.lipShade, { z: 0.24 }, 2, [0.07, 0.06, 0.08], { z: 0.24 });
  rect(30, 196, 2, 28, IRON.base, { z: 0.24 });
  rect(18, 223, 26, 1, TEAL, { z: 0.24, e: 0.6 });
  arch(rect, 592, 184, 30, 40, STONE.lipShade, { z: 0.24 }, 2, [0.80, 0.42, 0.18], { z: 0.24, e: 0.45 });
  for (let gx = 597; gx < 618; gx += 4) rect(gx, 192, 1, 32, IRON.base, { z: 0.24 });
}

function foreground(rect) {
  const m = { z: 0.02 };
  rect(0, 0, 10, 360, FRAME, m);
  rect(10, 0, 3, 300, FRAME, m);
  rect(630, 0, 10, 360, FRAME, m);
  rect(627, 0, 3, 300, FRAME, m);
  // Undercroft pillars and hanging chains, and edge chains, as near-black framing.
  for (const x of [150, 470]) { rect(x, 300, 16, 60, FRAME, m); rect(x - 3, 300, 22, 4, FRAME, m); }
  for (const [x, top, bottom] of [[230, 296, 338], [404, 296, 330]]) {
    for (let y = top; y < bottom; y += 5) { rect(x - 1, y, 3, 3, FRAME, m); rect(x, y + 3, 1, 2, FRAME, m); }
  }
  for (let x = 0; x < 640; x += 4) {
    const h = 3 + Math.floor(hash(x, 21) * 6) + (hash(x, 22) > 0.85 ? 8 : 0);
    rect(x, 0, 4, h, FRAME, m);
  }
}

export function paintRing({ batch, rect, game, lips, paintPlayer }) {
  const { room, player, tick } = game;
  const filled = new Set(player.state.gates);
  sky(rect);
  // The same layered landscape as the hub rooms (hub-backdrop.js); the camera never scrolls here.
  setDetailView(0);
  paintBackdrop(() => rect, room, tick);
  cacheLayer(rect, room, "ring-near", rect => nearLayer(rect));
  underDeck(rect, tick);
  cacheLayer(rect, room, "ring-solids", rect => solids(rect, room, lips));
  dressSolids(rect, room, lips);
  cracksAndChips(rect, room);
  hangingMoss(rect, room);
  faceMoss(rect, room);
  rubble(rect, room);
  cobwebs(rect, room);
  stairRubble(rect, room);
  supportShelves(rect, room, chain, [[8, 156, 224], [470, 632, 224]]);
  doors(rect);
  // Enter doors: the stairs up to the Choir Gallery from both upper walks, and the public stair
  // down to the Undercroft from the deck.
  for (const d of room.doors) {
    if (d.mode === "enter") door(rect, d, tick, player.b.grounded && Math.abs(player.x - d.x) <= 10 && Math.abs(player.feet - d.feet) < 2);
  }
  ironFence(rect, 226, 374, 280);
  // The Reliquary Ring has gone down to the Great Door (owner, 2026-12-07): the crossing keeps its
  // font, statue and fence, and the Ring is drawn only on the Door (door-art.js).
  font(rect, tick);
  statue(rect, 540, 224);
  banner(rect, 67, 0, 12, 70, tick, 0.5);
  banner(rect, 440, 0, 12, 76, tick, 2.2);
  banner(rect, 36, 175, 10, 44, tick, 1.1);
  banner(rect, 446, 185, 10, 34, tick, 3.3);
  banner(rect, 524, 40, 10, 64, tick, 4.0, { z: 0.4 });
  for (const l of LANTERNS) hangingLantern(rect, l, tick);
  candleCluster(rect, 522, 224, tick, 31, 4);
  candleCluster(rect, 560, 224, tick, 32, 3);
  candleCluster(rect, 122, 224, tick, 33, 3);
  candleCluster(rect, 134, 280, tick, 34, 3);
  const sparse = { density: 0.24 };
  flora(rect, 8, 224, 112, tick, 1, sparse);
  flora(rect, 120, 280, 120, tick, 2, sparse);
  flora(rect, 498, 224, 90, tick, 3, sparse);
  flora(rect, 16, 168, 180, tick, 4, sparse);
  flora(rect, 402, 168, 90, tick, 7, sparse);
  flora(rect, 514, 112, 84, tick, 5, sparse);
  flora(rect, 160, 112, 110, tick, 6, sparse);
  crystalClumps(rect, room, lips, tick);
  frostCrust(rect, room, lips, tick);
  motes(rect, 0, 640, 20, 290, tick, 60, 640);
  ash(rect, 0, 640, -8, 360, game.reducedMotion ? 0 : tick, 40, 647);
  batch.layer(0.15, 0);
  paintPlayer();
  foreground(rect);
  ceilingMasses(rect, room, 23, 6, [[270, 350], [530, 592]]);
  foreFoliage(rect, room, 23, false);
  return lighting(game, filled);
}

export function lighting(game, filled = new Set(game.player.state.gates)) {
  const { tick, player } = game;
  const flicker = i => 0.9 + 0.1 * hash(i, Math.floor(tick / 4));
  const lights = LANTERNS.map((l, i) => {
    const p = lanternPosition(l, tick);
    return { x: p.x, y: p.y + 5, radius: 150, color: WARM, intensity: 2.4 * flicker(i), shadow: true };
  });
  lights.push({ x: 381, y: 262, radius: 100, color: TEAL, intensity: 1.8, shadow: true });
  lights.push({ x: 578, y: 70, radius: 110, color: [0.95, 0.55, 0.26], intensity: 0.6, shadow: false });
  lights.push({ x: 607, y: 206, radius: 80, color: WARM, intensity: 1.6, shadow: false });
  lights.push({ x: 541, y: 214, radius: 48, color: WARM, intensity: 1.2 * flicker(9), shadow: false });
  // The Vessel's own light: faint and cool, or the Lantern of Lust's warm pool while it is worn.
  lights.push(heroLight(player));
  return {
    lights,
    ambient: [0.15, 0.15, 0.26],
    fogTop: [0.36, 0.35, 0.56], fogBottom: [0.12, 0.12, 0.22], fogCentre: [0.74, 0.72, 0.92],
    fogFocus: [0.5, 0.36], fogStrength: 0.95,
    shaft: [0.94, 0.34, 15, 0.24],
    mist: 0.55, bloom: 0.9, bloomThreshold: 0.72,
    ...backdropBands("ring", 0),
    water: waterFor(0), time: tick / 60,
  };
}

