// Milestone 4.5f proof, run by the verifier: the Gilded Spire's recorded sounds. Each Spire room has
// a bed and its file ships; Aurelia's theme waits for its file and then replaces her two-note drone;
// her Hymn's held note loops from its tell and always stops; and in a whole fight the seal, the reveal
// and the fall come once each and in order, every blow after its tell, with no held note left playing.
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { BEDS, CathedralAudio, HYMN_LEVEL, MUSIC_BOSS, SAMPLES } from "../src/engine/audio.js";
import { Practice } from "../src/game/practice.js";
import { buildRoom, ROOM_IDS } from "../src/game/rooms.js";
import { clearAurelia } from "./aurelia-routes.mjs";

const ships = name => SAMPLES.includes(name) && existsSync(new URL(`../assets/audio/${name}.ogg`, import.meta.url));

// A stand-in context that counts procedural voices and the looping sources still playing.
function standIn() {
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, cancelScheduledValues() {}, setTargetAtTime() {} });
  const loops = new Set();
  const node = extra => ({ connect: x => x, disconnect() {}, start() { if (this.loop) loops.add(this); }, stop() { loops.delete(this); }, ...extra });
  const context = { currentTime: 0, state: "running", sampleRate: 48000,
    createGain: () => node({ gain: param() }), createOscillator: () => node({ frequency: param(), detune: param(), type: "" }),
    createBufferSource: () => node({ playbackRate: param(), buffer: null, loop: false }), createBiquadFilter: () => node({ frequency: param(), Q: param(), type: "" }) };
  const audio = new CathedralAudio();
  Object.assign(audio, { context, muted: false, combat: context.createGain(), musicBus: context.createGain(), noise: {} });
  let voices = 0;
  const voice = audio.voice.bind(audio);
  audio.voice = (...args) => { voices++; voice(...args); };
  return { audio, loops, voices: () => voices };
}

export function spireCueChecks() {
  // Beds: every room of the Spire has one, and its file ships.
  const wing = ROOM_IDS.filter(id => buildRoom(id).wing === 1);
  assert(wing.length >= 6, "The Spire's rooms are found");
  for (const id of wing) assert(BEDS[id] && ships(BEDS[id].name), `${id} has an ambience bed`);

  // Her theme: before its file decodes, the two-note drone plays and no theme starts; once decoded the
  // theme loops from the reveal and the drone is gone.
  const theme = MUSIC_BOSS.aurelia;
  assert(ships(theme.name), "Her theme ships");
  {
    const s = standIn();
    s.audio.setScene("boss:aurelia");
    assert(!s.audio.bossTrack && s.voices() === 2, "Before her theme decodes, the drone stands in for it");
    const d = standIn();
    d.audio.samples[theme.name] = { duration: 86 };
    d.audio.setScene("boss:aurelia");
    assert(d.audio.bossTrack?.source.loop && d.voices() === 0, "Once decoded, her theme loops and the drone is silent");
    d.audio.setScene(null);
    assert(!d.audio.bossTrack && d.loops.size === 0, "Her theme stops when she falls");
  }

  // The Hymn's held note: procedural until decoded, then the recording loops at its level, and the
  // strike, the silence of the claim, her fall and a change of scene each stop it.
  assert(ships("aurelia-hymn"), "The held note ships");
  {
    const s = standIn();
    s.audio.play("aurelia-hymn-tell", {});
    assert(s.voices() === 1 && s.audio.hymn, "Before it decodes, the held note is the procedural tone");
    s.audio.stopHymn();
    s.audio.samples["aurelia-hymn"] = { duration: 5.5 };
    for (const end of ["aurelia-hymn-strike", "aurelia-silence", "aurelia-defeat", null]) {
      s.audio.play("aurelia-hymn-tell", {});
      assert(s.loops.size === 1 && s.audio.hymn, "Once decoded, the held note loops");
      if (end) s.audio.play(end, {}); else { s.audio.scene = "boss:aurelia"; s.audio.setScene(null); }
      assert(s.loops.size === 0 && !s.audio.hymn, `The held note stops on ${end ?? "a change of scene"}`);
    }
    assert(HYMN_LEVEL > 0 && HYMN_LEVEL <= 1, "The held note's level is sane");
  }

  // Whole fights in each of the bot's three styles, their cues replayed into audio with every file
  // decoded. Between them every move is heard, the Dive and an unanswered Hymn included.
  const fights = ["recovery", "single", "pursuit"].map(mode => fight(mode)), all = fights.flat();
  const heard = new Set(all.map(l => l.name));
  for (const move of ["wing", "dive", "hymn", "reply", "descent"]) assert(heard.has(`aurelia-${move}-strike`), `The ${move} strikes in some fight`);
  let leads = {};
  for (const log of fights) leads = { ...leads, ...schedule(log, leads) };
  const s = standIn();
  for (const name of SAMPLES) s.audio.samples[name] = { duration: 1 };
  for (const log of fights) {
    for (const l of log) s.audio.play(l.name, {});
    assert(s.loops.size === 0 && !s.audio.hymn, "No held note is left playing after the fight");
  }
  return { beds: wing.length, fights: fights.length, cues: all.length, leads, hymns: all.filter(l => l.name === "aurelia-hymn-tell").length };
}

function fight(mode) {
  const g = new Practice(() => {}, "spire-trial"), log = [], cue = g.cue;
  g.cue = (name, detail) => { log.push({ name, tick: g.tick }); return cue(name, detail); };
  clearAurelia(g, mode);
  for (let i = 0; i < 30; i++) g.step({ move: 0 });
  return log;
}

function schedule(log, leads) {
  const at = name => log.filter(l => l.name === name).map(l => l.tick);
  assert(at("aurelia-seal").length === 1 && at("boss-start").length === 1 && at("aurelia-defeat").length === 1, "The seal, the reveal and the fall sound once each");
  assert(at("aurelia-seal")[0] <= at("boss-start")[0] && at("boss-start")[0] < at("aurelia-defeat")[0], "Seal, then reveal, then fall");
  for (const move of ["wing", "dive", "hymn", "reply", "descent"]) {
    const blows = at(`aurelia-${move}-strike`), tells = at(`aurelia-${move}-tell`);
    let last = -Infinity;
    for (const t of blows) {
      const told = tells.filter(x => x > last && x <= t);
      assert(told.length, `Every ${move} is preceded by its tell's sound`);
      leads[move] = Math.min(leads[move] ?? Infinity, t - told.at(-1));
      last = t;
    }
  }
  return leads;
}
