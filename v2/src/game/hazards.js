// Hazards (Milestone 3.5): the Wrath wing's timing teachers, authored in room data and rebuilt
// with the room, so they start over on every entry. They take no hits; touching one costs a
// Ward that no guard blocks.
//   hammer  a great drop-hammer: it hangs, shudders (the tell), slams, rests and is winched up. Its head is red-hot,
//         so it hurts at any time; its top is a pogo anchor.
//   drip  molten iron forming on a chain's hook (the tell), falling, and splashing on the
//         glowing mark below: the phase-two rain in miniature.
import { hitsBox, rect } from "../engine/physics.js";

export const HAMMER = { w: 48, h: 28, hang: 70, tell: 34, rest: 36, rise: 2, gravity: 0.9 };
export const DRIP = { form: 44, splash: 10, period: 150, gravity: 0.25, splashW: 16, splashH: 8 };

class Hammer {
  // `top` is the head's underside when raised, `feet` the floor it strikes.
  constructor({ id, x, top, feet, phase = 0 }) {
    const drop = feet - top, fall = Math.ceil(Math.sqrt((2 * drop) / HAMMER.gravity)), lift = Math.ceil(drop / HAMMER.rise);
    Object.assign(this, { id, kind: "hammer", x, top, feet, phase, drop, fall, lift, canTakeHit: false,
      cycle: HAMMER.hang + HAMMER.tell + fall + HAMMER.rest + lift });
    this.y = this.at(0).y;
  }
  // Its state at room tick `age`, and the head's underside `y`.
  at(age) {
    let t = (age + this.phase) % this.cycle;
    const { hang, tell, rest, rise, gravity } = HAMMER;
    if (t < hang) return { kind: "hang", t, y: this.top };
    if ((t -= hang) < tell) return { kind: "tell", t, y: this.top };
    if ((t -= tell) < this.fall) return { kind: "fall", t, y: Math.min(this.feet, this.top + 0.5 * gravity * t * t) };
    if ((t -= this.fall) < rest) return { kind: "rest", t, y: this.feet };
    return { kind: "rise", t: t - rest, y: Math.max(this.top, this.feet - (t - rest) * rise) };
  }
  get box() { return rect(this.x - HAMMER.w / 2, this.y - HAMMER.h, HAMMER.w, HAMMER.h); }
  get pogoAnchors() { return [{ id: this.id, x: this.x, y: this.y - HAMMER.h, radius: HAMMER.w / 2 }]; }
  step(age, game) {
    const s = this.at(age);
    this.y = s.y;
    if (Math.abs(game.player.x - this.x) > 360) return;
    if (s.kind === "rest" && s.t === 0) game.cue("drop-hammer", { x: this.x });
    if (s.kind === "tell" && s.t === 0) game.cue("hammer-tell", { x: this.x });
  }
  // A pogo off its top this tick does not count as touching it.
  hurts(player) { return player.pogoHitId !== this.id && hitsBox(this.box, player.b); }
}

class Drip {
  constructor({ id, x, tip, feet, period = DRIP.period, phase = 0 }) {
    const fall = Math.ceil(Math.sqrt((2 * (feet - tip - 4)) / DRIP.gravity));
    Object.assign(this, { id, kind: "drip", x, tip, feet, period, phase, fall, canTakeHit: false, caught: null });
  }
  // Where the drip is at room tick `age`: forming on the hook, falling, splashing or gone.
  at(age) {
    const t = (age + this.phase) % this.period, { form, splash, gravity } = DRIP;
    if (t < form) return { kind: "form", t, grow: t / form };
    // Caught by a deck passing under it (decks.js): it splashes there.
    if (this.caught) { const s = age - this.caught.age; return s < splash ? { kind: "splash", t: s, y: this.caught.y } : { kind: "idle", t }; }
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
    if (s.kind === "splash") return rect(this.x - DRIP.splashW / 2, (s.y ?? this.feet) - DRIP.splashH, DRIP.splashW, DRIP.splashH);
    return null;
  }
  step(age, game) {
    let s = this.at(age);
    if (s.kind === "form") this.caught = null;
    const deck = s.kind === "fall" && (game.room.decks ?? []).find(d => this.x >= d.x && this.x < d.x + d.w && s.y >= d.y && this.tip < d.y);
    if (deck) { this.caught = { age, y: deck.y }; s = this.at(age); }
    if (s.kind === "splash" && s.t === 0) game.cue("drip", { x: this.x, distance: Math.abs(game.player.x - this.x) });
  }
  hurts(player, age) { const shape = this.shape(age); return Boolean(shape && hitsBox(shape, player.b)); }
}

export function makeHazards(specs = []) {
  return specs.map(s => {
    if (s.kind === "hammer") return new Hammer(s);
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
