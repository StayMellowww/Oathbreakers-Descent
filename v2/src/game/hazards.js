// Hazards (Milestone 3.5): the Wrath wing's timing teachers, authored in room data and rebuilt
// with the room, so they start over on every entry. They take no hits; touching one costs a
// Ward that no guard blocks.
//   cart  a slag cart shuttling along a rail between bumpers at a readable pace, 36 px tall like
//         Malakor's charge. Its top is a pogo anchor: pogo off it to cross (a hazard, so a pogo
//         anchor is allowed on the required route, AGENTS).
//   drip  molten iron forming on a chain's hook (the tell), falling, and splashing on the
//         glowing mark below: the phase-two rain in miniature.
import { hitsBox, rect } from "../engine/physics.js";

export const CART = { w: 40, h: 36, speed: 1 };
export const DRIP = { form: 44, splash: 10, period: 150, gravity: 0.25, splashW: 16, splashH: 8 };

class Cart {
  constructor({ id, x0, x1, feet, x = x0, dir = 1 }) {
    Object.assign(this, { id, kind: "cart", x0, x1, feet, x, dir, canTakeHit: false, bumped: null });
  }
  get box() { return rect(this.x - CART.w / 2, this.feet - CART.h, CART.w, CART.h); }
  get pogoAnchors() { return [{ id: this.id, x: this.x, y: this.feet - CART.h, radius: CART.w / 2 }]; }
  step(age, game) {
    this.x += this.dir * CART.speed;
    if (this.x >= this.x1 || this.x <= this.x0) {
      this.x = Math.max(this.x0, Math.min(this.x1, this.x));
      this.dir = -this.dir;
      this.bumped = age;
      game.cue("cart-bump", { x: this.x });
    }
  }
  // A pogo off its top this tick does not count as touching it.
  hurts(player) { return player.pogoHitId !== this.id && hitsBox(this.box, player.b); }
}

class Drip {
  constructor({ id, x, tip, feet, period = DRIP.period, phase = 0 }) {
    const fall = Math.ceil(Math.sqrt((2 * (feet - tip - 4)) / DRIP.gravity));
    Object.assign(this, { id, kind: "drip", x, tip, feet, period, phase, fall, canTakeHit: false });
  }
  // Where the drip is at room tick `age`: forming on the hook, falling, splashing or gone.
  at(age) {
    const t = (age + this.phase) % this.period, { form, splash, gravity } = DRIP;
    if (t < form) return { kind: "form", t, grow: t / form };
    if (t < form + this.fall) { const f = t - form; return { kind: "fall", t: f, y: this.tip + 4 + 0.5 * gravity * f * f }; }
    if (t < form + this.fall + splash) return { kind: "splash", t: t - form - this.fall };
    return { kind: "idle", t };
  }
  // Ticks until the next drop leaves the hook (0 while one is falling or splashing).
  dangerIn(age) {
    const s = this.at(age);
    if (s.kind === "fall" || s.kind === "splash") return 0;
    const t = (age + this.phase) % this.period;
    return s.kind === "form" ? DRIP.form - t : this.period - t + DRIP.form;
  }
  shape(age) {
    const s = this.at(age);
    if (s.kind === "fall") return rect(this.x - 1.5, Math.min(s.y, this.feet - 5), 3, 5);
    if (s.kind === "splash") return rect(this.x - DRIP.splashW / 2, this.feet - DRIP.splashH, DRIP.splashW, DRIP.splashH);
    return null;
  }
  step(age, game) {
    const s = this.at(age);
    if (s.kind === "splash" && s.t === 0) game.cue("drip", { x: this.x, distance: Math.abs(game.player.x - this.x) });
  }
  hurts(player, age) { const shape = this.shape(age); return Boolean(shape && hitsBox(shape, player.b)); }
}

export function makeHazards(specs = []) {
  return specs.map(s => {
    if (s.kind === "cart") return new Cart(s);
    if (s.kind === "drip") return new Drip(s);
    throw new Error(`Unknown hazard ${s.kind}`);
  });
}

// Step the room's hazards one tick and charge the Vessel a Ward for touching one.
export function stepHazards(game) {
  const { room, player } = game;
  room.age = (room.age ?? 0) + 1;
  for (const h of room.hazards ?? []) {
    h.step(room.age, game);
    if (player.hp > 0 && h.hurts(player, room.age)) player.hurt(8, h.x, false);
  }
}
