// NPC conversations: which lines and topics an NPC offers for the campaign state (ported from V1
// src/game/npcs.js), and the talk state that runs on the simulation tick so the verifier can drive
// it. The DOM overlay in main.js only draws what this state holds.
import {
  ASK, confides, FINAL_WARNING, HEART, MAELIS_HUM, MAELIS_READ, NAMES, RELIC_REACTIONS, RELIC_TOPICS,
  ROLAND_CHALLENGE, ROLAND_REDEEMED_LINE, ROLAND_STIFF, VESPERA_LOWER_ROAD_GUARDED, ROLAND_WITNESS_LINE, SACRIFICE_STAGES, STAGES, TITLES,
  VESPERA_LOWER_ROAD, VESPERA_TREMBLING,
} from "./narrative.js";
import { FIGURES } from "./npc-rig.js";

// Campaign fields read here: kills (unique Keeper deaths), gates (Relics given), pages
// (Confession ids found, 0-6), presented, rolandRedeemed, witness. `pageTitle(i)` names a page.
export function conversation(id, s, pageTitle = null) {
  const k = Math.min(s.kills.length, 7), loss = s.gates.filter(Boolean).length;
  const view = { k, loss, p: s.pages.length, n: s.presented.length };
  if (id === "vespera" && k === 7) return { pages: [FINAL_WARNING], topics: [], title: "The Empty Perch" };
  const band = loss === 0 ? null : loss < 4 ? "early" : loss < 7 ? "late" : "all";
  const greeting = id === "roland" && s.rolandRedeemed
    ? [STAGES.roland[k], s.witness ? ROLAND_WITNESS_LINE : ROLAND_REDEEMED_LINE]
    : [id === "roland" && !view.n && ROLAND_STIFF.greetings[k] || STAGES[id][k]];
  const sacrifice = band && (id === "roland" && !view.n && ROLAND_STIFF[band] || SACRIFICE_STAGES[id][band]);
  const pages = [...greeting, sacrifice].filter(Boolean);

  const topics = ASK[id].filter(([, , when]) => !when || when(view)).map(([label, line]) => [label, line]);
  const trusted = confides[id](view);
  for (const relic of ["wings", "lantern"]) if (trusted && s.gates.includes(relic)) topics.push(RELIC_REACTIONS[id][relic]);
  for (const [who, relic, label, line] of RELIC_TOPICS) if (trusted && who === id && s.gates.includes(relic)) topics.push([label, line]);
  if (id === "vespera") {
    if (loss >= 5) topics.push(VESPERA_TREMBLING);
    if (s.pages.length) topics.push(trusted ? VESPERA_LOWER_ROAD : VESPERA_LOWER_ROAD_GUARDED);
  }
  if (id === "maelis") {
    topics.push(["Listen to my heart", HEART[loss]]);
    if (loss >= 4 && s.pages.length >= 2) topics.push(MAELIS_HUM);
    if (pageTitle) for (const i of s.pages) topics.push([`Read her ${pageTitle(i)}`, `${pageTitle(i)}. ${MAELIS_READ}`]);
  }
  if (id === "roland" && s.presented.length) {
    const n = s.presented.length;
    topics.push(["Challenge the roll", ROLAND_CHALLENGE[s.witness ? 3 : s.rolandRedeemed ? 2 : n < 4 ? 0 : 1]]);
  }
  if (id === "roland" && s.rolandRedeemed) topics.push(["Ask where he stands", s.witness
    ? "Beside you. Not behind a desk, and not behind an order."
    : "My name is under theirs on every page. Carry them below with you. His authority will not stand against them."]);
  const title = id === "roland" ? (s.witness ? "Sworn Witness" : s.rolandRedeemed ? "Penitent Ally" : TITLES.roland) : TITLES[id];
  return { pages, topics, title };
}

// ---- Talking ----

export const TALK_RANGE = 24;            // px either side of the drawn figure
export const LETTERS_PER_TICK = 0.6;     // V1 typed one letter per 28 ms
const CHIME_TICKS = 7;                   // at most one voice chime per 7 ticks
export const LEAVE = "Leave";

// Where the figure stands: its station mark plus the rig's offset.
export const speakerX = npc => npc.x + (FIGURES[npc.id]?.dx ?? 0);

// The NPC the Vessel can talk to: grounded at the NPC's floor, within range of the figure.
export function speakerAt(room, player) {
  if (!player.b.grounded) return null;
  return room.npcs.find(n => Math.abs(player.feet - n.feet) < 2 && Math.abs(player.x - speakerX(n)) <= TALK_RANGE) ?? null;
}

// One conversation. `page` is the line on screen; `age` counts ticks since it began typing.
// Topics show once the greeting pages are read; picking one shows its line, then the topics return.
// A topic's line may instead be an action (a function given the Talk), which can set new pages and
// topics: the Relic altar (altar.js) builds its choice and confirmation that way. `c` replaces the
// NPC conversation for a speaker that is not an NPC.
export class Talk {
  constructor(npc, campaign, cue = () => {}, c = conversation(npc.id, campaign)) {
    Object.assign(this, {
      npc, id: npc.id, name: c.name ?? NAMES[npc.id] ?? npc.name, title: c.title, cue, silent: Boolean(c.silent),
      queue: [...c.pages], topics: [...c.topics, [LEAVE, null]], heard: new Set(),
      choice: 0, menu: false, page: null, age: 0, lastChime: -CHIME_TICKS, closed: false, pick: null, press: false,
    });
    this.next();
  }

  get letters() { return this.page ? Array.from(this.page) : []; }
  get shown() { return Math.min(this.letters.length, Math.floor(this.age * LETTERS_PER_TICK)); }
  get typed() { return this.shown >= this.letters.length; }

  // The line to show: the page being typed, or in the topics menu the last line spoken.
  get line() { return this.page ?? this.last ?? ""; }

  next() {
    if (this.page) this.last = this.page;
    this.page = this.queue.shift() ?? null;
    this.age = 0;
    this.menu = !this.page;
  }

  choose(i) {
    const [label, line] = this.topics[i];
    if (label === LEAVE) { this.closed = true; return; }
    if (typeof line === "function") { this.choice = 0; line(this); return; }
    this.heard.add(label);
    this.choice = i;
    this.queue = [line];
    this.next();
  }

  // input: { confirm, cancel, up, down } as fresh presses this tick.
  step(input) {
    if (this.closed) return;
    if (this.pick !== null) {
      const i = this.pick;
      this.pick = null;
      if (this.menu && i >= 0 && i < this.topics.length) return this.choose(i);
    }
    if (input.cancel) { this.closed = true; return; }
    if (this.press) { this.press = false; input = { ...input, confirm: true }; }
    if (!this.menu) {
      // Reduced motion: each line arrives whole, so the first press turns the page.
      if (this.instant) this.age = Math.max(this.age, Math.ceil(this.letters.length / LETTERS_PER_TICK) - 1);
      const before = this.shown;
      this.age++;
      const now = this.shown;
      if (!this.silent && now > before && /\p{L}/u.test(this.letters[now - 1]) && this.age - this.lastChime >= CHIME_TICKS) {
        this.lastChime = this.age;
        this.cue(`voice:${this.id}`);
      }
      if (input.confirm) {
        if (!this.typed) this.age = Math.ceil(this.letters.length / LETTERS_PER_TICK);
        else this.next();
      }
      return;
    }
    const n = this.topics.length;
    if (input.up) this.choice = (this.choice + n - 1) % n;
    if (input.down) this.choice = (this.choice + 1) % n;
    if (input.confirm) this.choose(this.choice);
  }
}
