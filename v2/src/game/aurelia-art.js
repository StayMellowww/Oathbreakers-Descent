// Replaceable gameplay stand-in. The robe fills the contact box. Quiet gold marks a tell,
// white picks out the named step, and a red hatched rectangle is live to its outlined edges.
import { A, fromWall, aureliaHazards, aureliaMark } from "./aurelia.js";

const robe = [0.81, 0.76, 0.65], ink = [0.11, 0.08, 0.18], gold = [0.88, 0.66, 0.30];
const white = [1, 0.97, 0.91], red = [1, 0.32, 0.23], metal = { z: 0.14, e: 0.38 };

export function drawAurelia(rect, a) {
  const paint = (x, y, w, h, color) => rect(x, y, w, h, color, metal);
  const { x, y, w, h } = a.box, cx = a.x, f = a.face, shoulder = y + 8;
  const telling = a.state === "tell" || a.state === "build";

  if (telling) {
    const mark = aureliaMark(a);
    if (mark) {
      const pulse = a.timer % 8 < 4 ? 1 : 2;
      paint(mark.x, mark.y + mark.h - pulse, mark.w, pulse, gold);
      if (a.move === "descent") paint(mark.x, mark.y, mark.w, 2, gold);
      if (a.move === "reply") {
        paint(mark.x, mark.y, 2, mark.h, gold);
        paint(mark.x + mark.w - 2, mark.y, 2, mark.h, gold);
      }
    }
    if (a.move === "hymn") {
      const left = Math.min(fromWall(a.side, 0), fromWall(a.side, A.ledge)), top = a.surface - A.step;
      paint(left, top, A.ledge, 3, white);
      paint(left, top + 3, A.ledge * a.timer / a.deadline, 2, gold);
    }
    if (a.move === "dive") paint(cx - 3, a.surface - 2, 6, 2, gold);
  }
  for (const b of aureliaHazards(a)) {
    paint(b.x, b.y, b.w, 1, red); paint(b.x, b.y + b.h - 1, b.w, 1, red);
    paint(b.x, b.y, 1, b.h, red); paint(b.x + b.w - 1, b.y, 1, b.h, red);
    for (let dx = 2; dx < b.w - 1; dx += 6) paint(b.x + dx, b.y, 1, b.h, red);
  }

  // Distinct silhouettes with three flat parts: wings, staff and actual body.
  const pose = telling || a.state === "active" ? a.move : a.state;
  if (pose === "wing") paint(cx - 36, shoulder, 72, 5, gold);
  else if (pose === "descent") {
    paint(x - 7, y - 7, 6, 21, gold); paint(x + w + 1, y - 7, 6, 21, gold);
  } else if (pose === "dive") {
    paint(cx - f * 23 - 3, y - 5, 6, 10, gold);
    paint(cx - f * 18 - 4, y + 1, 8, 10, gold);
  } else if (pose === "defeated" || pose === "stagger") {
    paint(x - 7, a.feet - 6, w + 14, 6, gold);
  } else paint(x - 5, shoulder, w + 10, 16, gold);
  paint(x, y, w, h, a.flash ? white : robe);
  paint(f > 0 ? x + w - 8 : x + 1, y + 3, 7, 9, ink);
  const hand = cx + f * (w / 2 + 2);
  if (pose === "hymn" || pose === "descent") {
    paint(hand, y - 15, 2, 25, gold); paint(hand - 3, y - 16, 8, 4, white);
  } else if (pose === "reply") {
    const reach = a.half ? 10 : 21;
    paint(f > 0 ? hand : hand - reach, shoulder + 8, reach, 3, gold);
    paint(hand + f * reach - 2, shoulder + 8, 5, 8, white);
  } else if (pose === "phase") {
    paint(cx - 6, shoulder + 4, 12, 5, ink);
    paint(cx - 2, shoulder + 1, 4, 4, white);
  } else if (pose === "dormant" || a.move === "hymn" && !a.missed && (pose === "ascent" || pose === "recover")) {
    paint(hand, shoulder - 6, 2, 19, gold);
    paint(hand - 2, shoulder - 7, 6, 3, white);
  } else if (pose !== "dive") paint(hand, shoulder, 2, h - 8, gold);
  // Cracked white halo, the gap opening at half health.
  const gap = a.phase === 2 ? 5 : 2;
  paint(cx - 9, y - 5, 9 - gap, 2, white); paint(cx + gap, y - 5, 9 - gap, 2, white);
  paint(cx - 10, y - 4, 2, 4, white); paint(cx + 8, y - 4, 2, 4, white);
}
