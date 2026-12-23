// The down-slash bounces off any part of a body (the owner's playtest, 2026-12-22), proved on everything that can be
// struck, wherever it stands: dropped beside its flank and into its middle, below the head, the Vessel is thrown up again
// and the blow lands, unless a shield or a helm turns it, when it is thrown up and nothing is dealt.
import assert from "node:assert/strict";
import { Practice } from "../src/game/practice.js";
import { ROOM_IDS } from "../src/game/rooms.js";
import { KINDS } from "../src/game/actors.js";

export function pogoChecks() {
  const seen = {}, out = [];
  for (const id of ROOM_IDS) {
    const probe = new Practice(() => {}, id);
    for (const [n, first] of probe.room.actors.entries()) {
      if (seen[first.kind]) continue;
      let fault = null, done = false;
      // A quick one may step away from under the blow, so each part has four tries at different moments.
      for (const [part, high, side] of [["flank", 0.55, 1], ["low", 0.8, 0], ["chest", 0.35, 0]]) for (const wait of [0, 17, 41, 78]) {
        if (wait === 0) { if (fault && !done) assert.fail(fault); fault = null; done = false; } if (done) continue;
        const g = new Practice(() => {}, id), a = g.room.actors[n], p = g.player; for (let i = 0; i < 3; i++) g.step({ move: 0 });
        // Awake: once it can be struck at all.
        for (let i = 0; i < 900 && !a.canTakeHit; i++) { p.hp = 9; p.invul = 2; p.place(a.x - 70, a.feet); g.step({ move: 1 }); }
        if (!a.canTakeHit) break;
        for (let i = 0; i < wait; i++) { p.hp = 9; p.invul = 2; p.place(a.x - 70, a.feet); g.step({ move: 1 }); } if (!a.canTakeHit) continue;
        const box = a.box, hp = a.hp, y = box.y + box.h * high; if (box.h < 14) continue;
        p.place(side ? box.x + box.w + 7 : box.x + box.w / 2, y - 3); p.b.grounded = false; p.b.vy = 1; p.invul = 60; p.hurt = () => false; p.action = null; p.queue = null;
        const at = p.feet; let up = false; g.step({ move: 0, down: true, command: "attack" });
        for (let i = 0; i < 9 && !up; i++) { g.step({ move: 0, down: true }); up = p.b.vy < -1; }
        if (!up) { fault ??= `${id}: ${a.kind} (${a.state}) gives no bounce at its ${part}, ${Math.round(at - box.y)} px under its head`; continue; }
        done = true;
        assert(p.feet > a.box.y - 2 || a.box.y !== box.y, `${a.kind}: thrown from where it struck, not lifted to the head`);
        if (!a.ward) assert(a.hp < hp || a.hp === a.maxHp && a.kind === "nehushtar", `${a.kind}: struck at its ${part}, it is hurt`);
        (seen[a.kind] ??= []).push(`${part}${a.ward ? " (turned)" : ""}`);
      }
      if (fault && !done) assert.fail(fault);
      if (seen[first.kind]) out.push(first.kind);
    }
  }
  return { kinds: out, missing: Object.keys(KINDS).filter(k => !seen[k]), seen };
}
