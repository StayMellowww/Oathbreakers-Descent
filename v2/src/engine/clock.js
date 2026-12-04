import { STEP_MS } from "./physics.js";

export class GameClock {
  last = null;
  elapsed = 0;
  hitStop = 0;

  reset() {
    this.last = null;
    this.elapsed = 0;
    this.hitStop = 0;
  }

  pause() {
    this.last = null;
  }

  advance(now, tick) {
    const elapsed = this.last === null ? 0 : Math.max(0, now - this.last);
    this.last = now;
    let remaining = Math.min(5 * STEP_MS, elapsed);

    while (remaining > 1e-7) {
      if (this.hitStop > 0) {
        const frozen = Math.min(this.hitStop, remaining);
        this.hitStop -= frozen;
        remaining -= frozen;
        continue;
      }
      const untilTick = STEP_MS - this.elapsed;
      if (remaining + 1e-7 < untilTick) {
        this.elapsed += remaining;
        break;
      }
      remaining -= untilTick;
      this.elapsed = 0;
      this.hitStop = tick() ?? 0;
    }
    return elapsed;
  }
}
