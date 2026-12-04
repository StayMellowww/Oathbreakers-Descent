import { CONFIG } from "../config.js";

export const SHAKE_FALL_START = 96;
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

  // Rooms are at most one screen tall, so the camera only scrolls horizontally.
  // Vertical travel happens through stacked-room transitions.
  follow(room, player, snap = false) {
    const maxX = Math.max(0, room.width - CONFIG.width);
    const x = clamp(player.x - CONFIG.width / 2, maxX);
    const approach = snap ? 1 : 0.2;
    this.x = Math.abs(this.x - x) < 0.1 ? x : clamp(this.x + (x - this.x) * approach, maxX);
    this.y = 0;
  }

  reset(room, player) {
    this.landing = this.strike = this.shakeX = this.shakeY = this.time = 0;
    this.follow(room, player, true);
  }

  // Only falls clearly beyond a full 64 px jump shake: the ramp starts above 96 px
  // and reaches the 7 px cap at 320 px.
  land(distance) {
    const amplitude = Math.max(0, Math.min(7, (distance - SHAKE_FALL_START) / 32));
    this.landing = Math.max(amplitude, this.landing);
    return amplitude;
  }

  hit(direction, heavy) {
    this.strike = heavy ? 6 : 3.5;
    this.strikeX = Math.sign(direction) || 1;
  }

  animate(elapsed, reduced) {
    this.time += elapsed;
    this.landing *= Math.exp(-elapsed / 90);
    this.strike *= Math.exp(-elapsed / 56);
    this.shakeX = reduced ? 0 : Math.round(this.strike * this.strikeX * Math.cos(this.time / 17));
    this.shakeY = reduced ? 0 : Math.round(this.landing * Math.cos(this.time / 22));
  }
}
