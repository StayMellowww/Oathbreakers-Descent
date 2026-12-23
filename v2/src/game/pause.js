// The pause menu (5.13): Esc, or Menu on a pad. The game stands still behind it. Its Settings hold the volumes and,
// a page further in, every key and button (owner, 2026-12-22). The title screen opens the same Settings.
import { ACTIONS, PAD_ACTIONS, VOLUMES } from "../engine/settings.js";
export const PAUSE_LABELS = { resume: "Resume", settings: "Settings", screen: "Full screen", controls: "Controls", back: "Back", defaults: "Restore defaults", title: "Return to title", quit: "Quit game" };
export const VOLUME_IDS = VOLUMES.map(([id]) => id);

export class Pause {
  choice = 0;
  asked = null;
  binding = null;   // the action waiting for its new key or button
  pad = false;      // a controller is in hand: Controls shows its buttons instead of the keys
  constructor({ story = false, desktop = false, page = "pause" } = {}) {
    this.first = page;
    this.page = page;
    this.root = ["resume", "settings", ...(story ? ["title"] : []), ...(desktop ? ["quit"] : [])];
  }

  get actions() { return (this.pad ? PAD_ACTIONS : ACTIONS).map(a => a.id); }
  get options() {
    return this.page === "settings" ? [...VOLUME_IDS, "screen", "controls", "back"] : this.page === "controls" ? [...this.actions, "defaults", "back"] : this.root;
  }
  // The Controls page is two columns, with the last two rows side by side under them.
  get half() { return Math.ceil(this.actions.length / 2); }

  open(page, at = 0) { this.page = page; this.choice = at; this.asked = null; this.binding = null; }
  back() {
    if (this.page === this.first) return "resume";
    if (this.page === "controls") this.open("settings", VOLUME_IDS.length + 1);
    else this.open("pause", 1);
    return null;
  }

  // Returns what is to be carried out, or null: an option's id, or { volume, by } or { volume, to }.
  // Leaving asks once more: the Vessel wakes at its last save.
  step({ up, down, left, right, confirm, cancel, pick, to } = {}) {
    if (this.binding) return null;
    let n = this.options.length;
    if (this.choice >= n) this.choice = n - 1;
    if (cancel) { if (this.asked) { this.asked = null; return null; } return this.back(); }
    const from = this.choice;
    if (this.page === "controls" && (up || down || left || right)) this.wander(left ? -1 : right ? 1 : 0, up ? -1 : down ? 1 : 0);
    else if (up || down) this.choice = (this.choice + (down ? 1 : n - 1)) % n;
    if (this.choice !== from) this.asked = null;
    const loud = id => this.page === "settings" && VOLUME_IDS.includes(id);
    if (Number.isInteger(pick) && pick >= 0 && pick < n) {
      if (pick !== this.choice) this.asked = null;
      this.choice = pick;
      if (loud(this.options[pick])) return Number.isInteger(to) ? { volume: this.options[pick], to } : null;
    } else if (loud(this.options[this.choice])) return left || right ? { volume: this.options[this.choice], by: right ? 1 : -1 } : null;
    else if (!confirm) return null;
    const id = this.options[this.choice];
    if (id === "settings" || id === "controls") { this.open(id); return null; }
    if (id === "back") return this.back();
    if (this.page === "controls" && id !== "defaults") { this.binding = id; return null; }
    if ((id === "title" || id === "quit" || id === "defaults") && this.asked !== id) { this.asked = id; return null; }
    if (id === "defaults") this.asked = null;
    return id;
  }

  wander(dx, dy) {
    const n = this.actions.length, half = this.half, i = this.choice, foot = i >= n;
    if (dx) {
      if (foot) { this.choice = n + (i === n ? 1 : 0); return; }
      this.choice = i < half ? Math.min(n - 1, i + half) : i - half;
      return;
    }
    const col = foot ? i - n : i < half ? 0 : 1, start = col ? half : 0, end = col ? n - 1 : half - 1;
    if (foot) this.choice = dy < 0 ? end : start;
    else this.choice = i + dy < start || i + dy > end ? n + col : i + dy;
  }
}
