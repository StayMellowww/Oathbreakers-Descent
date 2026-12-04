// Render every Vessel pose to a PNG sheet without a browser, for review against refs/locked.
// Usage: node v2/tools/rig-sheet.mjs [--out file.png] [--scale 6]
import { writeFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { deflateSync, crc32 } from "node:zlib";
import { POSES, drawVessel } from "../src/game/vessel-rig.js";

const { values } = parseArgs({ options: { out: { type: "string", default: "v2/docs/reviews/m02b/rig/rig-sheet.png" }, scale: { type: "string", default: "6" } } });
const scale = +values.scale;
// Misty mid-value backdrop with a dark floor strip, matching the greybox palette.
const BG = [0.30, 0.32, 0.38], FLOOR = [0.14, 0.15, 0.19];
const FULL = { wings: true, aegis: true, lantern: true };
const NONE = { wings: false, aegis: false, lantern: false };

const cell = 44, rows = [];
const ids = Object.keys(POSES);
rows.push(ids.map(id => ({ id, angle: POSES[id].arm, fit: FULL })));
rows.push(ids.map(id => ({ id, angle: POSES[id].arm, fit: NONE })));
const swing = [POSES.windup.arm, ...[-65, -35, -5, 25, 55].map(d => d * Math.PI / 180)];
rows.push(swing.map((angle, i) => ({ id: i ? "strike" : "windup", angle, fit: FULL })));
// Motion rows: the run with streaming cape, the idle cape breathing, and the fall with the cape lifted.
rows.push([0, 1, 2, 3, 4, 5].map(k => ({ id: `run${k}`, angle: POSES[`run${k}`].arm, fit: FULL, trail: 1, phase: k })));
rows.push([0, 1, 2, 3, 4, 5, 6, 7].map(k => ({ id: "idle", angle: 0.15, fit: FULL, phase: k })));
// Idle look-around with eye-slide lead-ins, then blinks.
rows.push([["side"], ["sideBack"], ["front"], ["back"], ["backFwd"], ["front"], ["side", true], ["front", true]].map(([look, blink]) => ({ id: "idle", angle: 0.15, fit: FULL, look, blink })));
rows.push([-1, -0.5, 0, 0.5, 1].map((lift, k) => ({ id: lift < 0 ? "rise" : lift < 0.5 ? "apex" : "fall", angle: 0, fit: FULL, lift, phase: k * 2 })));

const width = cell * Math.max(...rows.map(r => r.length)), height = cell * rows.length;
const px = new Uint8Array(width * height * 3);
const fill = (x, y, w, h, c) => {
  for (let yy = Math.max(0, y); yy < Math.min(height, y + h); yy++)
    for (let xx = Math.max(0, x); xx < Math.min(width, x + w); xx++) {
      const i = (yy * width + xx) * 3; px[i] = c[0] * 255; px[i + 1] = c[1] * 255; px[i + 2] = c[2] * 255;
    }
};
fill(0, 0, width, height, BG);
rows.forEach((row, r) => row.forEach((p, c) => {
  fill(c * cell, r * cell + 40, cell, 4, FLOOR);
  drawVessel(fill, c * cell + 20, r * cell + 40, 1, p, p.fit);
}));

const W = width * scale, H = height * scale;
const raw = Buffer.alloc((W * 3 + 1) * H);
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  const s = (Math.floor(y / scale) * width + Math.floor(x / scale)) * 3, d = y * (W * 3 + 1) + 1 + x * 3;
  raw[d] = px[s]; raw[d + 1] = px[s + 1]; raw[d + 2] = px[s + 2];
}
const chunk = (type, data) => {
  const head = Buffer.alloc(8); head.writeUInt32BE(data.length); head.write(type, 4);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(Buffer.concat([Buffer.from(type), data])));
  return Buffer.concat([head, data, crc]);
};
const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(W); ihdr.writeUInt32BE(H, 4); ihdr[8] = 8; ihdr[9] = 2;
writeFileSync(values.out, Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  chunk("IHDR", ihdr), chunk("IDAT", deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]));
console.log(`Wrote ${values.out}: ${ids.length} poses × full/stripped + ${swing.length} swing steps at ${scale}×`);
