// Clay for the Keepers' second looks (4.11): Vorag's method (vorag-sculpt.js), made to be shared.
// Parts are laid down as heights and materials on a grid (px ahead of the figure, height over the floor);
// one light, above and ahead, sets each pixel to one of seven tones; ink runs wherever one part stands
// well over another. The grid holds palette indices: 0 nothing, 1 ink, then seven tones a material.
export const TONES = 7, INK = 200;
const NONE = 255;
export const clamp = (t, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, t));
export const mix = (a, b, t) => a + (b - a) * t;
export const ramp = (a, b, c) => Array.from({ length: TONES }, (_, i) => { const t = i / (TONES - 1); return a.map((v, k) => (t < 0.5 ? mix(v, b[k], t * 2) : mix(b[k], c[k], t * 2 - 1))); });

// thin: the materials too fine to carry ink inside their own edges (metal rods, fingers).
// low: the lowest row drawn; one who hangs in the air may draw below the line he hangs from (5.9a).
export function clay({ W, H, OX, OH, thin = [], low = OH }) {
  const N = W * H, grid = new Uint8Array(N), Z = new Float32Array(N), M = new Uint8Array(N), G = new Uint8Array(N), D = new Float32Array(N), fine = new Set(thin);
  // The box the figure fills: only it is shaded and laid down.
  let x0 = W, x1 = 0, h0 = H, h1 = 0;
  const clear = () => { Z.fill(-99); M.fill(NONE); G.fill(0); D.fill(0); grid.fill(0); x0 = W; x1 = 0; h0 = H; h1 = 0; };
  const lay = (px, ph, z, m, g, d = 0) => { px = Math.round(px) + OX; ph = Math.round(ph) + OH; if (px < 1 || ph < 1 || px >= W - 1 || ph >= H - 1) return; const n = ph * W + px; if (z <= Z[n]) return; Z[n] = z; M[n] = m; G[n] = g; D[n] = d; if (px < x0) x0 = px; if (px > x1) x1 = px; if (ph < h0) h0 = ph; if (ph > h1) h1 = ph; };
  // A round limb through points [x, h, radius]; skin(run, side) may tint it along and across.
  function tube(pts, m, g, z, d = 0, squash = 1, skin = null) {
    let run = 0;
    for (let i = 0; i + 1 < pts.length; i++) {
      const [ax, ah, ar] = pts[i], [bx, bh, br] = pts[i + 1], dx = bx - ax, dh = bh - ah, l2 = dx * dx + dh * dh || 1e-6, R = Math.max(ar, br), l = Math.sqrt(l2);
      for (let h = Math.floor(Math.min(ah, bh) - R); h <= Math.max(ah, bh) + R; h++) for (let x = Math.floor(Math.min(ax, bx) - R); x <= Math.max(ax, bx) + R; x++) {
        const t = clamp(((x - ax) * dx + (h - ah) * dh) / l2), qx = x - ax - dx * t, qh = h - ah - dh * t, r = ar + (br - ar) * t, q = r * r - qx * qx - qh * qh;
        if (q >= 0) lay(x, h, z + Math.sqrt(q) * squash, m, g, d + (skin ? skin(run + t * l, (qh * dx - qx * dh) / l / r) : 0));
      }
      run += l;
    }
  }
  const line = (a, b, r, m, g, z, d = 0) => tube([[...a, r], [...b, r]], m, g, z, d);
  const ball = (x, h, rx, rh, m, g, z, d = 0, sq = 0.7) => { for (let j = -Math.ceil(rh); j <= rh; j++) for (let i = -Math.ceil(rx); i <= rx; i++) { const q = 1 - (i / rx) ** 2 - (j / rh) ** 2; if (q >= 0) lay(x + i, h + j, z + Math.sqrt(q) * Math.min(rx, rh) * sq, m, g, d); } };
  const ring = (x, h, r0, r1, m, g, z, d = 0) => { const R = Math.ceil(r1); for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const q = Math.hypot(i, j); if (q <= r1 + 0.3 && q >= r0) lay(x + i, h + j, z + 1.2 - Math.abs(q - (r0 + r1) / 2) * 0.8, m, g, d); } };
  function shade() {
    const near = (q, g, z) => { const d = Z[q] - z; return M[q] < INK && d < 5 && d > -5 && (G[q] === g || Math.abs(d) < 1.2); };
    const inked = (q, g, z) => M[q] !== NONE && M[q] !== INK && G[q] !== g && Z[q] - z > 2.2, cast = (q, g, z) => q < N && M[q] !== NONE && G[q] !== g && Z[q] - z > 4;
    for (let j = h0; j <= h1; j++) for (let i = x0; i <= x1; i++) {
      const n = j * W + i, m = M[n]; if (m === NONE) continue; if (m === INK) { grid[n] = 1; continue; }
      const z = Z[n], g = G[n], slim = fine.has(m);
      if (!slim && (inked(n - 1, g, z) || inked(n + 1, g, z) || inked(n - W, g, z) || inked(n + W, g, z))) { grid[n] = 1; continue; }
      const l = near(n - 1, g, z), r = near(n + 1, g, z), b = near(n - W, g, z), t = near(n + W, g, z), gx = l && r ? (Z[n + 1] - Z[n - 1]) / 2 : r ? Z[n + 1] - z : l ? z - Z[n - 1] : 0, gh = b && t ? (Z[n + W] - Z[n - W]) / 2 : t ? Z[n + W] - z : b ? z - Z[n - W] : 0;
      let s = (0.52 - gx * 0.62 - gh * 0.62) / Math.sqrt(gx * gx + gh * gh + 1);
      if (cast(n + W * 2 + 1, g, z)) s -= 0.14; if (cast(n + W * 4 + 2, g, z)) s -= 0.1;
      s = 0.17 + s * 0.76 + D[n] + (M[n + W] === NONE ? 0.18 : 0) + (M[n - 1] === NONE && !slim ? 0.16 : 0);   // a cool rim along the top and down the back
      grid[n] = 2 + m * TONES + Math.floor(clamp(s, 0.13, 0.999) * TONES);
    }
  }
  // Lay the picture down at world x, facing f, on the floor, in level runs with an ink outline round it.
  // squeeze < 1 narrows it about its middle, for a turn.
  function emit(rect, x, f, floor, palette, glow, z, squeeze = 1) {
    const at = n => grid[n] || (grid[n - 1] || grid[n + 1] || grid[n - W] || grid[n + W] ? 1 : 0), lo = Math.floor((Math.max(1, x0 - 1) - OX) * squeeze), hi = Math.ceil((Math.min(W - 2, x1 + 1) - OX) * squeeze);
    x = Math.round(x);
    for (let h = Math.max(low, h0 - 1); h <= Math.min(H - 2, h1 + 1); h++) {
      const y = floor - (h - OH) - 1; let was = 0, from = 0;
      for (let d = lo; d <= hi + 1; d++) {
        const k = d > hi ? 0 : at(h * W + OX + (squeeze === 1 ? d : clamp(Math.round(d / squeeze), 1 - OX, W - 2 - OX)));
        if (k === was) continue;
        if (was) rect(f > 0 ? x + from : x - d + 1, y, d - from, 1, palette[was], { z, e: glow[was] });
        was = k; from = d;
      }
    }
  }
  return { grid, clear, lay, tube, line, ball, ring, shade, emit };
}
