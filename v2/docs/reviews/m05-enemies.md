# The regular enemies, redrawn (2026-12-23)

**The first six are approved (2026-12-23).** The owner asked for the enemies to have the same pass as the bosses. All of it is drawn in code from the locked references (`refs/locked/README.md`), at no FAL cost. `src/game/foe-kit.js` holds the shaded solids, limbs and plates they share.

| Enemy | What changed |
| --- | --- |
| Slag Warden | Deep drooping hood with a cage over the lit slit, layered iron pauldrons, mail, a scorched pleated apron, torn cloak, real arms with a lit cuff; sags while it recovers |
| Clockwork Custodian | A longcase clock on jointed legs, its works turning in a round well, a blank bronze bell for a head; one arm hauls the weight up behind in the wind-up |
| Brass Bailiff | Iron bucket helm with a heavy brass brow and an unlit coin slot, long black coat, chain of office; the shield is a struck coin seen a little from the side; a coin-ball flail |
| Coin Scarab | Shell of lapped coins, forked horn, jointed legs; rears about its hind legs with the shell thrown open |
| Glass Sentry | Faceted silvered plate over dark joints, a wasp waist, pointed tassets, a tall framed mirror for a head with sky sliding in it |
| Cistern Leech | Thicker banded body with a wet back and pale belly, more rings, a flared mouth with two rings of teeth |

Pictures, before on the left of each pair: [Warden, Bailiff, Scarab](m05/enemies/redraw-1.png); [Custodian, Sentry, Leech](m05/enemies/redraw-2.png).

- **Rules unchanged:** hit areas, speed, damage and timing are untouched; only the painters changed. The bodies are drawn fuller than before, the Warden, Custodian and Bailiff most.
- **From the locked notes:** the Sentry has no hood or cape, the Custodian and Bailiff have no lit eyes, and the Leech keeps its mouth shut until it lunges.
- **Frame time** (RTX 4070 Ti): no frame of 25 ms or longer beside the Sentry, the Leech or in Furnace Walk; CPU 95th percentile 5.5 ms at most, GPU 6.7 ms. The Vault's and Cloister's enemies were not timed.
- **Verifier:** the full run passes.
- **Not checked:** movement was judged from stills, not by hand play.

## The other six

**Approved by the owner and pushed (2026-12-23).** Same method, no FAL cost, rules unchanged.

| Enemy | What changed |
| --- | --- |
| Choir Sentinel | Redrawn: a pleated robe, a cuirass with pointed tassets, a mantle cut like feathers, wide sleeves, a tall fluted helm with the T visor; the same halberd |
| Mirror Moth | Near-black glass panes in bright leading, one band of light sliding through them; a fur ruff, legs, feathered feelers and a dark outline, so it no longer fades into the mirrors behind it |
| Censer Moth | Wings are fans of ribs with a scalloped cream hem; banded fur |
| Bell Moth | Touched up: a rounded bell with engraved bands, a fur ruff, an eye on each great wing |
| Wax Penitent | Touched up: rounder cloth and wax face, a faint warm edge from its candles |
| Rib Crawler | Touched up: the far ribs show through the cage, spurs on the spine, a browed and cracked skull plate |

Pictures, before on the left of each pair: [Sentinel, Bell Moth, Mirror Moth](m05/enemies/redraw-3.png); [Censer Moth, Penitent, Crawler](m05/enemies/redraw-4.png).

- **Frame time** (RTX 4070 Ti): no frame of 25 ms or longer in the Glass Sentry's and Cistern Leech's scenes; the Spire and Sanctum enemies were not timed.
- **Not checked:** movement was judged from stills, not by hand play.
- **Verifier:** the full run passes.
