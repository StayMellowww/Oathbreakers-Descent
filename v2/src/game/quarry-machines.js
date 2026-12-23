// The Quarry's machines, drawn plainly until the owner has played them (docs/design/QUARRY-REBUILD.md): ore carts hung
// from an overhead rail, chain hoists, open slag, the ladder and the drop-hammer. Every walkable top has one pale lip.
import { HAMMER } from "./hazards.js";
import { hash, IRON } from "./materials.js";
const LIP = [0.72, 0.68, 0.86], HOT = [1.0, 0.56, 0.20], CRUST = [0.12, 0.05, 0.05], RAIL = 74;

function links(rect, x, top, bottom, z = 0.22) {
  for (let y = top, i = 0; y < bottom; y += 4, i++) rect(i % 2 ? x : x - 1, y, i % 2 ? 1 : 3, Math.min(4, bottom - y), i % 2 ? IRON.light : IRON.base, { z, o: 1 });
}

export function paintMachines(rect, room, tick) {
  const m = { z: 0.18, o: 1 };
  for (const p of room.pools ?? []) if (p.slag) slag(rect, p, room.height, tick);
  if (room.decks?.length) for (const l of room.ladders) {
    for (const x of [l.x - 7, l.x + 5]) { rect(x, l.top - 8, 2, l.feet - l.top + 8, IRON.base, m); rect(x, l.top - 8, 1, l.feet - l.top + 8, IRON.light, m); }
    for (let y = l.top + 8; y < l.feet - 1; y += 6) rect(l.x - 5, y, 10, 2, IRON.light, m);
  }
  for (const d of room.decks ?? []) {
    const x = Math.round(d.x), y = Math.round(d.y);
    if (d.kind === "cart") {
      // The rail it hangs from, high enough that nobody takes it for a ledge, and its trolley.
      const top = y - RAIL, x0 = Math.min(d.from, d.to) - 4, x1 = Math.max(d.from, d.to) + d.w + 4;
      rect(x0, top, x1 - x0, 4, IRON.dark, { z: 0.3, o: 0.6 }); rect(x0, top, x1 - x0, 1, IRON.base, { z: 0.3, o: 0.6 });
      for (let hx = x0 + 8; hx < x1; hx += 60) links(rect, hx, 18, top, 0.31);
      for (const cx of [x + 5, x + d.w - 6]) { rect(cx - 4, top - 2, 8, 6, IRON.base, { z: 0.21, o: 1 }); links(rect, cx, top + 4, y); }
    } else links(rect, x + (d.w >> 1), 16, y);
    rect(x, y, d.w, d.h, IRON.base, { ...m, e: 0.22 });
    rect(x, y + d.h - 2, d.w, 2, IRON.dark, m);
    rect(x, y, d.w, 2, LIP, { ...m, ny: -0.85, e: 0.55 });
    for (const lx of [x, x + d.w - 3]) rect(lx, y + 3, 3, 3, HOT, { ...m, e: 1.2 }); // a lamp at each end
    for (let rx = x + 3; rx < x + d.w - 2; rx += 8) rect(rx, y + 4, 1, 1, IRON.light, m);
  }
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
