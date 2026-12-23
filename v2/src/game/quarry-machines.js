// The Quarry's machines, drawn plainly until the owner has played them (docs/design/QUARRY-REBUILD.md): ore carts hung
// from an overhead rail, chain hoists, open slag, the ladder and the drop-hammer. Every walkable top has one pale lip.
import { HAMMER } from "./hazards.js";
import { hash, IRON } from "./materials.js";
const GOLD = [0.96, 0.76, 0.32], LIP = [0.72, 0.68, 0.86], HOT = [1.0, 0.56, 0.20], CRUST = [0.12, 0.05, 0.05], RAIL = 74;

function links(rect, x, top, bottom, z = 0.22) {
  for (let y = top, i = 0; y < bottom; y += 4, i++) rect(i % 2 ? x : x - 1, y, i % 2 ? 1 : 3, Math.min(4, bottom - y), i % 2 ? IRON.light : IRON.base, { z, o: 1 });
}

export function paintMachines(rect, room, tick) {
  const m = { z: 0.18, o: 1 };
  for (const p of room.pools ?? []) if (p.slag) slag(rect, p, room.height, tick); else if (p.thorns) thorns(rect, p);
  if (room.decks?.length) for (const l of room.ladders) {
    for (const x of [l.x - 7, l.x + 5]) { rect(x, l.top - 8, 2, l.feet - l.top + 8, IRON.base, m); rect(x, l.top - 8, 1, l.feet - l.top + 8, IRON.light, m); }
    for (let y = l.top + 8; y < l.feet - 1; y += 6) rect(l.x - 5, y, 10, 2, IRON.light, m);
  }
  for (const d of room.decks ?? []) {
    const x = Math.round(d.x), y = Math.round(d.y);
    if (d.kind === "bell") { bell(rect, d, x, y); continue; }
    if (d.kind === "pan") pan(rect, d, x, y);
    if (d.kind === "lift") goldLift(rect, d, x, y, room.age ?? 0);
    if (d.kind === "clock") clockwork(rect, d, x, y, room.age ?? 0);
    if (d.kind === "cart") {
      // The rail it hangs from, high enough that nobody takes it for a ledge, and its trolley.
      const top = y - RAIL, x0 = Math.min(d.from, d.to) - 4, x1 = Math.max(d.from, d.to) + d.w + 4;
      rect(x0, top, x1 - x0, 4, IRON.dark, { z: 0.3, o: 0.6 }); rect(x0, top, x1 - x0, 1, IRON.base, { z: 0.3, o: 0.6 });
      for (let hx = x0 + 8; hx < x1; hx += 60) links(rect, hx, 18, top, 0.31);
      for (const cx of [x + 5, x + d.w - 6]) { rect(cx - 4, top - 2, 8, 6, IRON.base, { z: 0.21, o: 1 }); links(rect, cx, top + 4, y); }
    } else if (d.kind === "hoist") links(rect, x + (d.w >> 1), 16, y);
    const metal = d.kind === "cart" || d.kind === "hoist" ? IRON : BRASS;
    rect(x, y, d.w, d.h, metal.base, { ...m, e: 0.22 });
    rect(x, y + d.h - 2, d.w, 2, metal.dark, m);
    rect(x, y, d.w, 2, LIP, { ...m, ny: -0.85, e: 0.55 });
    for (const lx of [x, x + d.w - 3]) rect(lx, y + 3, 3, 3, HOT, { ...m, e: 1.2 }); // a lamp at each end
    for (let rx = x + 3; rx < x + d.w - 2; rx += 8) rect(rx, y + 4, 1, 1, metal.light, m);
  }
}

const BRASS = { base: [0.40, 0.30, 0.15], light: [0.80, 0.64, 0.34], dark: [0.17, 0.12, 0.07] };
const line = (rect, x0, y0, x1, y1, c, m, t = 2) => { const n = Math.max(1, Math.abs(x1 - x0)); for (let i = 0; i <= n; i++) rect(Math.min(x0, x1) + i, Math.round((x0 <= x1 ? y0 : y1) + (x0 <= x1 ? y1 - y0 : y0 - y1) * i / n), 1, t, c, m); };

// A scale's pan: its chains up to its end of the beam, and, drawn with the west pan, the beam and its post.
function pan(rect, d, x, y) {
  const s = d.scale, m = { z: 0.3, o: 0.6 }, ends = [s.west + s.w / 2, s.east + s.w / 2], mid = (ends[0] + ends[1]) / 2, tip = Math.round(d.beam.tilt * 0.3);
  const by = s.beam + d.side * tip, cx = x + d.w / 2;
  if (d.side > 0) {
    rect(mid - 5, s.beam - 6, 10, s.post - s.beam + 6, BRASS.dark, m); rect(mid - 5, s.beam - 6, 2, s.post - s.beam + 6, BRASS.base, m);
    rect(mid - 14, s.post - 8, 28, 8, BRASS.dark, m); rect(mid - 14, s.post - 8, 28, 1, BRASS.base, m);
    line(rect, ends[0], s.beam + tip, ends[1], s.beam - tip, BRASS.base, { z: 0.29, o: 0.6, e: 0.1 }, 4);
    rect(mid - 7, s.beam - 8, 14, 14, BRASS.base, { z: 0.285, o: 0.6, e: 0.15 }); rect(mid - 3, s.beam - 4, 6, 6, BRASS.light, { z: 0.284, e: 0.3 });
  }
  for (const side of [-1, 1]) for (let k = 0; k <= y - by; k += 3) rect(Math.round(cx + side * (d.w / 2 - 3) * k / Math.max(1, y - by)), by + k, 1, 2, k % 6 ? BRASS.base : BRASS.light, { z: 0.22, o: 1 });
}

// A gold lift: its chain over a pulley to a hanging bucket, and the sack of gold that fills it.
function goldLift(rect, d, x, y, age) {
  const cx = x + d.w / 2, m = { z: 0.22, o: 1 }, bx = d.sack.x, down = Math.round((d.low - y) * 0.55);
  links(rect, cx, 20, y);
  rect(Math.min(cx, bx) - 2, 18, Math.abs(cx - bx) + 4, 3, BRASS.dark, { z: 0.24, o: 1 });
  links(rect, bx, 20, 44 + down, 0.24);
  rect(bx - 9, 44 + down, 18, 14, BRASS.dark, { z: 0.235, o: 1 }); rect(bx - 9, 44 + down, 18, 2, BRASS.light, { z: 0.234, o: 1 });
  if (d.state !== "rest") rect(bx - 7, 42 + down, 14, 3, GOLD, { z: 0.233, e: 0.5 });
  const hit = age - d.struckAt < 10 ? (age % 4 < 2 ? 2 : -2) : 0, sx = Math.round(bx - 8 + hit), sy = d.sack.y - 11, full = d.state === "rest";
  rect(bx - 1, sy - 12, 2, 12, BRASS.dark, m);
  rect(sx + 3, sy, 10, 3, [0.34, 0.24, 0.16], m); rect(sx, sy + 3, 16, full ? 19 : 10, [0.26, 0.18, 0.13], m); rect(sx, sy + 3, 2, full ? 19 : 10, [0.44, 0.32, 0.22], m);
  if (full) { rect(sx + 5, sy + 8, 6, 6, GOLD, { ...m, e: 0.7 }); rect(sx + 7, sy + 10, 2, 2, BRASS.dark, m); }
  if (d.state === "pour") for (let k = 0; k < 9; k++) rect(sx + 4 + (k * 5) % 9, sy + 14 + (k * 7 + age * 3) % 40, 2, 2, GOLD, { ...m, e: 0.8 });
}

// A great bell hung from its yoke: the shoulder the Vessel stands on, the waist and the flared lip.
function bell(rect, d, x, y) {
  const cx = x + d.w / 2, m = { z: 0.185, o: 1 }, px = d.mid;
  for (const s of [-1, 1]) line(rect, px + s * 5, 18, cx + s * 5, y, BRASS.dark, { z: 0.24, o: 1 }, 3);
  for (let k = 0; k <= y - 18; k += 2) rect(Math.round(px + (cx - px) * k / Math.max(1, y - 18)) - 1, 18 + k, 3, 2, k % 6 ? IRON.base : IRON.light, { z: 0.23, o: 1 });
  for (let k = 0; k < d.h; k++) {
    const t = k / d.h, w = Math.round(d.w * (k < 4 ? 1 : 0.80 - 0.10 * Math.sin(t * Math.PI) + 0.30 * t ** 4));
    rect(Math.round(cx - w / 2), y + k, w, 1, k > d.h - 5 ? BRASS.dark : BRASS.base, { ...m, e: 0.12 });
    rect(Math.round(cx - w / 2) + 2, y + k, 3, 1, BRASS.light, { ...m, e: 0.15 });
  }
  for (const k of [9, 12, d.h - 8]) rect(cx - d.w * 0.36, y + k, d.w * 0.72, 1, BRASS.light, { ...m, e: 0.12 });
  rect(cx - 3, y + d.h, 6, 5, IRON.light, m);
  rect(x, y, d.w, 2, LIP, { ...m, ny: -0.85, e: 0.55 });
}

// A clockwork step: its toothed track, a turning gear under the deck, and a lamp for each beat left before it rewinds.
function clockwork(rect, d, x, y, age) {
  const m = { z: 0.3, o: 0.6 }, x0 = d.x0 + d.w / 2, y0 = d.y0 + 9, x1 = d.tx + d.w / 2, y1 = d.ty + 9, up = d.x0 === d.tx;
  if (up) { rect(x0 - 3, Math.min(y0, y1) - 10, 6, Math.abs(y1 - y0) + 20, BRASS.dark, m); for (let k = Math.min(y0, y1) - 8; k < Math.max(y0, y1) + 8; k += 5) rect(x0 - 6, k, 3, 2, BRASS.base, m); }
  else { rect(Math.min(x0, x1) - 10, y0 - 3, Math.abs(x1 - x0) + 20, 6, BRASS.dark, m); for (let k = Math.min(x0, x1) - 8; k < Math.max(x0, x1) + 8; k += 5) rect(k, y0 + 3, 2, 3, BRASS.base, m); for (const e of [Math.min(x0, x1) - 8, Math.max(x0, x1) + 8]) links(rect, e, 16, y0 - 3, 0.31); }
  const cx = x + d.w / 2, cy = y + 13, a = d.along(age) * Math.PI * 2 * d.beats / 4;
  for (let i = 0; i < 8; i++) rect(Math.round(cx + Math.cos(a + i * Math.PI / 4) * 8) - 1, Math.round(cy + Math.sin(a + i * Math.PI / 4) * 8) - 1, 3, 3, BRASS.light, { z: 0.2, o: 1 });
  for (let k = -7; k <= 7; k++) { const w = Math.round(Math.sqrt(49 - k * k)); rect(cx - w, cy + k, w * 2, 1, BRASS.base, { z: 0.199, o: 1 }); }
}

// Iron thorns, pale at the point: a bed of them on a floor, or a belt round a wall (`foot`), pointing off it.
function thorns(rect, p) {
  const lit = [0.62, 0.58, 0.76], dark = [0.24, 0.21, 0.34], root = [0.46, 0.10, 0.12];
  const m = { z: 0.18, o: 1, e: 0.28 }, tip = { ...m, e: 0.75 };
  if (p.foot) {
    for (let y = p.line - 4; y < p.foot - 6; y += 10) for (let k = 0; k < 9; k++) {
      const n = Math.round(12 * (1 - Math.abs(k - 4) / 5)), x = p.west ? p.x1 - n : p.x0;
      rect(x, y + k, n, 1, k < 5 ? lit : dark, m);
      if (k === 4) rect(p.west ? x - 1 : x + n - 2, y + k, 3, 1, LIP, tip);
    }
    rect(p.west ? p.x1 - 2 : p.x0, p.line - 6, 2, p.foot - p.line, root, m);
    return;
  }
  const foot = p.line + 14;
  for (let x = p.x0 + 5, i = 0; x < p.x1 - 4; x += 9, i++) {
    const h = 17 + (i * 7) % 6;
    for (let k = 0; k < h; k++) {
      const w = Math.max(1, Math.round(8 * k / h)), l = x - (w >> 1);
      rect(l, foot - h + k, w, 1, k < 4 ? LIP : dark, k < 4 ? tip : m);
      if (k >= 4) rect(l, foot - h + k, Math.max(1, w >> 1), 1, lit, m);
    }
  }
  rect(p.x0, foot - 3, p.x1 - p.x0, 3, root, m);
}

function slag(rect, p, bottom, tick) {
  const w = p.x1 - p.x0, m = { z: 0.185 };
  rect(p.x0, p.line - 14, w, 14, [0.07, 0.05, 0.08], { z: 0.4 }); // the trench's back wall
  rect(p.x0, p.line, w, bottom - p.line, [0.30, 0.09, 0.03], { ...m, e: 0.35 });
  rect(p.x0, p.line, w, 7, [0.62, 0.22, 0.05], { ...m, e: 0.8 });
  rect(p.x0, p.line, w, 2, HOT, { ...m, e: 1.1 });
  for (let k = 0; k < w / 12; k++) {
    const x = p.x0 + (hash(k, 2) * w + tick * (0.05 + hash(k, 3) * 0.08)) % (w - 12), y = p.line + 4 + Math.floor(hash(k, 1) * (bottom - p.line - 6));
    rect(Math.round(x), y, 4 + Math.floor(hash(k, 4) * 8), 1, k % 3 ? CRUST : HOT, k % 3 ? m : { ...m, e: 0.9 });
  }
}

// The drop-hammer: a block on a guided shaft, its face red-hot, white as it is about to fall. A mark shows where it lands.
export function paintHammer(rect, h, age, tick) {
  const s = h.at(age), m = { z: 0.185, o: 1 }, tell = s.kind === "tell" ? s.t / HAMMER.tell : s.kind === "fall" ? 1 : 0;
  const x = Math.round(h.x) + (s.kind === "tell" ? (tick >> 1) % 2 * 2 - 1 : 0), y = Math.round(h.y), w = HAMMER.w, top = y - HAMMER.h;
  for (const gx of [h.x - 14, h.x + 11]) rect(gx, 16, 3, h.feet - 16, IRON.dark, { z: 0.3, o: 0.6 });
  rect(x - 5, 16, 10, top - 16, IRON.base, { z: 0.2, o: 1 }); rect(x - 5, 16, 2, top - 16, IRON.light, { z: 0.2, o: 1 });
  rect(x - w / 2, top, w, HAMMER.h, IRON.base, m);
  rect(x - w / 2, top, w, 2, IRON.light, { ...m, ny: -0.8 });
  rect(x - w / 2, y - 12, w, 12, [0.52, 0.16, 0.05], { ...m, e: 0.5 + 0.5 * tell });
  rect(x - w / 2, y - 5, w, 5, [1, 0.5 + 0.4 * tell, 0.2 + 0.6 * tell], { ...m, e: 0.9 + 0.7 * tell });
  rect(h.x - w / 2, h.feet - 1, w, 1, HOT, { z: 0.184, e: 0.25 + 0.9 * tell });
}
