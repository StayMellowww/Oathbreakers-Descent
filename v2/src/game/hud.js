// The Vessel's Wards and Soul (5.13; redrawn 2026-12-22 in the menus' lead and glass, ui-art.js): the broken halo filling
// with Soul, and beside it a shield of glass for each Ward. A blow of two Wards cracks them white.
import { STEM, WARD_W, soulGlass, wards } from "./ui-art.js";
export { soulGlass, wards };

// Draws only what has changed, so that a Ward still breaking is not cut short by Soul coming in.
export function drawHud(box, { hp, most, soul, soulMost, cost, cracked = false }) {
  const last = box.shown ??= {}, wardKey = `${hp}/${most}`, soulKey = `${Math.floor(soul)}/${soulMost}`;
  if (!box.firstElementChild) box.innerHTML = '<div class="soul"></div><div class="stem"></div><div class="wards"></div>';
  const [glass, stem, row] = box.children, wide = n => `calc(var(--u, 2px) * ${n})`;
  if (last.soul !== soulKey) glass.innerHTML = soulGlass({ soul, most: soulMost, cost });
  if (last.ward !== wardKey) {
    const w = most * WARD_W + 2; row.innerHTML = wards({ hp, most, was: last.most === most ? last.hp : hp }); row.style.width = wide(w);
    if (last.most !== most) { stem.innerHTML = STEM(w + 6); stem.style.width = wide(w + 6); }
  }
  row.classList.toggle("cracked", cracked);
  Object.assign(last, { ward: wardKey, soul: soulKey, hp, most });
}
