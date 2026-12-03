export const STEP_MS = 1000 / 60;
export const COYOTE_MS = 100;
export const BUFFER_MS = 120;
export const BASE_JUMP = 48;
export const POGO_HEIGHT = 44;

export class FixedStep {
  #last = null;
  #elapsed = 0;

  reset() {
    this.#last = null;
    this.#elapsed = 0;
  }

  advance(now, tick) {
    if (this.#last === null) this.#last = now;
    this.#elapsed += Math.min(5 * STEP_MS, Math.max(0, now - this.#last));
    this.#last = now;
    while (this.#elapsed + 1e-7 >= STEP_MS) {
      this.#elapsed -= STEP_MS;
      tick();
    }
    return Math.max(0, this.#elapsed / STEP_MS);
  }
}

export const rect = (x, y, w, h) => ({ kind: "box", x, y, w, h });
export const circle = (x, y, r) => ({ kind: "circle", x, y, r });
export const capsule = (x, y, ex, ey, r) => ({ kind: "capsule", x, y, ex, ey, r });
export const sector = (x, y, r, start, end, inner = 0) =>
  ({ kind: "sector", x, y, r, start, end, inner });
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const overlap = (a, b, c, d) => a < d && c < b;
const corners = b => [[b.x, b.y], [b.x + b.w, b.y], [b.x + b.w, b.y + b.h], [b.x, b.y + b.h]];
const inside = (x, y, b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h;
const distBox = (x, y, b) => (x - clamp(x, b.x, b.x + b.w)) ** 2 + (y - clamp(y, b.y, b.y + b.h)) ** 2;

function segmentBox(x, y, ex, ey, b) {
  let enter = 0, exit = 1;
  for (const [origin, delta, low, high] of [[x, ex - x, b.x, b.x + b.w], [y, ey - y, b.y, b.y + b.h]]) {
    if (delta === 0) {
      if (origin < low || origin > high) return false;
      continue;
    }
    const a = (low - origin) / delta, z = (high - origin) / delta;
    enter = Math.max(enter, Math.min(a, z));
    exit = Math.min(exit, Math.max(a, z));
  }
  return enter <= exit;
}

function capsuleBox(s, b) {
  if (segmentBox(s.x, s.y, s.ex, s.ey, b)) return true;
  const rr = s.r ** 2;
  if (distBox(s.x, s.y, b) <= rr || distBox(s.ex, s.ey, b) <= rr) return true;
  const dx = s.ex - s.x, dy = s.ey - s.y;
  const length = dx * dx + dy * dy;
  if (length === 0) return false;
  return corners(b).some(([x, y]) => {
    const t = clamp(((x - s.x) * dx + (y - s.y) * dy) / length, 0, 1);
    return (x - s.x - t * dx) ** 2 + (y - s.y - t * dy) ** 2 <= rr;
  });
}

function sectorBox(s, b) {
  const turn = 2 * Math.PI;
  const angleIn = (x, y) => {
    const a = Math.atan2(y - s.y, x - s.x);
    return ((a - s.start) % turn + turn) % turn <= s.end - s.start + 1e-8;
  };
  if (!s.inner && inside(s.x, s.y, b)) return true;
  const verts = corners(b);
  if (verts.some(([x, y]) => {
    const d = Math.hypot(x - s.x, y - s.y);
    return d >= s.inner && d <= s.r && angleIn(x, y);
  })) return true;
  for (const angle of [s.start, s.end]) {
    const dx = Math.cos(angle), dy = Math.sin(angle);
    if (segmentBox(s.x + dx * s.inner, s.y + dy * s.inner, s.x + dx * s.r, s.y + dy * s.r, b)) return true;
  }
  for (const r of [s.r, s.inner]) {
    if (r === 0) continue;
    for (const x of [b.x, b.x + b.w]) {
      const d = r ** 2 - (x - s.x) ** 2;
      if (d >= 0 && [-1, 1].some(sign => {
        const y = s.y + sign * Math.sqrt(d);
        return y >= b.y && y <= b.y + b.h && angleIn(x, y);
      })) return true;
    }
    for (const y of [b.y, b.y + b.h]) {
      const d = r ** 2 - (y - s.y) ** 2;
      if (d >= 0 && [-1, 1].some(sign => {
        const x = s.x + sign * Math.sqrt(d);
        return x >= b.x && x <= b.x + b.w && angleIn(x, y);
      })) return true;
    }
  }
  return false;
}

export function hitsBox(shape, b) {
  if (Array.isArray(shape)) return shape.some(part => hitsBox(part, b));
  switch (shape.kind) {
    case "box": return overlap(shape.x, shape.x + shape.w, b.x, b.x + b.w) &&
      overlap(shape.y, shape.y + shape.h, b.y, b.y + b.h);
    case "circle": return distBox(shape.x, shape.y, b) <= shape.r ** 2;
    case "capsule": return capsuleBox(shape, b);
    case "sector": return sectorBox(shape, b);
    default: throw new TypeError("Unknown collision shape");
  }
}

export class TileMap {
  constructor(size = 8) {
    this.size = size;
    this.cells = new Set();
    this.shelves = [];
    this.solids = [];
  }

  fill(col, row, cols, rows) {
    for (let y = row; y < row + rows; y++) {
      for (let x = col; x < col + cols; x++) this.cells.add(x + "," + y);
    }
  }

  *query(x, y, w, h) {
    for(const solid of this.solids)if(solid.x<=x+w&&solid.x+solid.w>=x&&solid.y<=y+h&&solid.y+solid.h>=y)yield solid;
    const s = this.size;
    for (let row = Math.floor(y / s); row <= Math.floor((y + h) / s); row++) {
      for (let col = Math.floor(x / s); col <= Math.floor((x + w) / s); col++) {
        if (this.cells.has(col + "," + row)) yield rect(col * s, row * s, s, s);
      }
    }
  }

  embedded(b) {
    return Array.from(this.query(b.x, b.y, b.w, b.h)).some(tile => hitsBox(tile, b));
  }

  #axis(b, delta, horizontal) {
    if (!delta) return 0;
    const dx = horizontal ? delta : 0, dy = horizontal ? 0 : delta;
    const bounds = this.query(b.x + Math.min(dx, 0), b.y + Math.min(dy, 0),
      b.w + Math.abs(dx), b.h + Math.abs(dy));
    let travel = delta;
    for (const tile of bounds) {
      if (horizontal && overlap(b.y, b.y + b.h, tile.y, tile.y + tile.h)) {
        if (dx > 0 && tile.x >= b.x + b.w) travel = Math.min(travel, tile.x - b.x - b.w);
        if (dx < 0 && tile.x + tile.w <= b.x) travel = Math.max(travel, tile.x + tile.w - b.x);
      } else if (!horizontal && overlap(b.x, b.x + b.w, tile.x, tile.x + tile.w)) {
        if (dy > 0 && tile.y >= b.y + b.h) travel = Math.min(travel, tile.y - b.y - b.h);
        if (dy < 0 && tile.y + tile.h <= b.y) travel = Math.max(travel, tile.y + tile.h - b.y);
      }
    }
    if (dy > 0) {
      for (const shelf of this.shelves) {
        if (!shelf.absent && shelf.y >= b.y + b.h && overlap(b.x, b.x + b.w, shelf.x, shelf.x + shelf.w)) {
          travel = Math.min(travel, shelf.y - b.y - b.h);
        }
      }
    }
    return travel;
  }

  move(b, dx, dy) {
    b.x += this.#axis(b, dx, true);
    let travel = this.#axis(b, dy, false);
    if (dy < 0 && travel !== dy) {
      for (const shift of [1, -1, 2, -2, 3, -3, 4, -4]) {
        if (this.#axis(b, shift, true) !== shift) continue;
        const corrected = { ...b, x: b.x + shift };
        if (this.#axis(corrected, dy, false) !== dy) continue;
        b.x = corrected.x;
        travel = dy;
        break;
      }
    }
    b.y += travel;
    const ceiling = dy < 0 && travel !== dy;
    const grounded = dy >= 0 && this.#axis(b, 0.01, false) < 0.01;
    return { grounded, ceiling };
  }

  floorBelow(x, y, distance) {
    const probe = rect(x - 0.5, y - 1, 1, 1);
    return y + this.#axis(probe, distance, false);
  }
}

export function launch(body, height) {
  body.gravity = height / 128;
  body.vy = -height / 8;
  body.grounded = false;
  body.coyote = 0;
  body.canCut = true;
}

export function stepBody(body, map, { move, jump, released, doubleJump, suspended = false, dash = 0 }) {
  body.buffer = jump ? BUFFER_MS : Math.max(0, body.buffer - STEP_MS);
  const wasGrounded = body.grounded;
  if (wasGrounded) body.coyote = COYOTE_MS;
  if (!suspended && body.buffer > 1e-7) {
    if (body.grounded || body.coyote > 1e-7) {
      launch(body, BASE_JUMP);
      body.buffer = 0;
    } else if (jump && doubleJump && !body.usedWings) {
      launch(body, 36);
      body.usedWings = true;
      body.buffer = 0;
    }
  }
  if (released && body.canCut && body.vy < 0) {
    body.vy *= 0.5;
    body.canCut = false;
  }
  const dy = suspended ? 0 : body.vy + body.gravity / 2;
  if (!suspended) body.vy += body.gravity;
  const contact = map.move(body, move * 1.5 + dash, dy);
  body.grounded = contact.grounded;
  if (!wasGrounded) body.coyote = Math.max(0, body.coyote - STEP_MS);
  if (contact.grounded) {
    body.vy = 0;
    body.gravity = BASE_JUMP / 128;
    body.usedWings = false;
  } else if (contact.ceiling) body.vy = 0;
  return contact;
}
