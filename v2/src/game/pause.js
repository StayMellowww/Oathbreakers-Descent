// The pause menu (5.13): Esc, or Menu on a pad. The game stands still behind it.
export const PAUSE_LABELS = { resume: "Resume", sound: "Sound", screen: "Full screen", title: "Leave to the title", quit: "Quit the game" };

export class Pause {
  choice = 0;
  asked = null;
  constructor({ story = false, desktop = false } = {}) {
    this.options = ["resume", "sound", "screen", ...(story ? ["title"] : []), ...(desktop ? ["quit"] : [])];
  }

  // Returns the option carried out, or null. Leaving asks once more: the Vessel wakes at its last save.
  step({ up, down, confirm, cancel, pick } = {}) {
    const n = this.options.length;
    if (up || down) { this.choice = (this.choice + (down ? 1 : n - 1)) % n; this.asked = null; }
    if (cancel) { if (this.asked) { this.asked = null; return null; } return "resume"; }
    if (Number.isInteger(pick) && pick >= 0 && pick < n) { if (pick !== this.choice) this.asked = null; this.choice = pick; }
    else if (!confirm) return null;
    const id = this.options[this.choice];
    if ((id === "title" || id === "quit") && this.asked !== id) { this.asked = id; return null; }
    return id;
  }
}
