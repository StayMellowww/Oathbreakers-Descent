// Height relief follows upper-facing bevels. Canvas rows run downward.
export function makeNormals(diffuse, { flat = false, emissive = 0 } = {}) {
  const { width, height, data } = diffuse;
  const normals = new ImageData(width, height);
  const relief = new Float32Array(width * height);
  const ink = new Uint8Array(relief.length);
  const encode = x => Math.round((x * 0.5 + 0.5) * 255);
  for (let i = 0; i < relief.length; i++) {
    if (data[i * 4 + 3]) relief[i] = 0.6 + (data[i * 4] * 0.21 + data[i * 4 + 1] * 0.72 + data[i * 4 + 2] * 0.07) / 400;
  }
  const sample = (x, y) => x < 0 || y < 0 || x >= width || y >= height ? 0 : relief[y * width + x];
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const i = y * width + x;
    const left = sample(x - 1, y), right = sample(x + 1, y);
    const up = sample(x, y - 1), down = sample(x, y + 1);
    const dx = flat ? 0 : (left - right) * 1.4;
    const dy = flat ? 0 : (down - up) * 1.4;
    const len = Math.hypot(dx, dy, 1);
    ink[i] = relief[i] && (!left || !right || !up || !down) ? 255 : 0;
    normals.data.set([encode(dx / len), encode(dy / len), encode(1 / len), relief[i] ? emissive : 0], i * 4);
  }
  return { normals, ink };
}
