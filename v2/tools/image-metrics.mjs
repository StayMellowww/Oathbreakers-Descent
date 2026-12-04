// Palette and framing metrics for reference stills and captures. No dependencies.
// Usage: node v2/tools/image-metrics.mjs [--anchor file] [--json out] image.png ...
import { readFileSync, writeFileSync } from "node:fs";
import { basename } from "node:path";
import { parseArgs } from "node:util";
import { inflateSync } from "node:zlib";

export function decodePng(buffer) {
  if (buffer.readUInt32BE(0) !== 0x89504e47) throw Error("Not a PNG");
  let offset = 8, width, height, depth, type, palette = null;
  const data = [];
  while (offset < buffer.length) {
    const length = buffer.readUInt32BE(offset);
    const kind = buffer.toString("ascii", offset + 4, offset + 8);
    const body = buffer.subarray(offset + 8, offset + 8 + length);
    if (kind === "IHDR") {
      width = body.readUInt32BE(0); height = body.readUInt32BE(4);
      depth = body[8]; type = body[9];
      if (depth !== 8 || body[12]) throw Error("Only 8-bit, non-interlaced PNGs are supported");
    } else if (kind === "PLTE") palette = body;
    else if (kind === "IDAT") data.push(body);
    else if (kind === "IEND") break;
    offset += length + 12;
  }
  const channels = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 }[type];
  const raw = inflateSync(Buffer.concat(data));
  const stride = width * channels;
  const pixels = new Uint8Array(width * height * channels);
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)];
    const line = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1));
    const out = y * stride;
    for (let x = 0; x < stride; x++) {
      const a = x >= channels ? pixels[out + x - channels] : 0;
      const b = y ? pixels[out - stride + x] : 0;
      const c = y && x >= channels ? pixels[out - stride + x - channels] : 0;
      let value = line[x];
      if (filter === 1) value += a;
      else if (filter === 2) value += b;
      else if (filter === 3) value += (a + b) >> 1;
      else if (filter === 4) {
        const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
        value += pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
      }
      pixels[out + x] = value;
    }
  }
  const rgb = new Uint8Array(width * height * 3);
  for (let i = 0; i < width * height; i++) {
    const s = i * channels;
    if (type === 3) rgb.set(palette.subarray(pixels[s] * 3, pixels[s] * 3 + 3), i * 3);
    else if (channels <= 2) rgb.fill(pixels[s], i * 3, i * 3 + 3);
    else rgb.set(pixels.subarray(s, s + 3), i * 3);
  }
  return { width, height, rgb };
}

const luma = (r, g, b) => 0.2126 * r + 0.7152 * g + 0.0722 * b;

export function measure({ width, height, rgb }) {
  const hue = new Float64Array(12);
  const colours = new Set();
  let sum = [0, 0, 0], lum = 0, lum2 = 0, warm = 0, cyan = 0, dark = 0;
  const bands = { left: [0, 0], centre: [0, 0], right: [0, 0], top: [0, 0] };
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 3, r = rgb[i], g = rgb[i + 1], b = rgb[i + 2];
      const l = luma(r, g, b);
      sum[0] += r; sum[1] += g; sum[2] += b; lum += l; lum2 += l * l;
      colours.add((r >> 3) << 10 | (g >> 3) << 5 | b >> 3);
      if (l < 30) dark++;
      if (r > b + 40 && r > 110) warm++;
      if (g > r + 40 && b > r + 40 && l > 90) cyan++;
      const max = Math.max(r, g, b), min = Math.min(r, g, b);
      if (max - min > 12) {
        let h = max === r ? (g - b) / (max - min) : max === g ? 2 + (b - r) / (max - min) : 4 + (r - g) / (max - min);
        hue[Math.floor(((h * 60 + 360) % 360) / 30)] += (max - min) / 255;
      }
      const fx = x / width, fy = y / height;
      const band = fx < 0.12 ? bands.left : fx > 0.88 ? bands.right : fx > 0.3 && fx < 0.7 ? bands.centre : null;
      if (band) { band[0] += l; band[1]++; }
      if (fy < 0.4 && fx > 0.3 && fx < 0.7) { bands.top[0] += l; bands.top[1]++; }
    }
  }
  const n = width * height, mean = lum / n;
  const avg = ([s, c]) => s / c;
  const total = hue.reduce((a, b) => a + b, 0) || 1;
  return {
    width, height,
    meanRgb: sum.map(v => Math.round(v / n)),
    meanLuma: +mean.toFixed(1),
    contrast: +Math.sqrt(lum2 / n - mean * mean).toFixed(1),
    darkShare: +(dark / n).toFixed(3),
    warmShare: +(warm / n).toFixed(4),
    cyanShare: +(cyan / n).toFixed(4),
    colours15bit: colours.size,
    framing: +((avg(bands.left) + avg(bands.right)) / 2 / avg(bands.centre)).toFixed(2),
    hazeLift: +(avg(bands.top) / mean).toFixed(2),
    hue: [...hue].map(v => +(v / total).toFixed(3)),
  };
}

export function hueSimilarity(a, b) {
  const dot = a.hue.reduce((s, v, i) => s + v * b.hue[i], 0);
  const norm = v => Math.sqrt(v.hue.reduce((s, x) => s + x * x, 0));
  return +(dot / (norm(a) * norm(b))).toFixed(3);
}

if (import.meta.url.endsWith(basename(process.argv[1] ?? ""))) {
  const { values, positionals } = parseArgs({ allowPositionals: true, options: { anchor: { type: "string" }, json: { type: "string" } } });
  const anchor = values.anchor && measure(decodePng(readFileSync(values.anchor)));
  const rows = positionals.map(file => {
    const m = measure(decodePng(readFileSync(file)));
    return { file: basename(file), ...m, ...(anchor && { hueMatch: hueSimilarity(m, anchor) }) };
  });
  if (anchor) rows.unshift({ file: `anchor: ${basename(values.anchor)}`, ...anchor, hueMatch: 1 });
  if (values.json) writeFileSync(values.json, JSON.stringify(rows, null, 2) + "\n");
  for (const { hue, ...row } of rows) console.log(JSON.stringify(row));
}
