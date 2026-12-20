// Milestone 4.9f proof, run by the verifier: the Ruby Sanctum's recorded sounds, by the Gardens' method
// (gardens-cue-routes.mjs). Each Sanctum room has a bed and its file ships. Ignis's theme loops from her
// reveal, lifts on the tick the great heart opens, is silent through every Hush and begins its lift again
// after it, and stops when she falls. In whole fights, the seal, the reveal, the heart and the fall come
// once each and in order, and every blow comes after its tell's sound. (Each recorded cue's fallback and
// level are checked for every entry of RECORDED by cue-routes.mjs.)
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { BEDS, CathedralAudio, MUSIC_BOSS, RECORDED, SAMPLES } from "../src/engine/audio.js";
import { Practice } from "../src/game/practice.js";
import { buildRoom, ROOM_IDS } from "../src/game/rooms.js";
import { ignisTheme, V } from "../src/game/ignis.js";
import { arena, ignisBot } from "./ignis-routes.mjs";

const ships = name => SAMPLES.includes(name) && existsSync(new URL(`../assets/audio/${name}.ogg`, import.meta.url));

export const SANCTUM_RECORDED = ["ignis-swing", "ignis-light", "ignis-hands", "ignis-cry", "ignis-bell", "ignis-hush", "ignis-stagger",
  "ignis-open", "ignis-defeat", "ignis-seal", "penitent-slam", "censer-swing"];
const PROCEDURAL = ["ignis-swing-tell", "ignis-light-tell", "ignis-hands-tell", "ignis-call-tell", "ignis-open-tell", "ignis-found", "ignis-call",
  "ignis-weep", "ignis-start", "penitent-hear", "penitent-tell", "penitent-free", "censer-tell", "censer-spent"];
const TOLD = { "ignis-swing": ["ignis-swing-tell"], "ignis-light": ["ignis-light-tell"], "ignis-hands": ["ignis-hands-tell"], "ignis-open": ["ignis-open-tell"] };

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

export function sanctumCueChecks() {
  const wing = ROOM_IDS.filter(id => buildRoom(id).wing === 6);
  assert.equal(wing.length, 6, "The Sanctum's six rooms are found");
  for (const id of wing) assert(BEDS[id]?.name === "bed-sanctum" && ships("bed-sanctum"), `${id} has the Sanctum's bed`);
  for (const cue of SANCTUM_RECORDED) assert(ships(cue) && RECORDED[cue], `${cue} is recorded and ships`);
  for (const cue of PROCEDURAL) assert(!RECORDED[cue], `${cue} stays procedural`);
  assert(/ignisTheme\(keeper\)/.test(readFileSync(new URL("../src/main.js", import.meta.url), "utf8")), "The game asks her for her theme's part");
  themeChecks();

  const fight = listen({ strike: true }), dodges = [listen({ phase: 1 }), listen({ phase: 2 })], logs = [fight, ...dodges], all = logs.flat();
  const heard = new Set(all.map(l => l.name));
  for (const cue of SANCTUM_RECORDED.filter(c => c.startsWith("ignis-"))) assert(heard.has(cue), `${cue} sounds in some fight`);
  const at = name => fight.filter(l => l.name === name).map(l => l.tick);
  for (const name of ["ignis-seal", "boss-start", "ignis-open", "ignis-defeat"]) assert.equal(at(name).length, 1, `${name} sounds once in a whole fight`);
  assert(at("ignis-seal")[0] < at("boss-start")[0] && at("boss-start")[0] < at("ignis-open")[0] && at("ignis-open")[0] < at("ignis-defeat")[0], "Seal, reveal, heart, fall");
  assert.equal(fight.parts.find(p => p.part === ":lift").tick, at("ignis-open")[0], "The theme lifts on the tick the great heart opens");
  // The music goes out with the candles, stays out for the whole listening, and comes back lifted.
  let hushes = 0;
  for (const log of logs) {
    const dark = log.parts.filter(p => p.part === ":hush"), out = log.filter(l => l.name === "ignis-hush").map(l => l.tick);
    assert.deepEqual(dark.map(p => p.tick), out, "Every Hush silences her theme on its first tick, and nothing else does");
    for (const p of dark) {
      const next = log.parts[log.parts.indexOf(p) + 1];
      if (!next) continue;                                     // she fell, or the run ended, inside it
      assert.equal(next.part, ":lift", "After a Hush the lift returns");
      assert(next.tick > p.tick + V.hush.tell, "It is silent past the tell"); hushes++;
    }
  }
  assert(hushes >= 2, `Her theme goes silent and returns (${hushes})`);
  assert(MUSIC_BOSS.ignis.hush * 60 < V.hush.tell, "It has faded before she begins to listen");

  // In phase two the second beam follows the first by its fixed turn, and belongs to the same tell.
  const leads = {};
  let second = 0;
  for (const log of logs) {
    let first = -Infinity;
    const single = log.filter(l => { if (l.name !== "ignis-light") return true; if (l.tick - first === V.light.back) { second++; return false; } first = l.tick; return true; });
    told(single, TOLD, leads);
  }
  assert(second > 0, "The second beam sounds");

  const penitent = watch("votive-aisle", "penitent", g => { g.player.place(g.foe.x - 60, 296); g.player.b.facing = 1; }, i => ({ move: 0, command: i % 180 === 5 ? "attack" : null }));
  const moth = watch("candle-tiers", "censer-moth", g => g.player.place(512, 176), () => ({ move: 0 }));
  told(penitent, { "penitent-slam": ["penitent-tell"] }, leads);
  told(moth, { "censer-swing": ["censer-tell"] }, leads);
  const slams = penitent.filter(l => l.name === "penitent-slam").length, swings = moth.filter(l => l.name === "censer-swing").length;
  assert(slams >= 2 && swings >= 2, `The Penitent and the Moth each strike more than once (${slams}, ${swings})`);

  // Replayed with every file decoded, no cue is left looping.
  const s = standIn();
  for (const name of SAMPLES) s.audio.samples[name] = { duration: 1 };
  for (const l of [...all, ...penitent, ...moth]) s.audio.play(l.name, {});
  assert.equal(s.playing(), 0, "No recorded cue is left looping");
  return { beds: wing.length, cues: all.length, hushes, leads, slams, swings };
}

function themeChecks() {
  const theme = MUSIC_BOSS.ignis, lift = theme.lift;
  assert(ships(theme.name) && ships(lift.name), "Both parts of her theme ship");
  const s = standIn(), { audio } = s, name = () => audio.bossTrack?.name ?? null;
  audio.setScene("boss:ignis"); audio.setScene("boss:ignis:hush");
  assert(!name() && !s.playing(), "Before her theme decodes, nothing starts");
  audio.samples[theme.name] = { duration: 52 };
  audio.setScene("boss:ignis");
  assert(name() === theme.name && s.playing() === 1, "Once decoded, the vigil loops");
  audio.setScene("boss:ignis:lift");
  assert(name() === theme.name && s.playing() === 1, "Until the lift decodes, the vigil plays on");
  audio.samples[lift.name] = { duration: 20 };
  audio.setScene("boss:ignis:lift");
  s.after(lift.cross * 2 + 0.1);
  assert(name() === lift.name && audio.bossTrack.source.loop && s.playing() === 1, "The lift takes over, and loops alone");
  for (let i = 0; i < 3; i++) {
    audio.setScene("boss:ignis:hush"); audio.setScene("boss:ignis:hush");
    s.after(V.hush.tell / 60);
    assert(!name() && !s.playing(), "When she begins to listen, no music is playing");
    audio.setScene("boss:ignis:hush");
    assert(!name() && !s.playing(), "and none starts while she does");
    audio.setScene("boss:ignis:lift"); audio.setScene("boss:ignis:lift");
    assert(name() === lift.name && s.playing() === 1, "After it the lift begins again, once");
  }
  audio.setScene(null);
  s.after(theme.fadeOut + 0.1);
  assert(!name() && !s.playing(), "Her theme stops when she falls");
  audio.setScene("boss:ignis:lift"); audio.setScene("boss:ignis");
  assert.equal(name(), theme.name, "A new fight begins with the vigil");
  s.after(theme.fadeOut + 0.1);
  assert.equal(s.playing(), 1, "and the lift is gone");
}

function listen({ strike = false, phase = 1 }) {
  const { game, boss } = arena({ phase }), log = [], cue = game.cue;
  log.parts = [];
  game.cue = (name, detail) => { log.push({ name, tick: game.tick }); return cue(name, detail); };
  const bot = ignisBot(game, { strike });
  for (let i = 0; i < (strike ? 16000 : 3600) && boss.state !== "defeated"; i++) {
    game.step(boss.state === "dormant" ? { move: 1 } : bot());
    if (!boss.revealed || !boss.alive) continue;
    const part = ignisTheme(boss);
    if (log.parts.at(-1)?.part !== part) log.parts.push({ part, tick: game.tick });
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

function watch(room, kind, set, input) {
  const game = new Practice(() => {}, room), log = [], cue = game.cue;
  game.cue = (name, detail) => { log.push({ name, tick: game.tick }); return cue(name, detail); };
  game.foe = game.room.actors.find(a => a.kind === kind);
  set(game);
  for (let i = 0; i < 1500; i++) { game.player.hp = 3; game.step(input(i)); }
  return log;
}
