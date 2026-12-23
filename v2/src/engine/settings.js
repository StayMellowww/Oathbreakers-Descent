// What the player has set: how loud each kind of sound is, and which key or button does what. Kept apart from the
// saved game (storage.js), so a new game, the demo and the full game all share it. Nothing here touches the rules:
// input.js turns whatever was pressed back into the default key or button before the game sees it.
export const SETTINGS_KEY = "oathbreaker.settings";
export const LOUD = 10;   // steps on a volume; 10 is the mix as it was made
export const VOLUMES = [["master", "Overall"], ["music", "Music"], ["effects", "Effects"], ["ambience", "Surroundings"]];
// What the ear hears as even steps: the gain falls faster than the number.
export const gainOf = step => (Math.max(0, Math.min(LOUD, step)) / LOUD) ** 1.7;

// Every action, its default keys (the first is the one shown and rebound; the second stays beside it) and its button.
export const ACTIONS = [
  { id: "left", name: "Left", keys: ["KeyA", "ArrowLeft"] },
  { id: "right", name: "Right", keys: ["KeyD", "ArrowRight"] },
  { id: "up", name: "Up, talk, enter", keys: ["KeyW", "ArrowUp"] },
  { id: "down", name: "Down", keys: ["KeyS", "ArrowDown"] },
  { id: "jump", name: "Jump", keys: ["Space"], pad: 0 },
  { id: "attack", name: "Attack", keys: ["KeyJ"], pad: 2 },
  { id: "dash", name: "Dash", keys: ["ShiftLeft", "ShiftRight"], pad: 5 },
  { id: "technique", name: "Technique", keys: ["KeyK"], pad: 3 },
  { id: "focus", name: "Focus (hold)", keys: ["KeyL"] },
  { id: "guard", name: "Guard", keys: ["KeyU"], pad: 6 },
  { id: "swap", name: "Swap weapon", keys: ["KeyQ"], pad: 4 },
  { id: "art", name: "Censer art", keys: ["KeyC"], pad: 10 },
  { id: "miracle", name: "Miracle", keys: ["KeyM"], pad: 11 },
  { id: "inventory", name: "Inventory", keys: ["KeyI"], pad: 8 },
  { id: "sound", name: "Sound on or off", keys: ["KeyV"] },
];
const byId = Object.fromEntries(ACTIONS.map(a => [a.id, a]));
export const PAD_ACTIONS = ACTIONS.filter(a => a.pad !== undefined);
const PAD_BUTTONS = [...PAD_ACTIONS.map(a => a.pad), 1, 7].sort((a, b) => a - b);   // Menu and the D-pad stay as they are

// Esc always opens and closes the menu, and the browser or Windows wants the rest.
const KEPT = /^(Escape|F\d+|Meta.*|ContextMenu|PrintScreen|CapsLock|NumLock|ScrollLock|Pause|Power|Sleep|Audio.*|Media.*|Browser.*|Launch.*|)$/;
export const mayBind = code => typeof code === "string" && code.length < 24 && !KEPT.test(code);

const NAMES = { Space: "Space", ArrowLeft: "←", ArrowRight: "→", ArrowUp: "↑", ArrowDown: "↓", ShiftLeft: "Left Shift", ShiftRight: "Right Shift", ControlLeft: "Left Ctrl", ControlRight: "Right Ctrl", AltLeft: "Left Alt", AltRight: "Right Alt",
  Semicolon: ";", Quote: "'", Comma: ",", Period: ".", Slash: "/", Backslash: "\\", BracketLeft: "[", BracketRight: "]", Minus: "-", Equal: "=", Backquote: "`", IntlBackslash: "\\", Enter: "Enter", Tab: "Tab", Backspace: "Backspace", Delete: "Delete" };
export const keyName = code => !code ? "None" : NAMES[code] ?? code.replace(/^Key|^Digit/, "").replace(/^Numpad/, "Num ").replace(/([a-z])([A-Z])/g, "$1 $2");

const memory = () => { const m = new Map(); return { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }; };

export class Settings {
  constructor(store) {
    if (store === undefined) { try { store = globalThis.localStorage; } catch { /* private mode */ } }
    this.store = store ?? memory();
    this.restore();
    try { this.read(JSON.parse(this.store.getItem(SETTINGS_KEY))); } catch { /* unreadable: the defaults stand */ }
  }

  restore() { this.volume = Object.fromEntries(VOLUMES.map(([id]) => [id, LOUD])); this.restoreControls(); }
  restoreControls() {
    this.keys = Object.fromEntries(ACTIONS.map(a => [a.id, a.keys.slice()]));
    this.pad = Object.fromEntries(PAD_BUTTONS.map(b => [b, b]));   // the button's own meaning -> the button that has it
  }

  // Takes only what makes sense; anything else stays at its default.
  read(saved) {
    if (!saved || typeof saved !== "object") return;
    for (const [id] of VOLUMES) { const v = saved.volume?.[id]; if (Number.isInteger(v) && v >= 0 && v <= LOUD) this.volume[id] = v; }
    const keys = ACTIONS.map(a => [a.id, a.keys.map((_, i) => saved.keys?.[a.id]?.[i] ?? null)]), all = keys.flatMap(([, k]) => k.filter(Boolean));
    if (keys.every(([, k]) => mayBind(k[0])) && all.every(mayBind) && new Set(all).size === all.length) this.keys = Object.fromEntries(keys);
    const pad = PAD_BUTTONS.map(b => saved.pad?.[b]);
    if (new Set(pad).size === pad.length && pad.every(b => PAD_BUTTONS.includes(b))) this.pad = Object.fromEntries(PAD_BUTTONS.map((b, i) => [b, pad[i]]));
  }

  save() { try { this.store.setItem(SETTINGS_KEY, JSON.stringify({ volume: this.volume, keys: this.keys, pad: this.pad })); } catch { /* it holds until the page closes */ } }

  turn(id, by) { return this.set(id, this.volume[id] + by); }
  set(id, step) {
    if (!(id in this.volume)) return false;
    const v = Math.max(0, Math.min(LOUD, Math.round(step))), moved = v !== this.volume[id];
    this.volume[id] = v;
    if (moved) this.save();
    return moved;
  }

  // Puts a key on an action. A key another action holds changes places with this one, so nothing is ever left without a key.
  bind(id, code) {
    if (!byId[id] || !mayBind(code)) return null;
    const mine = this.keys[id], was = mine[0];
    if (was === code) return { taken: null };
    let taken = null;
    for (const a of ACTIONS) {
      const at = this.keys[a.id].indexOf(code);
      if (at < 0) continue;
      if (a.id === id) { mine[at] = was; mine[0] = code; this.save(); return { taken: null }; }   // its own second key
      // Another's first key takes this one's old key; a second key is simply let go.
      this.keys[a.id][at] = at === 0 ? was : null;
      if (at === 0) taken = a.id;
    }
    mine[0] = code;
    this.save();
    return { taken };
  }

  bindPad(id, button) {
    const own = byId[id]?.pad;
    if (own === undefined || !PAD_BUTTONS.includes(button)) return null;
    const other = PAD_BUTTONS.find(b => this.pad[b] === button), was = this.pad[own];
    this.pad[own] = button; if (other !== own) this.pad[other] = was;
    this.save();
    return { taken: other === own ? null : PAD_ACTIONS.find(a => a.pad === other)?.id ?? null };
  }

  // What was pressed, as the default key or button that does the same.
  key(code) {
    for (const a of ACTIONS) { const at = this.keys[a.id].indexOf(code); if (at >= 0) return a.keys[at]; }
    return null;
  }
  action(code) { return ACTIONS.find(a => this.keys[a.id].includes(code))?.id ?? null; }
  button(pressed) { for (const b of PAD_BUTTONS) if (this.pad[b] === pressed) return b; return pressed; }

  // How an action's key reads on screen. Two Shifts read as one.
  name(id) {
    const [a, b] = this.keys[id];
    return a?.startsWith("Shift") && b?.startsWith("Shift") ? "Shift" : keyName(a);
  }
  both(id) { const [, b] = this.keys[id], first = this.name(id); return b && first !== "Shift" ? `${first} or ${keyName(b)}` : first; }
}
