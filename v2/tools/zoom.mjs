// Crop a capture and enlarge it with nearest-neighbour scaling, to inspect pixel edges.
// Usage: node v2/tools/zoom.mjs in.png out.png x y w h [scale]
import { readFileSync, writeFileSync } from "node:fs";
import { deflateSync } from "node:zlib";
import { decodePng } from "./image-metrics.mjs";

const [input, output, ...nums] = process.argv.slice(2);
const [x0, y0, w, h, scale = 3] = nums.map(Number);
const { width, rgb } = decodePng(readFileSync(input));
const W = w * scale, H = h * scale, raw = Buffer.alloc((W * 3 + 1) * H);
for (let y = 0; y < H; y++) {
  raw[y * (W * 3 + 1)] = 0;
  for (let x = 0; x < W; x++) {
    const s = ((y0 + Math.floor(y / scale)) * width + x0 + Math.floor(x / scale)) * 3, d = y * (W * 3 + 1) + 1 + x * 3;
    raw[d] = rgb[s]; raw[d + 1] = rgb[s + 1]; raw[d + 2] = rgb[s + 2];
  }
}
const crcTable = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = buf => { let c = 0xffffffff; for (const b of buf) c = crcTable[(c ^ b) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const chunk = (kind, body) => {
  const len = Buffer.alloc(4); len.writeUInt32BE(body.length);
  const kb = Buffer.concat([Buffer.from(kind, "ascii"), body]), c = Buffer.alloc(4); c.writeUInt32BE(crc(kb));
  return Buffer.concat([len, kb, c]);
};
const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4); ihdr[8] = 8; ihdr[9] = 2;
writeFileSync(output, Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk("IHDR", ihdr), chunk("IDAT", deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]));
