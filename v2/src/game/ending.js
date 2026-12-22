// Ending A, The Seal of Ash (Milestone 5.6; docs/design/STORY.md, The finale). Vespera is dead and still bound, and with
// her chain gone the seal on the gate is failing. The Vessel carries seven Sins, and the seal has seven places. It steps in,
// and shuts the Archbishop in with itself. Then the epilogue, told over the rooms it leaves behind, and the penance summary.
//
// The ending is saved the moment it is chosen, with the record put back to the shrine before Vespera's fight, so that
// nothing after it can lose the save: closed at any later beat, the game opens again on the epilogue until it is read.
import { RELICS, WEAPONS } from "./armory.js";
import { caps } from "../engine/storage.js";
import { startRing, stepRoad } from "./ending-road.js";

// The sealed gate in her hall: where it stands, and the round seal across its bars.
export const GATE = { x: 556, feet: 312, w: 84, h: 196, seal: { y: 206, r: 17 } };

export const SHRINE = { room: "door-passage", x: 712, feet: 296 };
export const SEALING = { walk: 40, rise: 150, sins: 170, gap: 22, ash: 350, shut: 400, ticks: 500 };
export const PANEL = { fade: 40, black: 20 };
// Once she is dead, and her last scene has played out.
export const endingReady = game => game.campaign?.vespera === "dead" && !game.ending && game.room.actors.every(a => a.kind !== "vespera" || a.timer > 330);

const NUMBER = ["None", "One", "Two", "Three", "Four", "Five", "Six", "Seven"];
// What the Vessel reads at the gate once she is dead, and the choice. Nothing is done until it is chosen twice.
export function sealConversation(game) {
  const n = game.campaign.presented.length;
  const proof = n === 7 ? "You carry the soldiers' testimony, signed by Roland. It would have broken her collar. It cannot bring her back, and it cannot hold this gate."
    : `Roland's name on all seven Confessions would have broken her collar and his authority with it. ${n ? `He has signed ${NUMBER[n].toLowerCase()}.` : "He has signed none."}`;
  return { name: "The sealed gate", title: "Failing", silent: true, pages: [
    "The seal is going dark. Her chain fed it, and she is gone. Behind the bars the breathing is louder, and it is close.",
    proof,
    "The seal has seven empty places, and you carry seven Sins. If you step into it, the gate will shut for good, with him behind it and you inside it.",
  ], topics: [["Step into the seal", talk => {
    talk.queue = ["You will not come out again. Nothing he did will be put right. But he will not get out either."];
    talk.topics = [["Stay, and hold it shut", t => { t.closed = true; game.beginEnding("A"); }], ["Leave", null]];
    talk.next();
  }]] };
}

// The epilogue: a room, where the view stands in it, and what is said over it.
export function epilogue(record) {
  const n = record.presented.length, found = record.pages.length;
  return [
    { room: "gate-hall", x: GATE.x, text: "The gate shuts. The seven Sins go into the seal, and the Vessel stays there to hold them. Behind the bars, the breathing slows." },
    { room: "west-walk", at: "cassian", text: "The Church orders another Vessel from Brother Cassian, in case it is ever needed. He goes back to his anvil and makes nails." },
    { room: "west-walk", at: "maelis", text: found ? "Sister Maelis is told to write that the traitors are dead and the Door is shut. She writes it. Under it she writes what the soldiers said, and hides the book." : "Sister Maelis is told to write that the traitors are dead and the Door is shut. She writes it. She knows there was more to find, and that nobody will look now." },
    { room: "choir-gallery", at: "roland", text: n === 7 ? "Sir Roland has signed all seven Confessions. He nails them to the lift's gate, where everyone must pass them. The Church takes them down each night." : n ? `Sir Roland has signed ${NUMBER[n].toLowerCase()} of the seven Confessions. He asks everyone who comes up from below whether they have found the rest.` : "Sir Roland closes the muster roll. Every order was carried out. He finds that he is still reading the names." },
    { room: "choir-gallery", at: "vespera", text: "Vespera's perch is empty, and nobody in the Church asks why. Some nights there is singing in the Gilded Spire again. There are two voices." },
    { room: "gate-hall", x: GATE.x, final: true, text: "The world is quiet for a long time.\nBehind the gate, he is still there. He is patient." },
  ];
}

export function duration(ticks) {
  const s = Math.floor(ticks / 60); return [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map(v => String(v).padStart(2, "0")).join(":");
}
// The penance summary, from what was kept when the ending was chosen.
export function summary(record) {
  const e = record.ending, n = e.presented;
  return { title: e.id === "B" ? "Oathbreaker" : "The Seal of Ash", rows: [
    ["Time", duration(e.ticks)], ["Deaths", String(e.deaths)], ["Keepers fallen", `${e.kills} of 7`], ["Confessions", `${e.pages} of 7 found, ${n} signed`],
  ], relics: record.gates.filter(Boolean).map(id => RELICS.find(r => r.id === id).name), weapons: e.forged.map(i => WEAPONS[i].name),
  note: e.id === "B" ? "Continue wakes you at the shrine, before Vespera's fight. She is chained again, and either ending can still be reached." : n === 7 ? "Continue wakes you at the shrine, before Vespera's fight. You carry what can free her." : "Continue wakes you at the shrine, before Vespera's fight. Her collar breaks only for all seven Confessions, each one signed by Roland." };
}

// ---- The record ---------------------------------------------------------------------------------
// Keeps the ending, and puts the story back to the shrine before her. Returns the record as it was, to undo a failed save.
// Ending B is won in the sky, where every Relic had come home: they and the Ascent's shrine go back too (5.10).
export function commitEnding(record, id) {
  const was = structuredClone(record);
  record.ending = { id, ticks: record.elapsedTicks, deaths: record.deaths, kills: record.kills.length, pages: record.pages.length, presented: record.presented.length,
    forged: Object.keys(record.spent).filter(w => record.spent[w] === "weapon").map(w => Number(w) + 1), seen: false };
  record.vespera = null; record.regained = []; record.shrines = record.shrines?.filter(r => r !== "ascent") ?? []; record.checkpoint = { ...SHRINE }; record.hp = caps(record).hp;
  return was;
}

// ---- Playing it ---------------------------------------------------------------------------------
// stage "sealing" in the hall, then "epilogue" (a press finishes a panel's fade, then turns it), then "summary".
export function startSealing(game) {
  const p = game.player;
  game.ending = { id: "A", stage: "sealing", age: 0, index: 0, from: { x: p.x, feet: p.feet }, panels: epilogue(game.campaign), press: false };
  p.action = null; p.b.vx = p.b.vy = 0;
  game.cue("vespera-note", { x: GATE.x });
}
export function startEpilogue(game) {
  if (game.campaign.ending?.id === "B") return startRing(game);
  game.ending = { id: "A", stage: "epilogue", age: 0, index: 0, panels: epilogue(game.campaign), press: false };
  showPanel(game);
}
function showPanel(game) {
  const e = game.ending, panel = e.panels[e.index];
  if (game.room.id !== panel.room || !e.shown) { game.enter(panel.room); game.room.actors = []; }
  e.shown = true; e.age = 0;
  game.room.sealed = false;
  const npc = panel.at && game.room.npcs.find(n => n.id === panel.at), x = npc?.x ?? panel.x, feet = npc?.feet ?? game.room.spawn?.feet ?? GATE.feet;
  // The Vessel is not there: only the view stands where it would.
  game.player.place(x, feet); game.camera.reset(game.room, game.player);
}
const ease = t => t * t * (3 - 2 * t), clamp = v => Math.max(0, Math.min(1, v));
export function sealingAt(e) {
  const s = SEALING, k = ease(clamp(e.age / s.walk)), up = ease(clamp((e.age - s.walk) / (s.rise - s.walk)));
  return { x: e.from.x + (GATE.x - e.from.x) * k, feet: e.from.feet + (GATE.seal.y + 8 - e.from.feet) * up, up, ash: clamp((e.age - s.ash) / (s.shut - s.ash)), shut: clamp((e.age - s.shut) / 12) };
}
export function stepEnding(game, input) {
  const e = game.ending, p = game.player, press = Boolean(input.jump || input.command === "attack" || e.press);
  e.press = false; e.age++;
  if (e.id === "B" && e.stage !== "summary") return stepRoad(game, input, press);
  if (e.stage === "sealing") {
    const s = SEALING, at = sealingAt(e);
    p.place(at.x, at.feet); p.b.facing = 1;
    if (e.age === s.walk) game.cue("vespera-seal-warn", { x: GATE.x });
    for (let i = 0; i < 7; i++) if (e.age === s.sins + i * s.gap) game.cue("nehushtar-sin", { x: GATE.x, i });
    if (e.age === s.shut) { game.cue("gate-shut", { x: GATE.x }); game.camera.landing = Math.max(game.camera.landing, 5); }
    if (e.age >= s.ticks) startEpilogue(game);
    return;
  }
  if (e.stage === "epilogue") {
    if (!press) return;
    if (e.age < PANEL.black + PANEL.fade) { e.age = PANEL.black + PANEL.fade; return; }
    if (++e.index >= e.panels.length) { e.index = e.panels.length - 1; e.stage = "summary"; e.age = 0; return; }
    showPanel(game); return;
  }
  if (e.stage === "summary" && press && e.age > 30) game.finishEnding();
}
// The music under it (5.11): A's from the first step into the seal; B's once they are outside, not while the Ring falls.
export const endingScene = e => (!e ? null : e.id === "A" ? "ending:A" : e.stage === "ring" ? null : "ending:B");
// 0 clear to 1 black, over the room behind the words.
export const endingVeil = e => (e.id === "B" && e.stage !== "summary" ? e.veil : e.stage === "sealing" ? clamp((e.age - SEALING.ticks + 40) / 40) : e.stage === "epilogue" ? 1 - clamp((e.age - PANEL.black / 2) / PANEL.fade) : 0.72);
export const endingText = e => (e.id === "B" && e.stage !== "summary" ? e.ink : e.stage === "epilogue" ? clamp((e.age - PANEL.black) / PANEL.fade) : 1);
