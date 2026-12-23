export const STEP_MS = 1000 / 60;
// Combat geometry and other ported V1 distances stay at V1 × 4/3. The body and its movement follow
// the measured Emberwick profile instead (docs/reference/emberwick.md).
export const LEGACY_SCALE = 4 / 3;
export const scaleLegacy = value => value * LEGACY_SCALE;

// Movement in px/s and px/s² at 60 Hz, as measured tick by tick. Bodies store px per tick.
export const MOVE = Object.freeze({
  runMax: 120, runAccel: 1200, runDecel: 1400, runTurn: 1800, airMult: 0.65,
  gravity: 900, hangSpeed: 40, maxFall: 300, fastFall: 400,
  jumpSpeed: 285, jumpCut: 0.45, wingsSpeed: 240, pogoSpeed: 240,
  dashSpeed: 280, dashExit: 160,
  coyoteMs: 100, bufferMs: 100, corner: 4, ledgePop: 4,
  // Stairs walk like a slope: a grounded body climbs or drops a riser of up to one tile without
  // jumping (the drawn body follows TileMap.smoothGround).
  stepUp: 8, stepDown: 8,
  // Wall cling and wall jump (Emberwick's rootgrip numbers): the slide is capped at 50 and the kick
  // leaves at 140 out and 285 up. The 6-tick steering lock and the 100 ms wall grace are ours.
  wallSlide: 50, wallKick: 140, wallJump: 285, wallLock: 6, wallCoyoteMs: 100,
});
export const COYOTE_MS = MOVE.coyoteMs;
export const BUFFER_MS = MOVE.bufferMs;
export const perTick = speed => speed / 60;
const GRAVITY = MOVE.gravity / 3600;
// Peak height of a launch held to the apex: full gravity down to the hang speed, then half.
export function riseFor(speed) {
  const v = perTick(speed), hang = perTick(MOVE.hangSpeed);
  let vy = -v, y = 0, peak = 0;
  while (vy < 0) { vy += Math.abs(vy) < hang ? GRAVITY / 2 : GRAVITY; y += vy; peak = Math.min(peak, y); }
  return -peak;
}
export const JUMP_RISE = riseFor(MOVE.jumpSpeed);
export const WINGS_RISE = riseFor(MOVE.wingsSpeed);
const CORNER_SHIFTS = [1, -1, 2, -2, 3, -3, 4, -4];
const CONTACT_EPSILON = 1e-7;
const FLOOR_PROBE = .01;

export const rect = (x, y, w, h) => ({ kind: "box", x, y, w, h });
export const circle = (x, y, r) => ({ kind: "circle", x, y, r });
export const capsule = (x, y, ex, ey, r) => ({ kind: "capsule", x, y, ex, ey, r });
export const sector = (x, y, r, start, end, inner = 0) =>
  ({ kind: "sector", x, y, r, start, end, inner });
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const overlap = (a, b, c, d) => a < d && c < b;
const contactOverlap = (a, b, c, d) => overlap(a + CONTACT_EPSILON, b - CONTACT_EPSILON, c, d);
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
    this.movingSolids = [];
  }

  fill(col, row, cols, rows) {
    for (let y = row; y < row + rows; y++) {
      for (let x = col; x < col + cols; x++) this.cells.add(x + "," + y);
    }
  }

  *query(x, y, w, h) {
    for (const solids of [this.solids, this.movingSolids]) {
      for (const solid of solids) {
        if (solid.x <= x + w && solid.x + solid.w >= x &&
            solid.y <= y + h && solid.y + solid.h >= y) yield solid;
      }
    }
    const s = this.size;
    for (let row = Math.floor(y / s); row <= Math.floor((y + h) / s); row++) {
      for (let col = Math.floor(x / s); col <= Math.floor((x + w) / s); col++) {
        if (this.cells.has(col + "," + row)) yield rect(col * s, row * s, s, s);
      }
    }
  }

  // The drawn ground at x for a body standing at feet: the mean surface height over a 16 px
  // window, so a stair of one-tile risers reads as a slope (the rubble ramps use it too). A column
  // whose surface is not within a tile of feet (a cliff edge or a wall) counts as feet.
  smoothGround(x, feet, half = 8) {
    const s = this.size;
    if (Math.abs(feet / s - Math.round(feet / s)) > 1e-6) return feet;
    const row = Math.round(feet / s), solid = (c, r) => this.cells.has(c + "," + r);
    let sum = 0, n = 0;
    for (let sx = x - half; sx <= x + half + 1e-6; sx += 2, n++) {
      const c = Math.floor(sx / s);
      if (this.shelves.some(sh => !sh.absent && Math.abs(sh.y - feet) < 1e-6 && sx >= sh.x && sx < sh.x + sh.w)) sum += feet;
      else if (solid(c, row) && !solid(c, row - 1)) sum += feet;
      else if (solid(c, row - 1) && !solid(c, row - 2)) sum += feet - s;
      else if (!solid(c, row) && solid(c, row + 1)) sum += feet + s;
      else sum += feet;
    }
    return sum / n;
  }

  embedded(b) {
    return Array.from(this.query(b.x, b.y, b.w, b.h)).some(tile => hitsBox(tile, b));
  }

  #axis(b, delta, horizontal) {
    if (!delta) return 0;
    const dx = horizontal ? delta : 0, dy = horizontal ? 0 : delta;
    // Fractional bodies can end a sweep a few ULPs past the contact surface.
    const epsilon = CONTACT_EPSILON;
    const bounds = this.query(b.x + Math.min(dx, 0) - epsilon, b.y + Math.min(dy, 0) - epsilon,
      b.w + Math.abs(dx) + 2 * epsilon, b.h + Math.abs(dy) + 2 * epsilon);
    let travel = delta;
    // A shelf with sides (`deep`) is passed from below as any shelf is, but stops a body that comes at its end.
    if (horizontal) for (const shelf of this.shelves) {
      if (!shelf.deep || shelf.absent || !contactOverlap(b.y, b.y + b.h, shelf.y, shelf.y + shelf.deep)) continue;
      if (dx > 0 && shelf.x >= b.x + b.w - epsilon) travel = Math.min(travel, Math.max(0, shelf.x - b.x - b.w));
      if (dx < 0 && shelf.x + shelf.w <= b.x + epsilon) travel = Math.max(travel, Math.min(0, shelf.x + shelf.w - b.x));
    }
    for (const tile of bounds) {
      if (horizontal && contactOverlap(b.y, b.y + b.h, tile.y, tile.y + tile.h)) {
        if (dx > 0 && tile.x >= b.x + b.w - epsilon) travel = Math.min(travel, Math.max(0, tile.x - b.x - b.w));
        if (dx < 0 && tile.x + tile.w <= b.x + epsilon) travel = Math.max(travel, Math.min(0, tile.x + tile.w - b.x));
      } else if (!horizontal && contactOverlap(b.x, b.x + b.w, tile.x, tile.x + tile.w)) {
        if (dy > 0 && tile.y >= b.y + b.h - epsilon) travel = Math.min(travel, Math.max(0, tile.y - b.y - b.h));
        if (dy < 0 && tile.y + tile.h <= b.y + epsilon) travel = Math.max(travel, Math.min(0, tile.y + tile.h - b.y));
      }
    }
    if (dy > 0) {
      for (const shelf of this.shelves) {
        if (!shelf.absent && shelf.y >= b.y + b.h - epsilon && contactOverlap(b.x, b.x + b.w, shelf.x, shelf.x + shelf.w)) {
          travel = Math.min(travel, Math.max(0, shelf.y - b.y - b.h));
        }
      }
    }
    return travel;
  }

  move(b, dx, dy) {
    b.x += this.#axis(b, dx, true);
    let travel = this.#axis(b, dy, false);
    if (dy < 0 && dy + CONTACT_EPSILON < travel) {
      for (const shift of CORNER_SHIFTS) {
        if (Math.abs(this.#axis(b, shift, true) - shift) > CONTACT_EPSILON) continue;
        const corrected = { ...b, x: b.x + shift };
        if (Math.abs(this.#axis(corrected, dy, false) - dy) > CONTACT_EPSILON) continue;
        b.x = corrected.x;
        travel = dy;
        break;
      }
    }
    b.y += travel;
    const ceiling = dy < 0 && dy + CONTACT_EPSILON < travel;
    const grounded = dy >= 0 && this.#axis(b, FLOOR_PROBE, false) < FLOOR_PROBE;
    return { grounded, ceiling };
  }

  // A solid tile flush against the body's side (1 = right, -1 = left). Of the shelves only the end of a deep one counts, and the
  // contact must cover the body's middle so a corner or a lip at the feet does not hold it.
  wallAt(b, side) {
    const probe = rect(side > 0 ? b.x + b.w : b.x - 1, b.y + 3, 1, b.h - 6);
    for (const tile of this.query(probe.x, probe.y, probe.w, probe.h)) if (hitsBox(tile, probe)) return true;
    for (const s of this.shelves) if (s.deep && !s.absent && probe.y < s.y + s.deep && probe.y + probe.h > s.y) {
      const gap = side > 0 ? s.x - b.x - b.w : b.x - s.x - s.w;
      if (gap > -CONTACT_EPSILON && gap < 1) return true;
    }
    return false;
  }

  floorBelow(x, y, distance) {
    const size = scaleLegacy(1);
    const probe = rect(x - size / 2, y - size, size, size);
    return y + this.#axis(probe, distance, false);
  }
}

export function launch(body, speed) {
  body.vy = -perTick(speed);
  body.grounded = false;
  body.coyote = 0;
  body.canCut = true;
  body.holding = true;
}

const approach = (value, target, step) =>
  value < target ? Math.min(target, value + step) : Math.max(target, value - step);

// One 60 Hz step. move is the stick (-1..1, scaled by run modifiers). A drive replaces the
// body's own motion for the tick: {vx} moves level with no gravity (a dash or its freeze).
export function stepBody(body, map, { move = 0, jump, released, doubleJump, down = false, drive = null }) {
  body.buffer = jump ? BUFFER_MS : Math.max(0, body.buffer - STEP_MS);
  const wasGrounded = body.grounded;
  if (wasGrounded) body.coyote = COYOTE_MS;
  // Wall contact while airborne: remember the side for a short grace after leaving it.
  const wall = wasGrounded || drive ? 0 : map.wallAt(body, 1) ? 1 : map.wallAt(body, -1) ? -1 : 0;
  if (wall) { body.wallSide = wall; body.wallCoyote = MOVE.wallCoyoteMs; }
  else body.wallCoyote = Math.max(0, (body.wallCoyote ?? 0) - STEP_MS);
  body.kicked = false;
  if (!drive && body.buffer > 1e-7) {
    if (body.grounded || body.coyote > 1e-7) {
      launch(body, MOVE.jumpSpeed);
      body.buffer = 0;
    } else if (wall || body.wallCoyote > 1e-7) {
      // Wall jump: kick away from the wall and lock steering briefly so the kick carries.
      const side = wall || body.wallSide;
      launch(body, MOVE.wallJump);
      body.vx = -side * perTick(MOVE.wallKick);
      body.wallLock = MOVE.wallLock + 1; // the kick tick, then wallLock locked ticks
      body.wallCoyote = 0;
      body.buffer = 0;
      body.kicked = side;
    } else if (jump && doubleJump && !body.usedWings) {
      launch(body, MOVE.wingsSpeed);
      body.usedWings = true;
      body.buffer = 0;
    }
  }
  if (released) {
    body.holding = false;
    if (body.canCut && body.vy < 0) { body.vy *= MOVE.jumpCut; body.canCut = false; }
  }
  if (drive) {
    body.vx = drive.vx;
    body.vy = 0;
  } else if (body.wallLock > 0) {
    body.wallLock--;
    const hang = body.holding && Math.abs(body.vy) < perTick(MOVE.hangSpeed);
    body.vy = Math.min(body.vy + (hang ? GRAVITY / 2 : GRAVITY), perTick(MOVE.maxFall));
  } else {
    const target = move * perTick(MOVE.runMax);
    const rate = target === 0 ? MOVE.runDecel : body.vx !== 0 && Math.sign(target) !== Math.sign(body.vx) ? MOVE.runTurn : MOVE.runAccel;
    body.vx = approach(body.vx, target, rate / 3600 * (wasGrounded ? 1 : MOVE.airMult));
    const hang = body.holding && Math.abs(body.vy) < perTick(MOVE.hangSpeed);
    body.vy = Math.min(body.vy + (hang ? GRAVITY / 2 : GRAVITY), perTick(down ? MOVE.fastFall : MOVE.maxFall));
  }
  // Wall slide: falling while pressing into a wall caps the fall at the slide speed.
  body.sliding = !drive && wall && move * wall > 0 && body.vy > 0 ? wall : 0;
  if (body.sliding) body.vy = Math.min(body.vy, perTick(MOVE.wallSlide));
  const intended = body.vx;
  const before = body.x;
  const contact = map.move(body, body.vx, body.vy);
  // Ledge pop: a body falling against a lip at most 4 px above its feet steps up onto it.
  if (!contact.grounded && body.vy > 0 && Math.abs(body.x - before - intended) > 1e-6) {
    for (let lift = 1; lift <= MOVE.ledgePop; lift++) {
      const probe = { ...body, y: body.y - lift };
      if (map.embedded(probe)) break;
      const moved = { ...probe };
      map.move(moved, intended - (body.x - before), 0);
      if (Math.abs(moved.x - body.x - (intended - (body.x - before))) < 1e-6) {
        body.x = moved.x; body.y = probe.y; body.vy = 0;
        contact.grounded = map.move(body, 0, 0.01).grounded;
        break;
      }
    }
  }
  // Step up: a grounded body walking into a riser of at most one tile climbs onto it.
  if (!drive && wasGrounded && body.vy >= 0 && Math.abs(body.x - before - intended) > 1e-6) {
    const rest = intended - (body.x - before);
    for (let lift = 1; lift <= MOVE.stepUp; lift++) {
      const probe = { ...body, y: body.y - lift };
      if (map.embedded(probe)) break;
      const moved = { ...probe };
      map.move(moved, rest, 0);
      if (Math.abs(moved.x - probe.x - rest) < 1e-6) {
        body.x = moved.x; body.y = probe.y; body.vy = 0;
        contact.grounded = map.move(body, 0, 0.01).grounded;
        break;
      }
    }
  }
  // Step down: a body that walked off a riser of at most one tile stays on the stair.
  if (!drive && wasGrounded && !contact.grounded && body.vy >= 0 && move !== 0) {
    const probe = { ...body };
    const drop = map.move(probe, 0, MOVE.stepDown);
    if (drop.grounded && probe.y - body.y <= MOVE.stepDown) {
      body.y = probe.y; body.vy = 0;
      contact.grounded = true;
    }
  }
  if (Math.abs(body.x - before - intended) > 1e-6 && !drive) body.vx = body.x - before;
  body.grounded = contact.grounded;
  if (!wasGrounded) body.coyote = Math.max(0, body.coyote - STEP_MS);
  if (contact.grounded) {
    body.vy = 0;
    body.usedWings = false;
    body.holding = false;
    body.wallLock = 0;
    body.wallCoyote = 0;
    body.sliding = 0;
  } else if (contact.ceiling) body.vy = 0;
  return contact;
}
