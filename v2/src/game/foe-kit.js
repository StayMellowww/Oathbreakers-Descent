// Shaded shapes for the regular enemies (docs/reviews/m05-enemies.md), laid on a little canvas
// in the actor's own frame (x ahead, h up). Light falls from above and ahead. A ramp is a list of
// [colour, self-light] from darkest to lightest; every shape picks its step from how it faces the light.
const FLASH = [0.95, 0.93, 1.0], INK = [0.07, 0.04, 0.08];
const mix = (a, b, t) => a + (b - a) * t;

// A little canvas in the actor's own frame (x ahead, h up), laid down in runs of one colour.
export function canvas() {
  const px = new Map(), key = (x, h) => Math.round(x) + 512 + (Math.round(h) + 256) * 1024;
  const set = (x, h, col, e = 0.08) => px.set(key(x, h), [col, e]), get = (x, h) => px.get(key(x, h));
  const flush = (rect, ax, feet, f, z, flash) => {
    const rows = new Map();
    for (const [k, v] of px) { const h = Math.floor(k / 1024) - 256, x = k % 1024 - 512; if (!rows.has(h)) rows.set(h, []); rows.get(h).push([x, v]); }
    for (const [h, row] of rows) {
      row.sort((p, q) => p[0] - q[0]);
      for (let i = 0; i < row.length;) {
        const [x, [col, e]] = row[i];
        let j = i + 1;
        while (j < row.length && row[j][0] === x + j - i && row[j][1][0] === col && row[j][1][1] === e) j++;
        rect(f > 0 ? ax + x : ax - x - (j - i) + 1, feet - h, j - i, 1, flash ? FLASH : col, { z, e });
        i = j;
      }
    }
  };
  // Every empty pixel that touches the figure.
  const outline = () => { const edge = []; for (const k of px.keys()) for (const d of [1, -1, 1024, -1024]) if (!px.has(k + d)) edge.push(k + d); for (const k of edge) px.set(k, [INK, 0]); };
  // Nothing below this height (a floor, a waterline).
  const clip = low => { for (const k of px.keys()) if (Math.floor(k / 1024) - 256 < low) px.delete(k); };
  return { set, get, flush, outline, clip };
}
export const line = (p, q, put) => { const n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) * 1.5)); for (let i = 0; i <= n; i++) put(mix(p[0], q[0], i / n), mix(p[1], q[1], i / n), i / n); };

const LX = 0.42, LH = 0.72, LZ = 0.55;
const step = (l, n) => Math.max(0, Math.min(n - 1, Math.floor((l + 0.35) / 1.3 * n)));
export const ramp = (...list) => list.map((q, i) => (Array.isArray(q[0]) ? q : [q, 0.03 + 0.05 * i]));
// The same ramp with a little more light of its own, for a figure in a dark hall.
export const lit = (k, R) => R.map(([c, e], i) => [c, e + k * (i + 1) / R.length]);

export function figure() {
  const cv = canvas(), put = (x, h, q) => q && cv.set(x, h, q[0], q[1]);
  // An ellipse as a rounded solid, turned by `rot`; `pat(u, v, i)` may change its step or give its own [colour, light].
  const ell = (cx, ch, rx, ry, R, { rot = 0, pat = null } = {}) => {
    const c = Math.cos(rot), s = Math.sin(rot), m = Math.ceil(Math.max(rx, ry)) + 1;
    for (let h = Math.round(ch) - m; h <= ch + m; h++) for (let x = Math.round(cx) - m; x <= cx + m; x++) {
      const dx = x - cx, dh = h - ch, u = (dx * c + dh * s) / rx, v = (-dx * s + dh * c) / ry, d = u * u + v * v;
      if (d > 1.02) continue;
      const i = step((u * c - v * s) * LX + (u * s + v * c) * LH + Math.sqrt(Math.max(0, 1 - d)) * LZ, R.length), q = pat ? pat(u, v, i) : i;
      if (q !== null) put(x, h, Array.isArray(q) ? q : R[Math.max(0, Math.min(R.length - 1, q))]);
    }
  };
  // A tapered limb, round in section.
  const limb = (p, q, r0, r1, R) => {
    const dx = q[0] - p[0], dh = q[1] - p[1], L = Math.hypot(dx, dh) || 1, m = Math.ceil(Math.max(r0, r1)) + 1;
    for (let h = Math.floor(Math.min(p[1], q[1])) - m; h <= Math.max(p[1], q[1]) + m; h++) for (let x = Math.floor(Math.min(p[0], q[0])) - m; x <= Math.max(p[0], q[0]) + m; x++) {
      const t = Math.max(0, Math.min(1, ((x - p[0]) * dx + (h - p[1]) * dh) / L / L)), r = r0 + (r1 - r0) * t, ox = x - p[0] - dx * t, oh = h - p[1] - dh * t, d = Math.hypot(ox, oh);
      if (d <= r) put(x, h, R[step(ox / r * LX + oh / r * LH + Math.sqrt(Math.max(0, 1 - (d / r) ** 2)) * LZ, R.length)]);
    }
  };
  // A flat-sided shape; `at(k, h, x)` gives its step, k running 0 to 1 from its back edge to its front on each row.
  const poly = (pts, R, at = k => (k > 0.8 ? R.length - 1 : k < 0.2 ? 0 : 1)) => {
    const hs = pts.map(p => p[1]);
    for (let h = Math.round(Math.min(...hs)); h <= Math.round(Math.max(...hs)); h++) {
      const xs = [];
      pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length], y = Math.min(Math.max(h, Math.min(...hs) + 0.01), Math.max(...hs) - 0.01); if ((p[1] > y) !== (q[1] > y)) xs.push(p[0] + (q[0] - p[0]) * (y - p[1]) / (q[1] - p[1])); });
      xs.sort((a, b) => a - b);
      for (let j = 0; j + 1 < xs.length; j += 2) for (let a = Math.round(xs[j]), b = Math.round(xs[j + 1]), x = a; x <= b; x++) { const q = at(b === a ? 0.5 : (x - a) / (b - a), h, x); if (q !== null) put(x, h, Array.isArray(q) ? q : R[Math.max(0, Math.min(R.length - 1, q))]); }
    }
  };
  const dot = (x, h, col, e = 0.1, w = 1, rows = 1) => { for (let i = 0; i < w; i++) for (let j = 0; j < rows; j++) cv.set(x + i, h - j, col, e); };
  // A pale edge down the figure's back and crown, so it holds against a dark hall.
  const rim = (col, e = 0.3, keep = () => true) => { const out = []; for (let h = -4; h < 70; h++) for (let x = -50; x < 60; x++) if (cv.get(x, h) && keep(x, h) && (!cv.get(x - 1, h) || !cv.get(x, h + 1)) && !cv.get(x - 1, h + 1)) out.push([x, h]); for (const [x, h] of out) cv.set(x, h, col, e); };
  return { ...cv, cv, ell, limb, poly, dot, rim };
}
// Turn a point about a centre.
export const turn = (p, o, a) => { const c = Math.cos(a), s = Math.sin(a), x = p[0] - o[0], h = p[1] - o[1]; return [o[0] + x * c - h * s, o[1] + x * s + h * c]; };
