# 4.6c enemies, critic round 3 (final)

**Verdict: pass with fixes.** Nothing blocks approval. One Should is left: a small float when the Scarab is pinned.

## Round 2 items

1. Must, righting Scarab climbs: **fixed** in the way asked first. The rise is capped (`6 * Math.min(1, t / SCARAB.right)`, vault-actors-art.js:170). The better option, holding at 0 while pinned, was not taken. See new item 1.
2. Should, tell split too small: **fixed.** `part` now reaches 6 px with INK filling the gap. At 1x (scarab tell, about (85-100, 240-260)) the wing cases read as an open gold loop around a dark body, under the amber-eyed head.
3. Should, helm all brass: **fixed.** The bucket is dark iron with a brass rim and slot lip, so it no longer merges with the shield (bailiff open, about (385-400, 252)).
4. Could, shield one tick out: **fixed.** `open` (t >= steps) and `bailiffShielded` (timer < steps) now share the bound.
5. Could, re-shoot skid: **fixed.** The Vessel stands well clear, and the bowl shell, pawing legs and head are all visible.
6. Could, mid-flip frame: **not fixed.** It is still a 6 px rise and then a pop.

## New items

1. **Should. The pinned Scarab hangs 6 px up.** While the Vessel stands on it, "right" lasts without limit, so the upside-down beetle sits 6 px above the floor with nothing under it. That breaks "nothing floating" for as long as the player stays on it. Fix: `rise = hitsBox(player) ? 0 : ...`, or start the rise only in the last 12 ticks once the Vessel is off. Make the pinned state rock in place with `wob`.
2. **Could. The guard Bailiff is mostly a shield with a hat.** In bailiff guard, about (385-405, 248-258), the helm shows as a flat brass bar over a dark band, and the slot is hard to find. The table legs behind it blur the body. The lock shows the bucket helm and slot plainly above the shield. Fix: raise the helm 2 px or widen the slot lip so it reads, and stage the capture away from the table.
3. **Could.** The mid-flip frame from round 2 item 6.

## What works

- The Bailiff beats read at once: guard, the flail raised with its glint, then the ball in the floor with the shield swung back. There are no glowing eye slits, and the helm is now iron.
- The Scarab tell is a clear, tall rear on its hind legs with the shell split open. Its eyes are dim amber, with no red mouth and no cogs.
- The roll is low and tucked, with streaks, and is distinct from the walk.
- The skid is plainly upside down and harmless, and the timings are fair: a 44-tick tell and 52-tick punish, and a 30-tick tell and 60-tick skid.
- The proofs (vault-routes.mjs) cover the pinned righting, the point-blank escape, facing and the pogo.
