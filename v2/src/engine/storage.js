// The campaign record and its save: the only place V2 reads or writes persistent game state
// (AGENTS.md). Ported from V1's storage contract (validation, a previous copy, a revision check),
// on localStorage so the title screen can tell synchronously whether Continue is available.
// A desktop build swaps the store for its bridge; Node tools pass a memory store.
import { CONFIG } from "../config.js";
import { RELICS } from "../game/armory.js";
import { lostRelics } from "../game/progression.js";
import { BEYOND_ROOMS, ROOM_IDS, SKY_ROOMS } from "../game/rooms.js";

export const SAVE_KEY = CONFIG.IS_DEMO ? "oathbreaker.demo-save" : "oathbreaker.save";
export const PREVIOUS_KEY = `${SAVE_KEY}-previous`;
export const WINGS = 7;
// Where a new campaign begins and where a record without a checkpoint resumes: the Narthex crossing.
export const START_ROOM = "ring";
// The paired passages between wings (WORLD), by their stable IDs.
export const PASSAGES = ["0-4", "1-3", "2-6", "5-5"];
// Levers that change a room for good, once pulled: the cistern's (4.10b).
export const LEVERS = ["cistern"];

export function newCampaign() {
  return {
    version: 1, revision: 0,
    gates: Array(WINGS).fill(null), // gates[wing] = the Relic given at that wing's arch
    kills: [],                       // wing indices of fallen Keepers
    spent: {},                       // wing index -> "weapon" | "ember" (its Remembrance)
    pages: [], presented: [],        // Confession indices found, and presented to Roland
    rolandRedeemed: false, witness: false,
    slots: [0, null], active: 0,
    hp: CONFIG.masksByLoss[0], soul: 0,
    checkpoint: { room: START_ROOM, x: null, feet: null },
    shrines: [],                     // rooms whose shrine candle the Vessel has lit
    locks: [],                       // wings whose lock on the Ring the Vessel has seen break
    opened: false,                   // the Great Door has opened (all seven locks broken, 4.4)
    latches: [],                     // paired passages unbarred from their latch side (4.6b): "0-4"
    levers: [],                      // levers pulled (4.10b): "cistern"
    vespera: null,                   // "dead" or "freed" once her fight is over (5.5)
    regained: [],                    // Relics come home on the Ascent (5.9a)
    torn: false,                     // Nehushtar's tearing-out has been seen (5.9a)
    elapsedTicks: 0, deaths: 0, ending: null,
  };
}

// The title's choice, as the game starts it: Continue resumes the saved record at its checkpoint;
// New Game erases the save, starts a fresh campaign in the Narthex and saves it at once.
export function startFromTitle(game, saves, result, persist) {
  if (result === "continue") game.begin(saves.load() ?? newCampaign(), persist);
  else {
    saves.erase();
    game.begin(newCampaign(), persist);
    game.save();
  }
}

export const owned = (s, id) => id === 0 || (Number.isInteger(id) && id >= 1 && id <= WINGS && s.spent[id - 1] === "weapon");

export function caps(s) {
  const loss = lostRelics(s).length;
  const embers = Object.values(s.spent).filter(v => v === "ember").length;
  return { hp: CONFIG.masksByLoss[loss], soul: 100 - loss * 10 + 2 * embers, power: 20 };
}

const unique = a => Array.isArray(a) && new Set(a).size === a.length;
const wings = a => unique(a) && a.every(i => Number.isInteger(i) && i >= 0 && i < WINGS);
const counter = v => Number.isSafeInteger(v) && v >= 0;
const point = v => v === null || Number.isFinite(v);

// Returns the record, normalised (Wards and Soul clamped to the caps), or throws.
export function validate(s) {
  const fail = why => { throw new Error(`The campaign record could not be validated: ${why}.`); };
  if (!s || typeof s !== "object" || s.version !== 1) fail("unknown version");
  const relicIds = new Set(RELICS.map(r => r.id));
  const given = Array.isArray(s.gates) ? s.gates.filter(Boolean) : [];
  if (!Array.isArray(s.gates) || s.gates.length !== WINGS || !unique(given) || given.some(id => !relicIds.has(id))) fail("gates");
  if (CONFIG.IS_DEMO && s.gates.some((g, i) => g && i !== 0)) fail("demo gates");
  if (!wings(s.kills) || s.kills.some(i => !s.gates[i])) fail("kills");
  if (!s.spent || typeof s.spent !== "object" || Object.entries(s.spent).some(([i, v]) => !s.kills.includes(Number(i)) || !["ember", "weapon"].includes(v))) fail("spent");
  if (!wings(s.pages) || !wings(s.presented) || s.presented.some(i => !s.pages.includes(i))) fail("pages");
  if (s.rolandRedeemed !== (s.presented.length === WINGS)) fail("Roland");
  if (typeof s.witness !== "boolean" || (s.witness && !s.rolandRedeemed)) fail("witness");
  if (!Array.isArray(s.slots) || s.slots.length !== 2 || !s.slots.every(i => i === null || owned(s, i)) ||
    (s.slots[0] !== null && s.slots[0] === s.slots[1]) || ![0, 1].includes(s.active) || !owned(s, s.slots[s.active])) fail("weapons");
  const c = s.checkpoint;
  if (!c || !ROOM_IDS.includes(c.room) || !point(c.x) || !point(c.feet) || (c.x === null) !== (c.feet === null)) fail("checkpoint");
  if (c.room === "outside") fail("checkpoint"); // only Ending B goes there (5.10)
  s.shrines ??= []; // records saved before the shrines (3.6) have none lit
  if (!Array.isArray(s.shrines) || !unique(s.shrines) || s.shrines.some(id => !ROOM_IDS.includes(id))) fail("shrines");
  s.locks ??= []; // records saved before 3.7 have seen no lock break
  if (!wings(s.locks) || s.locks.some(i => !s.kills.includes(i))) fail("locks");
  s.opened ??= false; // records saved before 4.4 have not seen the Door open
  if (typeof s.opened !== "boolean" || (s.opened && s.locks.length !== WINGS)) fail("door");
  if (!s.opened && (BEYOND_ROOMS.includes(c.room) || s.shrines.some(id => BEYOND_ROOMS.includes(id)))) fail("beyond the Door");
  s.latches ??= []; // records saved before 4.6b have opened no passage
  if (!unique(s.latches) || s.latches.some(id => !PASSAGES.includes(id))) fail("latches");
  s.levers ??= []; // records saved before 4.10b have pulled none
  if (!unique(s.levers) || s.levers.some(id => !LEVERS.includes(id))) fail("levers");
  s.vespera ??= null; // records saved before 5.5 have not met her
  if (![null, "dead", "freed"].includes(s.vespera) || (s.vespera && !s.opened) || (s.vespera === "freed" && !s.rolandRedeemed)) fail("Vespera");
  if (s.shrines.includes("outside")) fail("shrines");
  s.regained ??= []; s.torn ??= false; // records saved before 5.9a have not met Nehushtar
  if (!unique(s.regained) || s.regained.some(id => !given.includes(id)) || (s.regained.length && s.vespera !== "freed")) fail("regained Relics");
  if (typeof s.torn !== "boolean") fail("the tearing-out");
  // Only the Ascent keeps a checkpoint: where the Vessel wakes, and its shrine.
  if ((SKY_ROOMS.includes(c.room) || s.shrines.some(id => SKY_ROOMS.includes(id))) && (s.vespera !== "freed" || !s.torn || [c.room, ...s.shrines].some(id => SKY_ROOMS.includes(id) && id !== "ascent"))) fail("above the gate");
  if (!counter(s.revision) || !counter(s.elapsedTicks) || !counter(s.deaths)) fail("counters");
  if (s.ending !== null && (s.kills.length !== WINGS || !["A", "B"].includes(s.ending?.id) || ![s.ending.ticks, s.ending.deaths, s.ending.kills, s.ending.pages, s.ending.presented].every(counter) || !wings((s.ending.forged ?? [null]).map(i => i - 1)) || typeof s.ending.seen !== "boolean")) fail("ending");
  if (!Number.isFinite(s.hp) || !Number.isFinite(s.soul)) fail("health");
  const cap = caps(s);
  s.hp = Math.max(1, Math.min(cap.hp, Math.round(s.hp)));
  s.soul = Math.max(0, Math.min(cap.soul, s.soul));
  return s;
}

function browserStore() {
  if (globalThis.__OATH_DESKTOP__) return globalThis.__OATH_DESKTOP__; // the desktop app's save files (5.13)
  try { return globalThis.localStorage ?? null; } catch { return null; }
}

// A store with getItem/setItem/removeItem; Node tools use this one.
export function memoryStore(seed = {}) {
  const data = new Map(Object.entries(seed));
  return {
    getItem: k => data.has(k) ? data.get(k) : null,
    setItem: (k, v) => { data.set(k, String(v)); },
    removeItem: k => { data.delete(k); },
  };
}

function read(store, key) {
  const text = store.getItem(key);
  if (text === null) return null;
  return validate(JSON.parse(text));
}

export class Saves {
  constructor(store = browserStore()) { this.store = store; }

  // A readable save exists (the current copy, or the previous one if the current is damaged).
  get exists() { return Boolean(this.load()); }

  // The saved record, or the previous copy when the current one fails to parse or validate.
  // Null when there is none (or no storage at all, as in some private modes).
  load() {
    if (!this.store) return null;
    for (const key of [SAVE_KEY, PREVIOUS_KEY]) {
      try {
        const record = read(this.store, key);
        if (record) return { ...record, recovered: key === PREVIOUS_KEY || undefined };
      } catch { /* damaged: try the previous copy */ }
    }
    return null;
  }

  // Write a validated copy of the record, keeping the one it replaces as the previous copy.
  // A revision mismatch means another tab saved in between: refuse rather than overwrite.
  write(record) {
    if (!this.store) return { ok: false, reason: "Saving is blocked in this browser." };
    const next = validate(structuredClone({ ...record, recovered: undefined }));
    delete next.recovered;
    let current = null;
    try { current = read(this.store, SAVE_KEY); } catch { current = null; }
    if (current && current.revision !== next.revision) return { ok: false, reason: "Another tab saved this campaign. Reload to continue." };
    next.revision++;
    try {
      if (current) this.store.setItem(PREVIOUS_KEY, JSON.stringify(current));
      this.store.setItem(SAVE_KEY, JSON.stringify(next));
    } catch (failure) {
      return { ok: false, reason: failure.message };
    }
    record.revision = next.revision;
    return { ok: true, revision: next.revision };
  }

  // New Game over an existing save: the old campaign is kept as the previous copy once.
  erase() {
    if (!this.store) return;
    const text = this.store.getItem(SAVE_KEY);
    if (text !== null) this.store.setItem(PREVIOUS_KEY, text);
    this.store.removeItem(SAVE_KEY);
  }
}
