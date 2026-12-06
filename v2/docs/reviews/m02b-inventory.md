# Milestone 2b · Inventory shell

**Date:** 2026-12-05 · **Scope:** the read-only inventory overlay named in [PLAN](../PLAN.md) for 2b. Equipping, the forge and presenting Confessions belong to Milestone 3.

## What was built

- **Model** ([`src/game/inventory.js`](../../src/game/inventory.js)):
  - Three tabs: The Seven Relics, Armory, and Confessions & Remembrances.
  - `entries()` builds each tab from the Vessel's state and the campaign record.
  - `Inventory` handles navigation: tabs and entries wrap, each tab keeps its own selection (remembered between openings), and clicks pick a tab or an entry.
- **Text:** item lines are ported from V1's catalogue (`src/game/lore.js`), with mechanics taken from the V2 constants. Relic effects name the wing's arch and the Keeper whose seal it rings open (STORY). Remembrances say what Cassian can forge from them.
- **Overlay** (`#inventory` in `index.html`, styled like the dialogue box):
  - It sits over the game rectangle; the game pauses behind it.
  - The header shows Masks, Soul, Power and Relics worn.
  - The Armory shows reach, speed, pogo lift and Soul gain as bars, each scaled to the best weapon.
- **Controls:**
  - Keyboard: I opens; Q/E or ←/→ change tab; ↑/↓ choose; I or Esc returns.
  - Pad: View or Start opens; LB/RB or left/right change tab; the D-pad chooses; B, View or Start returns.
  - Mouse: tabs, rows and × are clickable.
  - It can't open during the prologue, the title or a conversation. Both control lines in the footer list it.

## Critic round

An independent critic reviewed the diff. Every finding is applied.

| Finding | Fix |
| --- | --- |
| **Must-fix:** every Relic showed "Impaled" in play, because the practice build strips the body (`player.state.gates`) while the story has given nothing (`campaign.gates`). | Story status comes from the campaign. Relics stripped only by the practice build show "Stripped (practice)" with a note. The verifier checks this on a real `Practice` state. |
| Technique text was wrong for the Chain-Whip (it doesn't pull), the Chakram (it's thrown) and the Scythe (a fire ring, not thorns). | Reworded to match `makeTechniques`. The Greatsword's heal was checked and is real. |
| "Vorag set a place" made the Ossuary Leviathan, a beast, lay a table. | Reworded: "The beast below never chewed. It only swallowed, and kept count." |
| A held key spun through the tabs. | Only ↑/↓ repeat. |
| Accessibility: focus jumped to the canvas, the dialog wasn't modal, tabs were rebuilt on every change, and the panel had no label. | `aria-modal`; focus moves to the selected tab on open; tabs update in place with roving `tabIndex`; the panel takes `aria-labelledby`; rows use `aria-pressed`. |
| The hint kept pad glyphs after keyboard use. | A key press inside the inventory sets the keyboard device. |
| `scrollIntoView` could scroll the page. | The list scrolls itself. |
| `clock.reset()` dropped a pending hit-stop. | `clock.pause()`. |
| The prologue comment in the verifier sat above the wrong function. | Moved back. |
| The selection reset on every opening. | Remembered per tab. |

## Checks

- The verifier's `inventoryCheck()` covers:
  - entry counts and starting states, and the stripped practice Relics;
  - forged and consumed Remembrances, and presented pages;
  - full Confession text;
  - tab and selection wrapping, per-tab selection, clicks and closing;
  - Keepers in wing order.
- **In the browser:**
  - I opens on the Relics tab, with focus on the tab.
  - E and ↓ move to the Chain-Whip with its bars. The empty records tab shows its message.
  - Esc closes, and reopening keeps the selection. A row click selects it.
  - There are no console errors, and the page no longer overflows sideways: the overlay first ignored the game-rectangle sizing, which is now set on the shared parent.

## Open

- Equipping from the Armory, the forge, reading and presenting Confessions (Milestone 3).
- Item icons: V1 used atlas sprites, and the shell shows text only.
- Controller play on a physical pad is still pending, as for Milestone 1.
