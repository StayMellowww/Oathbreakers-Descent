// Film strips of a Keeper's moves, drawn from the game's own rects with no lighting: every pose in order, to
// judge how a figure moves (4.11). film(...) collects frames; save() writes one .ppm a move.
import { mkdirSync, writeFileSync } from "node:fs";
export function film({ out, floor, cw = 170, ch = 140, cols = 10 }) {
  const cells = {};
  return {
    // ahead: px of the frame to the left of him. draw(rect) paints him; mark counts the state, as dots along the top.
    shoot(name, x, ahead, draw, mark = 0) {
      const px = new Float32Array(cw * ch * 3).fill(0.12), x0 = Math.round(x) - ahead;
      const rect = (rx, y, w, h, c, { e = 0 } = {}) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const u = Math.round(rx) + i - x0, v = Math.round(y) + j - (floor - ch + 8); if (u < 0 || v < 0 || u >= cw || v >= ch) continue; for (let k = 0; k < 3; k++) px[(v * cw + u) * 3 + k] = Math.min(1, c[k] * (0.85 + e)); } };
      rect(x0, floor, cw, 9, [0.25, 0.25, 0.33]); draw(rect);
      for (let i = 0; i < mark; i++) rect(x0 + 2 + i * 3, floor - ch + 10, 2, 2, [1, 0.8, 0.3]);
      (cells[name] ??= []).push(px);
    },
    save() {
      mkdirSync(out, { recursive: true });
      for (const [name, list] of Object.entries(cells)) {
        const w = cols * cw, h = Math.ceil(list.length / cols) * ch, buf = Buffer.alloc(w * h * 3);
        list.forEach((px, i) => { for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) for (let k = 0; k < 3; k++) buf[(((i / cols | 0) * ch + y) * w + (i % cols) * cw + x) * 3 + k] = px[(y * cw + x) * 3 + k] * 255; });
        writeFileSync(`${out}/${name}.ppm`, Buffer.concat([Buffer.from(`P6 ${w} ${h} 255\n`), buf]));
      }
      return Object.entries(cells).map(([n, l]) => `${n} ${l.length}`).join(", ");
    },
  };
}
