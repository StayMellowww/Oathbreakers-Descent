// Movement smoothing for screens faster than 60 Hz (5.13; owner, 2026-12-22). The rules still step 60 times a
// second. Between two steps the picture shows everything that moves part of the way from where it was to where it is,
// the camera with it, then puts the numbers back: no rule ever reads a blended position. On a 60 Hz screen it stays
// off, because it would only add delay.
const JUMP = 24; // px in one tick: a door, a respawn or a teleport, shown at once
const AXES = ["x", "y"];

function* holders(game) {
  yield game.camera;
  yield game.player.b;
  yield* game.room.decks ?? [];
  for (const a of [...(game.room.actors ?? []), ...(game.room.hazards ?? [])]) {
    yield a;
    if (a.b) yield a.b;
    // What it has thrown: any list of things that have a place.
    for (const value of Object.values(a)) if (Array.isArray(value)) for (const o of value) if (o && typeof o === "object") yield o;
  }
}

export class Smoother {
  on = false;
  frameMs = 1000 / 60;
  points = new Map();
  room = null;

  // Watches the screen's own rate; two thresholds, so it never flickers between the two.
  measure(ms) {
    if (!(ms > 0 && ms < 100)) return;
    this.frameMs += (ms - this.frameMs) * 0.05;
    this.on = this.frameMs < (this.on ? 15 : 13.3);
  }

  // Called just before each step.
  remember(game) {
    this.points.clear();
    this.room = game.room;
    if (!this.on) return;
    for (const o of holders(game)) {
      if (this.points.has(o)) continue;
      const x = Object.hasOwn(o, "x") && Number.isFinite(o.x), y = Object.hasOwn(o, "y") && Number.isFinite(o.y);
      if (x || y) this.points.set(o, { x: x ? o.x : null, y: y ? o.y : null });
    }
  }

  // Runs `draw` with everything `part` (0 to 1) of the way through the last step.
  between(game, part, draw) {
    if (!this.on || this.room !== game.room || part >= 1) return draw();
    const moved = [];
    for (const [o, was] of this.points) for (const k of AXES) {
      const now = o[k];
      if (was[k] === null || !Number.isFinite(now) || now === was[k] || Math.abs(now - was[k]) > JUMP) continue;
      moved.push([o, k, now]);
      o[k] = was[k] + (now - was[k]) * part;
    }
    try { return draw(); }
    finally { for (const [o, k, now] of moved) o[k] = now; }
  }
}
