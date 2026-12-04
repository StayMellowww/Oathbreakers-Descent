import { CONFIG } from "../config.js";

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

  follow(room, player, snap = false) {
    const maxX = Math.max(0, room.width - CONFIG.width);
    const maxY = Math.max(0, room.height - CONFIG.height);
    const x = clamp(player.x - CONFIG.width / 2, maxX);
    const y = clamp(player.feet - player.b.h / 2 - CONFIG.height / 2, maxY);
    const approach = snap ? 1 : 0.2;
    this.x = Math.abs(this.x - x) < 0.1 ? x : clamp(this.x + (x - this.x) * approach, maxX);
    this.y = Math.abs(this.y - y) < 0.1 ? y : clamp(this.y + (y - this.y) * approach, maxY);
  }

  reset(room, player) {
    this.landing = this.strike = this.shakeX = this.shakeY = this.time = 0;
    this.follow(room, player, true);
  }

  land(distance) {
    const amplitude = Math.max(0, Math.min(7, (distance - 40) / 24));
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
