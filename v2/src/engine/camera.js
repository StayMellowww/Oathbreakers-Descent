import { CONFIG } from "../config.js";
import { JUMP_RISE } from "./physics.js";

// Owner (2026-12-05): any fall deeper than a standing full jump shakes, and deeper falls shake harder.
// A standing full jump lands from JUMP_RISE (43.25 px); half a pixel of slack absorbs rounding.
export const SHAKE_FALL_START = JUMP_RISE + 0.5;
export const SHAKE_MAX = 7;
export const SHAKE_FALL_SCALE = 40; // px of extra fall per extra pixel of shake
const clamp = (value, max) => Math.max(0, Math.min(value, max));

export class Camera {
  x = 0;
  y = 0;
  shakeX = 0;
  shakeY = 0;
  landing = 0;
  strike = 0;
  strikeX = 0;
  time = 0;

  // Rooms are at most one screen tall, so the camera only scrolls horizontally, and vertical travel happens through
  // stacked-room transitions. The finale's climbing rooms alone scroll up and down (owner, 2026-12-22).
  follow(room, player, snap = false) {
    const maxX = Math.max(0, room.width - CONFIG.width);
    const x = clamp(player.x - CONFIG.width / 2, maxX);
    const approach = snap ? 1 : 0.2;
    this.x = Math.abs(this.x - x) < 0.1 ? x : clamp(this.x + (x - this.x) * approach, maxX);
    this.y = room.height > CONFIG.height ? this.rise(room, player, snap) : 0;
  }

  // Up and down by footing, not by every hop: the ground last stood on sits at y 225 of the frame, and the frame moves
  // off it only for a body well above it or falling below it. `sky.hold` keeps the climb's first screen still.
  rise(room, player, snap) {
    const most = room.height - CONFIG.height;
    if (snap || player.b.grounded) this.ground = player.feet;
    const focus = player.feet < this.ground - 56 ? player.feet + 56 : player.feet > this.ground + 8 ? player.feet - 8 : this.ground;
    const y = room.sky?.hold !== undefined && !room.sky.begun ? room.sky.hold : clamp(focus - 225, most);
    return snap || Math.abs(this.y - y) < 0.1 ? y : clamp(this.y + (y - this.y) * 0.1, most);
  }

  reset(room, player) {
    this.landing = this.strike = this.shakeX = this.shakeY = this.time = 0;
    this.follow(room, player, true);
  }

  // A fall just past a standing full jump shakes by 1 px; each further 40 px adds 1 px, up to 7 px
  // (reached at about 284 px).
  land(distance) {
    const amplitude = distance > SHAKE_FALL_START ? Math.min(SHAKE_MAX, 1 + (distance - SHAKE_FALL_START) / SHAKE_FALL_SCALE) : 0;
    this.landing = Math.max(amplitude, this.landing);
    return amplitude;
  }

  hit(direction, heavy) {
    this.strike = heavy ? 6 : 3.5;
    this.strikeX = Math.sign(direction) || 1;
  }

  // A blow that shakes the room itself (a boss's strike), in px.
  jolt(amplitude) { this.landing = Math.max(this.landing, Math.min(SHAKE_MAX, amplitude)); }

  animate(elapsed, reduced) {
    this.time += elapsed;
    this.landing *= Math.exp(-elapsed / 90);
    this.strike *= Math.exp(-elapsed / 56);
    this.shakeX = reduced ? 0 : Math.round(this.strike * this.strikeX * Math.cos(this.time / 17));
    this.shakeY = reduced ? 0 : Math.round(this.landing * Math.cos(this.time / 22));
  }
}
