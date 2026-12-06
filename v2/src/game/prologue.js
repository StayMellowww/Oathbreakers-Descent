// The prologue shown before the descent: the world as the common folk know it, which is the
// Church's version (docs/design/STORY.md). The truth (a demon on the throne, heroes not traitors)
// is left for the NPCs and the Confessions to reveal.
//
// Each panel fades in; a press finishes the fade, then turns the panel. Cancel asks once
// (`confirmSkip`), and a second cancel skips to the end.
// `art` names the panel's picture: v2/assets/prologue/<art>.webp (the owner's mockups, or
// generated in their style; shipped by owner exception; sources and picks in docs/reviews/m02b/prologue/).

export const PROLOGUE = [
  { art: "aftermath", text: "For an age, Heaven and Hell made war upon the world. Mankind's armies fell, and the fields burned as ever more demons climbed from the Abyss to meet them." },
  { art: "reliquary", text: "The survivors fled across the last bridge to the Grand Reliquary, mankind's final stronghold, and the Church stood between them and the dark. At its head stood His Eminence, the Archbishop." },
  { art: "miracle", text: "Then came the miracle. Light broke from the heavens above the Reliquary, and under the Archbishop's banners mankind marched out again, the angels beside them. The demons were driven back into the Abyss." },
  { art: "victory", text: "The war was won. As the last fires burned down, the people knelt before the Reliquary and called him their saviour, and its bells rang for a year." },
  // PLACEHOLDER ART: the betrayal panel shows the seven heroes before their designs are final
  // (pre- or post-corruption, boss forms). Replace it once the Keepers are designed (STATUS.md).
  { art: "betrayal", placeholder: true, text: "Then seven of his champions turned traitor. Ten years ago, corrupted by the very Sins they had sworn to fight, they struck at His Eminence in his own sanctum and sealed him behind the Great Door." },
  { art: "wings", text: "The seven hid themselves in seven wings below, behind seven doors, each sealed with their own sin: Wrath, Pride, Gluttony, Sloth, Greed, Envy and Lust. Their followers were put in chains, as traitors must be." },
  { art: "vessel", text: "While the seven live, the Door stays shut. So Brother Cassian, the Church's smith, was commanded to build a servant that could walk where no mortal could: a saint of black linen and salt, strung on his frame among his notes. A Vessel." },
  // The closing charge sits centred over the Vessel starting down into the Abyss, where the game
  // begins (the owner's final-card mockup).
  { art: "descent", final: true, text: "You were sworn at your forging to the Church's service. Go down into the seven wings and put the heretical traitors to death.\nFulfil the purpose for which you were made." },
];

export const FADE_MS = 900;      // each panel fades in over this long
export const FINAL_MS = 1600;    // the closing charge fades in slower
export const TITLE_MS = 1200;    // the title and its menu fade in over the clean descent art
export const TITLE_OPTIONS = ["new", "continue"];

// After the closing charge the prologue becomes the title screen: the descent art without its
// shade, the game's title, and New Game / Continue. Skipping the prologue lands here too.
// `title: true` starts on the title screen (a returning player). Continue is only selectable
// when `canContinue` (a save exists); New Game over a save asks for a second press (`confirmNew`).
export class Prologue {
  constructor(panels = PROLOGUE, { title = false, canContinue = false } = {}) {
    Object.assign(this, { panels, index: 0, age: 0, done: false, instant: false, press: false, skip: false, confirmSkip: false,
      title: false, choice: 0, pick: null, result: null, canContinue, confirmNew: false });
    if (title) this.toTitle();
  }

  get panel() { return this.panels[this.title ? this.panels.length - 1 : this.index] ?? null; }
  get fade() { return this.title ? TITLE_MS : this.panel?.final ? FINAL_MS : FADE_MS; }
  // 0 to 1: how far the current panel (or the title) has faded in.
  get alpha() { return this.instant ? 1 : Math.min(1, this.age / this.fade); }

  toTitle() {
    Object.assign(this, { title: true, index: this.panels.length - 1, age: 0, confirmSkip: false, choice: 0 });
  }

  // input: { confirm, cancel, up, down } as fresh presses; ms: real time since the last step.
  step(input, ms) {
    if (this.done) return;
    if (this.title) return this.stepTitle(input, ms);
    if (this.skip || input.cancel) {
      this.skip = false;
      if (this.confirmSkip) return this.toTitle();
      this.confirmSkip = true;
    }
    const confirm = input.confirm || this.press;
    this.press = false;
    if (confirm) this.confirmSkip = false;
    this.age += ms;
    if (!confirm) return;
    if (this.alpha < 1) { this.age = this.fade; return; }
    if (this.index + 1 >= this.panels.length) return this.toTitle();
    this.index++;
    this.age = 0;
  }

  stepTitle(input, ms) {
    this.skip = false;
    this.age += ms;
    const n = TITLE_OPTIONS.length;
    if (this.pick !== null) { const i = this.pick; this.pick = null; if (i >= 0 && i < n) { this.choice = i; this.press = true; } }
    const confirm = input.confirm || this.press;
    this.press = false;
    if (input.up) this.choice = (this.choice + n - 1) % n;
    if (input.down) this.choice = (this.choice + 1) % n;
    if (input.up || input.down || input.cancel) this.confirmNew = false;
    if (!confirm) return;
    if (this.alpha < 1) { this.age = this.fade; return; }
    const option = TITLE_OPTIONS[this.choice];
    if (option === "continue" && !this.canContinue) return;
    if (option === "new" && this.canContinue && !this.confirmNew) { this.confirmNew = true; return; }
    this.result = option;
    this.done = true;
  }
}
