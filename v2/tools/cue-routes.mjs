// Milestone 3.9 proof, run by the verifier: every cue the game emits has a voice of its own (none
// falls through to the bare hiss), each voice runs against a stand-in audio context, and in a full
// Malakor fight the cue schedule is right: the seal, then the reveal, every blow preceded by its
// tell's sound, and the fall last. The recorded files (3.9's FAL batch) each play over their
// procedural voice once decoded, which stays the fallback; every wing room has a bed; the lock's
// crack lands on its snap.
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { BEDS, CathedralAudio, FOLEY, MUSIC_BOSS, RECORDED, SAMPLES } from "../src/engine/audio.js";
import { LOCK_CRACK, LOCK_CUE } from "../src/game/altar.js";
import { ARENA } from "../src/game/malakor.js";
import { LOCK } from "../src/game/ring-art.js";
import { ROOM_IDS, buildRoom } from "../src/game/rooms.js";
import { Practice } from "../src/game/practice.js";
import { malakorBot } from "./malakor-routes.mjs";

// Cues audio.js voices outside FOLEY (the Milestone 1-2 voices and the recorded effects).
const EARLIER = ["blade", "anvil", "quill", "door", "land", "bell", "altar", "whip", "clang", "armor", "fell", "parry", "focus", "step", "swap", "kick", "jump", "flap", "rung", "wall", "splash", "organ"];

function emitted() {
  const dir = new URL("../src/game/", import.meta.url), names = new Set();
  for (const f of readdirSync(dir).filter(f => f.endsWith(".js"))) {
    for (const m of readFileSync(new URL(f, dir), "utf8").matchAll(/cue\??\.?\(\s*"([a-z-]+)"/g)) names.add(m[1]);
  }
  return [...names].sort();
}

// A stand-in context that counts the voices each cue starts.
function standIn() {
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, cancelScheduledValues() {}, setTargetAtTime() {} });
  const node = extra => ({ connect: x => x, disconnect() {}, start() {}, stop() {}, ...extra });
  const context = { currentTime: 0, state: "running", sampleRate: 48000,
    createGain: () => node({ gain: param() }), createOscillator: () => node({ frequency: param(), detune: param(), type: "" }),
    createBufferSource: () => node({ playbackRate: param(), buffer: null }), createBiquadFilter: () => node({ frequency: param(), Q: param(), type: "" }) };
  const audio = new CathedralAudio();
  Object.assign(audio, { context, muted: false, combat: context.createGain(), noise: {} });
  let started = 0;
  const voice = audio.voice.bind(audio);
  audio.voice = (...args) => { started++; voice(...args); };
  return { audio, count: () => started, reset: () => { started = 0; } };
}

export function cueChecks() {
  const cues = emitted(), voiced = new Set([...EARLIER, ...Object.keys(FOLEY)]);
  const bare = cues.filter(c => !voiced.has(c));
  assert.deepEqual(bare, [], `Every cue the game emits has its own voice (bare: ${bare.join(", ")})`);
  const s = standIn();
  for (const cue of Object.keys(FOLEY)) {
    s.reset();
    s.audio.play(cue, { x: 0, distance: 0 });
    assert(s.count() > 0, `${cue} sounds`);
  }
  s.reset(); s.audio.play("drip", { distance: 999 });
  assert.equal(s.count(), 0, "A far drip is not heard");

  // The Keeper's theme: nothing until its file has decoded; then it loops from the reveal, ends
  // the hub layer, starts once, and fades when he falls.
  {
    const m = standIn(), theme = MUSIC_BOSS.malakor;
    Object.assign(m.audio, { musicBus: m.audio.context.createGain() });
    m.audio.setScene("boss:malakor");
    assert(!m.audio.bossTrack, "No theme before its file has decoded");
    m.audio.samples[theme.name] = { duration: 120 };
    m.audio.layer = { source: { stop() {} }, gain: { gain: { value: 0.3, cancelScheduledValues() {}, setValueAtTime() {}, linearRampToValueAtTime() {} } } };
    m.audio.setScene("boss:malakor");
    const track = m.audio.bossTrack;
    assert(track?.source.loop && !m.audio.layer, "The theme loops through the fight and the hub layer stops");
    m.audio.setScene("boss:malakor");
    assert.equal(m.audio.bossTrack, track, "The theme does not start twice");
    let stopped = null; track.source.stop = t => { stopped = t; };
    m.audio.setScene(null);
    assert(!m.audio.bossTrack && stopped >= theme.fadeOut, `When he falls the theme fades over ${theme.fadeOut} s`);
  }

  // Recorded cues: each file is listed and shipped, each keeps a FOLEY fallback, and once decoded the
  // file plays at its level in place of the procedural voice.
  for (const [cue, [level, jitter]] of Object.entries(RECORDED)) {
    assert(SAMPLES.includes(cue) && existsSync(new URL(`../assets/audio/${cue}.ogg`, import.meta.url)), `${cue}.ogg is listed and shipped`);
    assert(FOLEY[cue], `${cue} keeps a procedural fallback`);
    assert(level > 0 && level <= 1 && jitter >= 0 && jitter < 0.1, `${cue}'s level and jitter are sane`);
    const r = standIn(), played = [];
    r.audio.samples[cue] = { duration: 1 };
    const sample = r.audio.sample.bind(r.audio);
    r.audio.sample = (name, l, rate) => { played.push({ name, l, rate }); return sample(name, l, rate); };
    r.audio.play(cue, { x: 0, distance: 0 });
    assert(played.length === 1 && played[0].name === cue && played[0].l === level && Math.abs(played[0].rate - 1) <= jitter + 1e-9 && r.count() === 0, `Once decoded, ${cue} plays its recording alone`);
  }
  // Beds: every room of the Wrath wing has one, and its file ships.
  const wing = ROOM_IDS.filter(id => buildRoom(id).wing === 0);
  for (const id of wing) assert(BEDS[id] && SAMPLES.includes(BEDS[id].name), `${id} has an ambience bed`);
  // The lock's sound starts LOCK_CUE ticks into the break, so its crack lands on the snap.
  assert.equal(LOCK_CUE + LOCK_CRACK, LOCK.shake, "The lock's crack lands on its snap");
  {
    const g = new Practice(() => {}, "ring"), heard = [];
    const cue = g.cue;
    g.cue = (name, detail) => { if (name === "lock-break") heard.push(g.lockBreak?.age); return cue(name, detail); };
    g.practiceKills = new Set([0]); g.beginLockBreak();
    for (let i = 0; i < 120; i++) g.step({ move: 0 });
    assert.deepEqual(heard, [LOCK_CUE], "The lock break sounds once, LOCK_CUE ticks in");
  }

  // The fight's schedule, from the door to the fall.
  const game = new Practice(() => {}, "cinder-anvil"), log = [];
  game.player.place(56, ARENA.floor); game.player.b.facing = 1;
  const cue = game.cue;
  game.cue = (name, detail) => { log.push({ name, tick: game.tick }); return cue(name, detail); };
  const boss = game.room.actors.find(a => a.kind === "malakor"), decide = malakorBot(game, { strike: true });
  for (let i = 0; i < 9000 && boss.state !== "defeated"; i++) game.step(decide());
  for (let i = 0; i < 30; i++) game.step({ move: 0 });
  const at = name => log.filter(l => l.name === name).map(l => l.tick);
  assert(boss.state === "defeated", "The fight is won");
  assert(at("boss-seal").length === 1 && at("boss-start").length === 1 && at("boss-defeated").length === 1, "The seal, the reveal and the fall sound once each");
  assert(at("boss-seal")[0] < at("boss-start")[0] && at("boss-start")[0] < at("boss-defeated")[0], "Seal, then reveal, then fall");
  const leads = {};
  for (const [blow, tell] of [["malakor-sweep", "malakor-sweep-tell"], ["malakor-charge", "malakor-charge-tell"], ["malakor-hack", "malakor-hack-tell"], ["malakor-slam", "malakor-slam-tell"]]) {
    const blows = at(blow), tells = at(tell);
    let last = -Infinity;
    for (const t of blows) {
      const told = tells.filter(x => x > last && x < t);
      assert(told.length, `Every ${blow.slice(8)} is preceded by its tell's sound`);
      leads[blow.slice(8)] = Math.min(leads[blow.slice(8)] ?? Infinity, t - told.at(-1));
      last = t;
    }
  }
  return { emitted: cues.length, foley: Object.keys(FOLEY).length, recorded: Object.keys(RECORDED).length, wingBeds: wing.length, fight: log.length, leads };
}
