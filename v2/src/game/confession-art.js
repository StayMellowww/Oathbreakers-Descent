// Milestone 3.8 art: a carved saint in a wall niche, whose face swings aside on a hinge to show the
// hollow where a Confession was hidden. Drawn in code (AGENTS.md). The saint stands robed on a
// plinth, hands folded on a sword's hilt, a carved halo behind its head; a hairline of pale light
// leaks round the face's seam until the page is taken, the only sign that it moves.
import { SAINT, saintAt } from "./confessions.js";
import { hash, STONE } from "./materials.js";

const GILT = [0.96, 0.78, 0.42];
const PAGE = [0.86, 0.78, 0.60], PAGE_DARK = [0.56, 0.46, 0.32], CORD = [0.52, 0.16, 0.12], SEAM = [0.86, 0.84, 1.0];
const HOLLOW = [0.03, 0.025, 0.035];
const ease = t => t * t * (3 - 2 * t);

// How far the face has swung (0 shut, 1 open) and where the page is.
function saintState(game, s) {
  const o = game.saintOpen?.saint === s ? game.saintOpen : null;
  const found = game.campaign.pages.includes(s.page);
  if (o) return { swing: ease(Math.min(1, o.age / SAINT.open)), page: o.age < SAINT.open ? 1 : Math.max(0, 1 - (o.age - SAINT.open) / (SAINT.draw - SAINT.open)), drawing: o.age >= SAINT.open ? (o.age - SAINT.open) / (SAINT.draw - SAINT.open) : 0 };
  return { swing: found ? 1 : 0, page: found ? 0 : 1, drawing: 0 };
}

function saint(rect, s, game) {
  const { tick } = game, x = s.x, F = s.feet, m = { z: 0.25 }, st = saintState(game, s);
  const lip = STONE.lip, base = STONE.base, dark = STONE.dark, shade = STONE.lipShade;
  // The niche: a pointed arch cut deep into the wall, its jambs and hood moulding lit on the left.
  const top = F - 124, R = 22;
  for (let y = top; y < F; y++) {
    const k = y - top, half = k < R ? Math.round(R * Math.sqrt(Math.max(0, 1 - ((R - k) / R) ** 2))) : R;
    rect(x - half - 3, y, half * 2 + 6, 1, shade, m);
    if (half > 3) rect(x - half + 1, y, half * 2 - 2, 1, [0.05, 0.045, 0.065], m);
    rect(x - half - 3, y, 1, 1, lip, { ...m, nx: -0.7 }); rect(x + half + 2, y, 1, 1, dark, m);
  }
  // The plinth, with a carved band.
  rect(x - 17, F - 12, 34, 12, base, m); rect(x - 17, F - 12, 34, 1, lip, { ...m, ny: -0.8 }); rect(x - 17, F - 2, 34, 2, dark, m);
  rect(x - 13, F - 8, 26, 1, dark, m); rect(x - 13, F - 7, 26, 1, lip, m);
  // The robe: tall and tapering out to the hem, folds falling from the hands, lit on its left.
  for (let y = F - 78; y < F - 12; y++) {
    const k = (y - (F - 78)) / 66, w = Math.round(11 + 6 * k * k);
    rect(x - w, y, w * 2, 1, base, m);
    rect(x - w, y, 1, 1, lip, { ...m, nx: -0.7 }); rect(x - w + 1, y, 1, 1, lip, m);
    rect(x + w - 2, y, 2, 1, dark, m);
  }
  for (const fx of [-9, -5, 5, 9]) for (let y = F - 56; y < F - 13; y++) {
    const sx = x + fx + Math.round((y - (F - 56)) * fx * 0.012);
    rect(sx, y, 1, 1, dark, m); if (fx < 0) rect(sx - 1, y, 1, 1, lip, m);
  }
  rect(x - 16, F - 14, 32, 2, dark, m);                                                            // the hem's shadow
  // Shoulders and the cowl round the head.
  rect(x - 14, F - 82, 28, 5, base, m); rect(x - 14, F - 82, 28, 1, lip, { ...m, ny: -0.8 }); rect(x - 14, F - 82, 1, 5, lip, m);
  rect(x - 10, F - 104, 3, 22, base, m); rect(x + 7, F - 104, 3, 22, base, m); rect(x - 10, F - 104, 1, 22, lip, m); rect(x + 9, F - 104, 1, 22, dark, m);
  // The sword, point down, its blade along the robe; the folded hands over its hilt.
  rect(x - 1, F - 60, 3, 46, dark, m); rect(x - 1, F - 60, 1, 46, lip, m); rect(x, F - 15, 1, 2, lip, m);
  rect(x - 7, F - 62, 15, 2, lip, m); rect(x - 7, F - 60, 15, 1, dark, m);                       // the crossguard
  rect(x - 5, F - 72, 11, 9, base, m); rect(x - 5, F - 72, 11, 1, lip, m); rect(x - 5, F - 72, 1, 9, lip, m);
  rect(x - 4, F - 68, 9, 1, dark, m); rect(x - 4, F - 65, 9, 1, dark, m);                        // the fingers
  // The halo: a carved stone ring behind the head, lit on its upper left.
  const hx = x, hy = F - 94;
  for (let a = 0; a < 72; a++) {
    const t = a / 72 * Math.PI * 2;
    for (const r of [15, 16]) {
      const px = Math.round(hx + Math.cos(t) * r), py = Math.round(hy + Math.sin(t) * r);
      rect(px, py, 1, 1, r === 15 ? (Math.sin(t) < -0.1 || Math.cos(t) < -0.4 ? lip : base) : dark, m);
    }
  }
  // The hollow behind the face, and the page in it until it is drawn out.
  rect(hx - 6, hy - 8, 13, 17, HOLLOW, { z: 0.249 });
  if (st.page > 0 && st.drawing === 0) {
    rect(hx - 3, hy - 6, 7, 12, PAGE, { z: 0.248, e: 0.15 }); rect(hx + 3, hy - 6, 1, 12, PAGE_DARK, { z: 0.248 });
    rect(hx - 3, hy, 7, 1, CORD, { z: 0.247 }); rect(hx, hy - 1, 1, 3, CORD, { z: 0.247 });
  }
  // The face, on a hinge at its left edge: shut, an oval with a brow, closed eyes, a long nose and
  // a straight mouth; swinging, it narrows to its edge and darkens as it turns from the light.
  const W = 13, w = Math.max(1, Math.round(W * Math.cos(st.swing * Math.PI * 0.48)));
  const fx0 = hx - 6 - (st.swing > 0.5 ? 2 : 0);
  for (let dy = -8; dy <= 8 && st.swing <= 0.6; dy++) {
    const v = dy / 8.5, row = Math.max(1, Math.round(w * Math.sqrt(Math.max(0, 1 - v * v * 0.6))));
    const off = Math.round((w - row) / 2);
    rect(fx0 + off, hy + dy, row, 1, st.swing > 0.6 ? dark : base, { z: 0.246 });
    rect(fx0 + off, hy + dy, 1, 1, lip, { z: 0.246, nx: -0.7 });
    if (st.swing < 0.6) rect(fx0 + off + row - 1, hy + dy, 1, 1, dark, { z: 0.2459 });
  }
  // Swung open: the face stands edge-on out from its hinge at the hollow's left, its carved side
  // turned to the light (brow, nose and chin in profile), held by two iron pins.
  if (st.swing > 0.6) {
    const ex = hx - 13, z = { z: 0.246 };
    rect(ex - 1, hy - 9, 7, 19, [0.02, 0.02, 0.03], { z: 0.2462 });   // its shadowed outline against the halo
    rect(ex, hy - 8, 5, 17, [0.66, 0.62, 0.76], { ...z, nx: -0.8, e: 0.4 });
    rect(ex + 4, hy - 8, 1, 17, base, z); rect(ex + 5, hy - 8, 1, 17, dark, z);
    rect(ex - 1, hy - 4, 1, 2, [0.66, 0.62, 0.76], { ...z, e: 0.4 }); rect(ex - 2, hy - 1, 2, 3, [0.66, 0.62, 0.76], { ...z, e: 0.4 }); rect(ex - 1, hy + 4, 1, 3, [0.66, 0.62, 0.76], { ...z, e: 0.4 });   // brow, nose, chin
    rect(ex - 1, hy + 2, 1, 1, dark, z);
    for (const py of [hy - 7, hy + 6]) { rect(ex + 5, py, 3, 2, [0.30, 0.28, 0.32], { z: 0.2455 }); rect(ex + 6, py, 1, 1, [0.70, 0.66, 0.62], { z: 0.2454, e: 0.2 }); }
    rect(hx - 6, hy - 8, 13, 1, shade, { z: 0.2485 }); rect(hx - 6, hy - 8, 1, 17, shade, { z: 0.2485 });   // the hollow's lit lip
  }
  if (st.swing < 0.3) {
    rect(hx - 4, hy - 4, 3, 1, lip, { z: 0.245 }); rect(hx + 1, hy - 4, 3, 1, lip, { z: 0.245 });   // the brow
    rect(hx - 4, hy - 2, 3, 1, dark, { z: 0.245 }); rect(hx + 1, hy - 2, 3, 1, dark, { z: 0.245 });  // the closed eyes
    rect(hx, hy - 2, 1, 5, lip, { z: 0.245 }); rect(hx + 1, hy + 2, 1, 1, dark, { z: 0.245 });       // the nose and its shadow
    rect(hx - 2, hy + 5, 5, 1, dark, { z: 0.245 });                                                    // the mouth
    // The seam: a hairline of pale light round the face, breathing slowly, the one sign it moves.
    if (st.swing === 0) {
      const breathe = 0.3 + 0.18 * Math.sin(tick * 0.04);
      for (let dy = -7; dy <= 7; dy += 2) rect(hx + 7, hy + dy, 1, 1, SEAM, { z: 0.2455, e: breathe });
      for (let dx = -4; dx <= 4; dx += 2) rect(hx + dx, hy - 9, 1, 1, SEAM, { z: 0.2455, e: breathe * 0.8 });
    }
  }
  // The page drawn out of the hollow, toward the Vessel, as it is read.
  if (st.drawing > 0 && st.page > 0) {
    const p = game.player, t = ease(st.drawing), px = Math.round(hx + (p.x - hx) * t), py = Math.round(hy + (p.feet - 16 - hy) * t - 10 * Math.sin(t * Math.PI));
    rect(px - 4, py - 6, 9, 12, PAGE, { z: 0.14, e: 0.4 }); rect(px + 4, py - 6, 1, 12, PAGE_DARK, { z: 0.14 });
    if (s.page === 1) {
      // Ansel's Hymnal is a small bound book: a dark cover round its pages, a spine, a clasp.
      rect(px - 6, py - 7, 13, 14, [0.05, 0.03, 0.06], { z: 0.1405 });
      rect(px - 5, py - 6, 9, 12, [0.30, 0.13, 0.17], { z: 0.1395, e: 0.3 }); rect(px - 5, py - 6, 2, 12, [0.46, 0.22, 0.24], { z: 0.139, e: 0.35 });
      rect(px + 4, py - 5, 2, 10, PAGE, { z: 0.139, e: 0.4 }); for (let k = -4; k < 5; k += 2) rect(px + 4, py + k, 2, 1, PAGE_DARK, { z: 0.1385 });
      rect(px, py - 4, 1, 7, GILT, { z: 0.1385, e: 0.7 }); rect(px - 1, py - 2, 3, 1, GILT, { z: 0.1385, e: 0.7 });
      rect(px + 3, py + 1, 3, 1, GILT, { z: 0.138, e: 0.5 });
    } else rect(px - 4, py, 9, 1, CORD, { z: 0.139 });
    for (let i = 0; i < 4; i++) rect(px - 4 + Math.round(hash(i, Math.floor(tick / 3)) * 9), py + 8 + i, 1, 1, PAGE, { z: 0.14, e: 0.5 * (1 - i / 4) });
  }
  // The Up cue while the Vessel stands at a shut face.
  if (!game.talk && !game.saintOpen && st.swing === 0 && saintAt(game.room, game.player) === s) {
    const bob = Math.round(Math.sin(tick * 0.12)), cy = F - 140;
    rect(x - 5, cy + bob, 11, 7, [0.03, 0.03, 0.05], { z: 0.1 });
    for (let i = 0; i < 3; i++) rect(x - 2 + i, cy + 3 + bob + (i === 1 ? -1 : 0), 1, 1, [0.92, 0.88, 1.0], { z: 0.1, e: 0.8 });
    rect(x - 3, cy + 4 + bob, 1, 1, [0.92, 0.88, 1.0], { z: 0.1, e: 0.8 });
    rect(x + 1, cy + 4 + bob, 1, 1, [0.92, 0.88, 1.0], { z: 0.1, e: 0.8 });
  }
}

export function paintSaints(rect, game) {
  for (const s of game.room.saints ?? []) saint(rect, s, game);
}

// Lights: a faint cool light in the niche, and the page's glow as it is drawn out.
export function saintLights(game) {
  const out = [];
  for (const s of game.room.saints ?? []) {
    const st = saintState(game, s);
    out.push({ x: s.x + 6, y: s.feet - 96, radius: 70, color: [0.66, 0.64, 0.90], intensity: st.swing === 0 ? 1.0 : 0.6, shadow: false });
    if (st.drawing > 0 && st.page > 0) out.push({ x: game.player.x, y: game.player.feet - 20, radius: 50, color: [1.0, 0.86, 0.62], intensity: 1.2, shadow: false });
  }
  return out;
}
