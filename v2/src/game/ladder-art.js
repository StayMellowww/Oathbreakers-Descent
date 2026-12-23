// A ladder and the timber landing over it: rough boards on two beams let into the pier, braced from under, the ladder's
// rails standing a little above the boards as handholds. Rungs are 6 px apart, where the climbing hands take hold.
import { hash, IRON } from "./materials.js";
const W = { lip: [0.50, 0.37, 0.28], light: [0.35, 0.25, 0.20], base: [0.25, 0.17, 0.15], dark: [0.14, 0.10, 0.10], ink: [0.055, 0.045, 0.07] };
export function paintLadder(rect, { x, top, feet, landing: l }) {
  const m = { z: 0.2, o: 1 }, back = { z: 0.205, o: 1 };
  // The rails, a little bowed from use, and the rungs, some of them newer than others.
  for (const side of [-1, 1]) {
    const rx = side < 0 ? x - 7 : x + 5;
    rect(rx - 1, top - 9, 4, feet - top + 9, W.ink, back);
    rect(rx, top - 9, 2, feet - top + 9, W.base, m); rect(rx, top - 9, 1, feet - top + 9, W.light, { ...m, nx: -0.6 });
    rect(rx, top - 9, 2, 1, W.lip, { ...m, ny: -0.8 });
    for (let y = top + 20; y < feet - 4; y += 24) rect(rx, y + Math.floor(hash(y, side + 2, 5) * 6), 1, 3, W.dark, m);
  }
  for (let y = top + 8, i = 0; y < feet - 1; y += 6, i++) {
    const fresh = hash(i, 9, 3) > 0.8, dip = hash(i, 4, 7) > 0.72 ? 1 : 0;
    rect(x - 6, y - 1, 12, 4, W.ink, back);
    rect(x - 6, y, 12, 2, fresh ? W.light : W.base, m); rect(x - 5, y, 10, 1, fresh ? W.lip : W.light, { ...m, ny: -0.8 });
    if (dip) rect(x - 2, y, 4, 1, W.base, m);   // worn by boots
    rect(x - 7, y, 1, 1, IRON.light, m); rect(x + 6, y, 1, 1, IRON.light, m);
  }
  // Under the landing: a brace back to the pier, stopping short of the rails so nobody climbs through it, a beam, and an iron strap on the wall.
  const wall = l.x;
  for (let i = 0; i < 11; i++) { const bx = wall + i, by = top + 28 - i * 2; rect(bx, by - 2, 3, 7, W.ink, back); rect(bx, by - 1, 3, 5, i % 7 === 3 ? W.dark : W.base, m); rect(bx, by, 3, 1, W.light, { ...m, ny: -0.6 }); }
  rect(wall, top + 23, 3, 13, IRON.base, m); rect(wall, top + 25, 2, 1, IRON.light, m); rect(wall, top + 33, 2, 1, IRON.light, m);
  rect(wall, top + 5, l.w - 2, 4, W.ink, back); rect(wall, top + 5, l.w - 3, 3, W.base, m); rect(wall, top + 7, l.w - 3, 1, W.dark, m);
  // The boards, end on, uneven at the open side, nailed.
  rect(wall - 1, top - 1, l.w + 2, 7, W.ink, back);
  rect(wall, top, l.w, 5, W.light, m); rect(wall, top, l.w, 1, W.lip, { ...m, ny: -0.85 }); rect(wall, top + 4, l.w, 1, W.dark, m);
  for (let bx = wall + 6; bx < wall + l.w; bx += 7) { rect(bx, top + 1, 1, 4, W.dark, m); rect(bx - 3, top + 2, 1, 1, IRON.light, m); }
  for (const side of [-1, 1]) rect(side < 0 ? x - 7 : x + 5, top - 9, 2, 10, W.base, m);
}
