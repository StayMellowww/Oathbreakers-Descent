// The offline release (5.13): saves that survive a kill, the demo's limits, the pause menu and the smoothing.
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn, spawnSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import { SaveFiles } from "../desktop/save-file.js";
import { PREVIOUS_KEY, SAVE_KEY, Saves } from "../src/engine/storage.js";
import { Smoother } from "../src/engine/smooth.js";
import { Pause } from "../src/game/pause.js";
import { Practice } from "../src/game/practice.js";

const url = p => JSON.stringify(new URL(p, import.meta.url).href);

// A child saves without pause and is killed at an arbitrary moment; the save must read back whole, every time.
async function killedSaves(times = 12) {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), "oath-save-")), store = new SaveFiles(folder);
  try {
    const code = `import {SaveFiles} from ${url("../desktop/save-file.js")};import {Saves,newCampaign} from ${url("../src/engine/storage.js")};
const s=new Saves(new SaveFiles(process.argv[1]));let r=s.load()??newCampaign();delete r.recovered;process.stdout.write("go");for(;;){r.elapsedTicks++;const a=s.write(r);if(!a.ok)throw new Error(a.reason);}`;
    let last = 0;
    for (let i = 0; i < times; i++) {
      const child = spawn(process.execPath, ["--input-type=module", "-e", code, folder], { stdio: ["ignore", "pipe", "pipe"] });
      let failure = ""; child.stderr.on("data", d => { failure += d; });
      await new Promise((done, fail) => { child.stdout.once("data", done); child.once("exit", () => fail(new Error(failure || "the saver stopped early"))); });
      await new Promise(done => setTimeout(done, 25 + i * 9));
      const gone = new Promise(done => child.once("close", done));
      child.kill("SIGKILL"); await gone;
      assert.equal(failure, "", "Saving never failed before the kill");
      const record = new Saves(store).load();
      assert(record && !record.recovered, "The save itself is whole, without falling back on the previous copy");
      assert(record.revision > last, "and holds what was saved this time"); last = record.revision;
    }
    // A damaged save falls back on the previous copy; a strange name never reaches the disk.
    fs.writeFileSync(store.file(SAVE_KEY), "{\"version\":1,");
    assert(new Saves(store).load()?.recovered, "A damaged save opens the previous copy");
    for (const key of ["../x", "oathbreaker.../x", "C:\\x", "", null]) assert.throws(() => store.file(key));
    assert(PREVIOUS_KEY.startsWith("oathbreaker."));
    return { kills: times, saves: last };
  } finally { fs.rmSync(folder, { recursive: true, force: true }); }
}

function pauseMenu() {
  const p = new Pause({ story: true, desktop: true });
  assert.deepEqual(p.options, ["resume", "sound", "screen", "title", "quit"]);
  assert.equal(p.step({ up: true }), null); assert.equal(p.step({ confirm: true }), null, "Quitting asks once more");
  assert.equal(p.step({ cancel: true }), null, "and can be called off"); assert.equal(p.step({ confirm: true }), null);
  assert.equal(p.step({ up: true }), null); assert.equal(p.step({ confirm: true }), null, "The question does not carry over to another row");
  assert.equal(p.step({ confirm: true }), "title"); assert.equal(p.step({ cancel: true }), null); assert.equal(p.step({ cancel: true }), "resume");
  assert.deepEqual(new Pause().options, ["resume", "sound", "screen"]);
}

// Two games on the same input, one drawn smoothly between its steps: the rules must not differ by a bit.
function smoothing() {
  let blended = 0, most = 0;
  for (const room of ["offering-floor", "bell-shaft-head", "ascent", "last-stage", "gate-hall"]) {
    const plain = new Practice(() => {}, room), drawn = new Practice(() => {}, room), s = new Smoother();
    for (let i = 0; i < 200; i++) s.measure(1000 / 144);
    assert(s.on, "A 144 Hz screen turns it on");
    const state = g => JSON.stringify([g.room.id, g.player.b, g.player.hp, g.camera.x, g.camera.y, (g.room.actors ?? []).map(a => [a.b, a.state, a.hp])]);
    for (let i = 0; i < 900; i++) {
      const input = () => ({ move: i % 240 < 150 ? 1 : -1, jump: i % 50 === 0, release: i % 50 === 20, command: i % 70 === 30 ? "dash" : i % 35 === 5 ? "attack" : undefined });
      plain.step(input()); s.remember(drawn); const from = drawn.player.b.x, body = drawn.player.b, same = drawn.room; drawn.step(input());
      const to = drawn.player.b.x;
      for (const part of [0, 0.4, 0.8]) s.between(drawn, part, () => {
        const x = drawn.player.b.x;
        if (same !== drawn.room || body !== drawn.player.b) return assert.equal(x, to); // a new room or a new life is shown at once
        if (Math.abs(to - from) <= 24) { assert(Math.abs(x - (from + (to - from) * part)) < 1e-9); if (x !== to) blended++; }
        most = Math.max(most, Math.abs(x - to));
      });
      assert.equal(state(drawn), state(plain), `Smoothing changes nothing in ${room} at ${i}`);
    }
  }
  assert(blended > 500); assert(most <= 24);
  const slow = new Smoother(); for (let i = 0; i < 600; i++) slow.measure(1000 / 60 + (i % 2 ? 1.5 : -1.5));
  assert(!slow.on, "A 60 Hz screen leaves it off");
  return { blended };
}

// In its own process: the demo flag is read once, as the game loads.
export function demoChecks() {
  const code = `globalThis.__OATH_DEMO__=true;const A=(await import("node:assert/strict")).default;
const {Practice}=await import(${url("../src/game/practice.js")}),S=await import(${url("../src/engine/storage.js")}),{altarConversation,gateBarred}=await import(${url("../src/game/altar.js")}),R=await import(${url("../src/game/rooms.js")}),{RELICS}=await import(${url("../src/game/armory.js")});
A.equal(S.SAVE_KEY,"oathbreaker.demo-save");let sealed=0,doors=0;
const g=new Practice(()=>{},"ring",{campaign:S.newCampaign(),persist:r=>{S.validate(structuredClone(r));return{ok:true}}});
const altars=R.ROOM_IDS.flatMap(id=>(R.buildRoom(id).altars??[]).map(a=>a));A.equal(new Set(altars.map(a=>a.wing)).size,7);
for(const a of altars.filter(a=>a.wing!==0)){const t=altarConversation(g,a);A.equal(t.topics.length,0);A.match(t.pages[0],/demo/);A.equal(g.impale(a,RELICS[0].id),false);sealed++}
A.equal(g.impale(altars.find(a=>a.wing===0),RELICS[0].id),true);A(g.story.gates[0]);
g.story.kills=[0];g.story.locks=[0];
// Everywhere a demo player can walk, by every door that is not barred and every join between stacked rooms.
const seen=new Set(["ring"]),todo=["ring"];while(todo.length){const r=R.buildRoom(todo.pop());for(const d of r.doors){doors++;if(!gateBarred(g,d)&&!seen.has(d.to)){seen.add(d.to);todo.push(d.to)}}
for(const id of [r.above,r.below,r.up,r.down,...Object.values(r.edges??{})].map(e=>e?.to??e?.room??e).filter(e=>typeof e==="string"&&R.ROOM_IDS.includes(e)))if(!seen.has(id)){seen.add(id);todo.push(id)}}
const wings=new Set([...seen].map(id=>R.buildRoom(id).wing??null));A.deepEqual([...wings].filter(w=>w!==null),[0]);A(![...seen].some(id=>R.BEYOND_ROOMS.includes(id)));A(seen.has("cinder-anvil"),"Malakor can be reached");
console.log(JSON.stringify({sealed,rooms:[...seen]}));`;
  const run = spawnSync(process.execPath, ["--input-type=module", "-e", code], { encoding: "utf8" });
  assert.equal(run.status, 0, run.stderr);
  return JSON.parse(run.stdout);
}

export async function releaseChecks() {
  pauseMenu();
  return { smooth: smoothing(), demo: demoChecks(), saved: await killedSaves() };
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) console.log(JSON.stringify(await releaseChecks()));
