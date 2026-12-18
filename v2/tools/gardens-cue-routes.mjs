// Milestone 4.8f proof, run by the verifier: the Gardens' recorded sounds, by the Cloister's method
// (cloister-cue-routes.mjs). Each Gardens room has a bed and its file ships. Syrinx's theme is in two
// parts: the duel loops from her reveal, the lift takes over on the tick her blow bursts the great
// mirror, and both stop when she falls. In whole fights, the seal, the reveal and the fall come once
// each and in order, and every blow comes after its tell's sound. (Each recorded cue's fallback and
// level are checked for every entry of RECORDED by cue-routes.mjs.)
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { BEDS, CathedralAudio, MUSIC_BOSS, RECORDED, SAMPLES } from "../src/engine/audio.js";
import { Practice } from "../src/game/practice.js";
import { buildRoom, ROOM_IDS } from "../src/game/rooms.js";
import { syrinxLifted, V } from "../src/game/syrinx.js";
import { arena, syrinxBot } from "./syrinx-routes.mjs";

const ships = name => SAMPLES.includes(name) && existsSync(new URL(`../assets/audio/${name}.ogg`, import.meta.url));

export const GARDENS_RECORDED = ["syrinx-thrust", "syrinx-land", "syrinx-blades", "syrinx-split", "syrinx-break", "syrinx-glass",
  "syrinx-stagger", "syrinx-burst", "syrinx-defeat", "syrinx-seal", "sentry-thrust", "mirror-moth-sweep"];
const PROCEDURAL = ["syrinx-thrust-tell", "syrinx-vault-tell", "syrinx-vault", "syrinx-blades-tell", "syrinx-burst-tell", "syrinx-glint",
  "syrinx-ring", "syrinx-slip", "syrinx-mask", "syrinx-flinch", "sentry-tell", "mirror-moth-tell", "mirror-moth-fold"];
// Each blow and the sounds that may tell it. Out of the glass, her mask showing in the pane is the tell.
const TOLD = { "syrinx-thrust": ["syrinx-thrust-tell", "syrinx-mask"], "syrinx-vault": ["syrinx-vault-tell", "syrinx-mask"],
  "syrinx-blades": ["syrinx-blades-tell"], "syrinx-burst": ["syrinx-burst-tell"] };

// A stand-in context that counts the loops still playing at its own clock.
function standIn() {
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, cancelScheduledValues() {}, setTargetAtTime() {} });
  const loops = new Map();
  const node = extra => ({ connect: x => x, disconnect() {}, start() { if (this.loop) loops.set(this, Infinity); }, stop(t = 0) { if (loops.has(this)) loops.set(this, t); }, ...extra });
  const context = { currentTime: 0, state: "running", sampleRate: 48000,
    createGain: () => node({ gain: param() }), createOscillator: () => node({ frequency: param(), detune: param(), type: "" }),
    createBufferSource: () => node({ playbackRate: param(), buffer: null, loop: false }), createBiquadFilter: () => node({ frequency: param(), Q: param(), type: "" }) };
  const audio = new CathedralAudio();
  Object.assign(audio, { context, muted: false, combat: context.createGain(), musicBus: context.createGain(), noise: {} });
  return { audio, playing: () => [...loops.values()].filter(t => t > context.currentTime).length, after: s => { context.currentTime += s; } };
}

export function gardensCueChecks() {
  const wing = ROOM_IDS.filter(id => buildRoom(id).wing === 5);
  assert.equal(wing.length, 7, "The Gardens' seven rooms are found");
  for (const id of wing) assert(BEDS[id]?.name === "bed-gardens" && ships("bed-gardens"), `${id} has the Gardens' bed`);
  for (const cue of GARDENS_RECORDED) assert(ships(cue) && RECORDED[cue], `${cue} is recorded and ships`);
  for (const cue of PROCEDURAL) assert(!RECORDED[cue], `${cue} stays procedural`);
  themeChecks();

  const fight = listen({ strike: true }), dodges = [listen({ phase: 1 }), listen({ phase: 2 })], logs = [fight, ...dodges], all = logs.flat();
  const heard = new Set(all.map(l => l.name));
  for (const cue of GARDENS_RECORDED.filter(c => c.startsWith("syrinx-"))) assert(heard.has(cue), `${cue} sounds in some fight`);
  const at = name => fight.filter(l => l.name === name).map(l => l.tick);
  for (const name of ["syrinx-seal", "boss-start", "syrinx-burst", "syrinx-defeat"]) assert.equal(at(name).length, 1, `${name} sounds once in a whole fight`);
  assert(at("syrinx-seal")[0] < at("boss-start")[0] && at("boss-start")[0] < at("syrinx-burst")[0] && at("syrinx-burst")[0] < at("syrinx-defeat")[0], "Seal, reveal, burst, fall");
  assert.equal(fight.lifted, at("syrinx-burst")[0], "The theme lifts on the tick the great mirror bursts");
  assert(at("syrinx-break").length > 0 && at("syrinx-break").every(t => at("syrinx-split").some(s => s < t)), "A reflection breaks only after one has split off");
  const leads = {};
  for (const log of logs) told(log, TOLD, leads);
  // Every landing follows a vault by its flight.
  for (const log of logs) for (const l of log.filter(l => l.name === "syrinx-land"))
    assert(log.some(v => v.name === "syrinx-vault" && l.tick - v.tick === V.vault.flight), "She lands a whole flight after her vault");

  const sentry = watch("pale-terrace", "glass-sentry", g => g.player.place(g.foe.x - 50, 240));
  const moth = watch("mirror-court", "mirror-moth", g => g.player.place(620, 264));
  told(sentry, { "sentry-thrust": ["sentry-tell"] }, leads);
  told(moth, { "mirror-moth-sweep": ["mirror-moth-tell"] }, leads);
  const thrusts = sentry.filter(l => l.name === "sentry-thrust").length, sweeps = moth.filter(l => l.name === "mirror-moth-sweep").length;
  assert(thrusts >= 2 && sweeps >= 2, "The Sentry and the Moth each strike more than once");

  // Replayed with every file decoded, no cue is left looping.
  const s = standIn();
  for (const name of SAMPLES) s.audio.samples[name] = { duration: 1 };
  for (const l of [...all, ...sentry, ...moth]) s.audio.play(l.name, {});
  assert.equal(s.playing(), 0, "No recorded cue is left looping");
  return { beds: wing.length, cues: all.length, leads, thrusts, sweeps };
}

function themeChecks() {
  const theme = MUSIC_BOSS.syrinx, lift = theme.lift;
  assert(ships(theme.name) && ships(lift.name), "Both parts of her theme ship");
  const s = standIn(), { audio } = s, name = () => audio.bossTrack?.name ?? null;
  audio.setScene("boss:syrinx");
  assert(!name() && !s.playing(), "Before her theme decodes, nothing starts");
  audio.samples[theme.name] = { duration: 56 };
  audio.setScene("boss:syrinx");
  assert(name() === theme.name && s.playing() === 1, "Once decoded, the duel loops");
  audio.setScene("boss:syrinx:lift"); audio.setScene("boss:syrinx:lift");
  assert(name() === theme.name && s.playing() === 1, "Until the lift decodes, the duel plays on");
  audio.samples[lift.name] = { duration: 25 };
  audio.setScene("boss:syrinx:lift");
  const track = audio.bossTrack;
  audio.setScene("boss:syrinx:lift");
  assert(name() === lift.name && audio.bossTrack === track && track.source.loop, "The lift takes over once, and loops");
  s.after(lift.cross * 2 + 0.1);
  assert.equal(s.playing(), 1, "The duel has faded out beneath the lift");
  audio.setScene(null);
  s.after(theme.fadeOut + 0.1);
  assert(!name() && !s.playing(), "Her theme stops when she falls");
  audio.setScene("boss:syrinx:lift"); audio.setScene("boss:syrinx");
  assert.equal(name(), theme.name, "A new fight begins with the duel");
  s.after(theme.fadeOut + 0.1);
  assert.equal(s.playing(), 1, "and the lift is gone");
}

function listen({ strike = false, phase = 1 }) {
  const { game, boss } = arena({ phase }), log = [], cue = game.cue;
  game.cue = (name, detail) => { log.push({ name, tick: game.tick }); return cue(name, detail); };
  const bot = syrinxBot(game, { strike });
  for (let i = 0; i < (strike ? 16000 : 3600) && boss.state !== "defeated"; i++) {
    game.step(boss.state === "dormant" ? { move: 1 } : bot());
    if (boss.revealed && syrinxLifted(boss)) log.lifted ??= game.tick;
  }
  if (strike) assert.equal(boss.state, "defeated", "She falls");
  return log;
}

// Every blow has its tell's sound since the last blow of its kind; the least ticks between them.
function told(log, table, leads) {
  for (const [blow, tells] of Object.entries(table)) {
    let last = -Infinity;
    for (const { tick } of log.filter(l => l.name === blow)) {
      const heard = log.filter(l => tells.includes(l.name) && l.tick >= last && l.tick < tick);
      assert(heard.length, `Every ${blow} is preceded by its tell's sound`);
      leads[blow] = Math.min(leads[blow] ?? Infinity, tick - heard.at(-1).tick);
      last = tick;
    }
  }
}

function watch(room, kind, set) {
  const game = new Practice(() => {}, room), log = [], cue = game.cue;
  game.cue = (name, detail) => { log.push({ name, tick: game.tick }); return cue(name, detail); };
  game.foe = game.room.actors.find(a => a.kind === kind);
  set(game);
  for (let i = 0; i < 1500; i++) { game.player.hp = 3; game.step({ move: 0 }); }
  return log;
}
