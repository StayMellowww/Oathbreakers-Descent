// Three ways to lay out the Relic page, for the owner to choose from (2026-12-22). The page is 320 x 216.
// `at` is where each Relic lies, in wing order, with its size and height in the stack; `back` is drawn behind them.
import { BONE, GOLD, INK, LEAD, SIGIL, SIN } from "./ui-art.js";
import { hash } from "./materials.js";

const p = (d, fill = "none", stroke = BONE, w = 1.2, more = "") => `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${more}/>`;
const svg = s => `<svg class="flat" viewBox="0 0 320 216" aria-hidden="true">${s}</svg>`;
const DARK = "#463f56";

// One wing, spread from the left shoulder: three rows of feathers under a bent arm. Lost, only its outline is left.
function wing(lit) {
  const arm = t => t < 0.5 ? [130 - 50 * t * 2, 118 - 56 * t * 2] : [80 - 46 * (t - 0.5) * 2, 62 - 26 * (t - 0.5) * 2];
  let s = "";
  for (const [n, long, from, to, tone] of [[11, 78, 98, 188, "#171226"], [9, 50, 100, 178, "#221b38"], [7, 28, 104, 170, "#2f2650"]]) for (let i = 0; i < n; i++) {
    const t = i / (n - 1), [x, y] = arm(0.1 + t * 0.9), a = (from + (to - from) * t ** 1.3) * Math.PI / 180, l = long * (0.62 + 0.38 * Math.sin(0.5 + t * 1.9)), w = 5.5 - n * 0.1;
    const ux = Math.cos(a), uy = Math.sin(a), q = (d, o) => `${(x + ux * d - uy * o).toFixed(1)} ${(y + uy * d + ux * o).toFixed(1)}`;
    if (lit) s += p(`M${q(0, -w * 0.6)}Q${q(l * 0.6, -w)} ${q(l, 0)}Q${q(l * 0.62, w)} ${q(0, w * 0.6)}Z`, tone, SIN[1], 0.9) + p(`M${q(2, 0)}L${q(l * 0.82, 0)}`, "none", LEAD, 0.4);
    else if (n === 11) s += p(`M${q(l * 0.55, -w)}Q${q(l * 0.75, -w * 0.8)} ${q(l, 0)}Q${q(l * 0.75, w * 0.8)} ${q(l * 0.55, w)}`, "none", DARK, 0.9);
  }
  return `<g transform="translate(18 10) scale(0.88)">${s}${p("M132 122C116 98 100 74 82 60C66 48 48 38 32 35C46 46 62 58 74 70C92 88 108 110 122 128Z", lit ? "#3b3165" : "none", lit ? BONE : DARK, 1.2)}</g>`;
}

// A. Worn: the Vessel itself, with each Relic where it is carried. What is given up leaves its bare place.
function vessel(items) {
  const left = items.filter(c => c.lit).length, halo = Array.from({ length: 13 }, (_, i) => { const a = (-204 + i * 19) * Math.PI / 180, r = i % 2 ? 57 : 62, q = b => `${160 + Math.cos(b) * 50} ${72 + Math.sin(b) * 50}`; return p(`M${q(a - 0.05)}L${160 + Math.cos(a) * r} ${72 + Math.sin(a) * r}L${q(a + 0.05)}Z`, LEAD, "none", 0); }).join("");
  return svg(`<defs><radialGradient id="worn-air"><stop offset="0" stop-color="#6a55b0" stop-opacity="${0.08 + left * 0.05}"/><stop offset="1" stop-color="#6a55b0" stop-opacity="0"/></radialGradient><linearGradient id="worn-cloak" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3063"/><stop offset="1" stop-color="#1a1530"/></linearGradient></defs>
    <ellipse cx="160" cy="108" rx="150" ry="106" fill="url(#worn-air)"/>${[wing(items[1].lit)].map(w => w + `<g transform="matrix(-1 0 0 1 320 0)">${w}</g>`).join("")}<ellipse cx="160" cy="205" rx="66" ry="5" fill="#000" opacity="0.5"/>
    ${p("M133 114A50 50 0 1 1 187 114", "none", LEAD, 2.2)}${halo}
    ${p("M140 180L139 202H155L156 184ZM164 184L165 202H181L180 180Z", "#15111f", LEAD, 1.1)}
    ${p("M128 104C112 124 104 154 97 184L105 180L108 194L116 183L121 199L129 185L136 197L143 184L151 193L160 183L169 193L177 184L184 197L191 185L199 199L204 183L212 194L215 180L223 184C216 154 208 124 192 104Z", "url(#worn-cloak)", LEAD, 1.4)}
    ${p("M146 112C142 134 140 158 141 182M174 112C178 134 180 158 179 182M126 128C120 146 116 164 114 178M194 128C200 146 204 164 206 178", "none", "#564a86", 0.9)}
    ${p("M147 112H173L177 184L160 179L143 184Z", "#120e1c", "none", 0)}${p("M143.5 156H176.5", "none", LEAD, 2.4)}${p("M155 152.5H165V159.5H155Z", INK, GOLD, 1.1)}
    ${p("M160 26C132 26 116 50 118 76C119 92 126 102 137 108H183C194 102 201 92 202 76C204 50 188 26 160 26Z", "#33295a", LEAD, 1.5)}
    ${p("M160 44C142 44 133 58 134 74C135 90 146 99 160 99S185 90 186 74C187 58 178 44 160 44Z", "#07050c", LEAD, 1.1)}
    ${p("M126 104C138 115 182 115 194 104L198 112C184 123 136 123 122 112Z", "#2b2350", LEAD, 1.2)}
    <ellipse cx="150" cy="76" rx="3.6" ry="5" fill="#e6dcff"/><ellipse cx="170" cy="76" rx="3.6" ry="5" fill="#e6dcff"/>`);
}

// B. The great window: seven lights under one arch, in the order of the wings. A lost Relic's glass has fallen out.
const TOP = [74, 50, 32, 20, 32, 50, 74], LOW = 178;
function lights(items) {
  const one = (c, i) => {
    const x = 28 + i * 44, t = TOP[i], w = 18, d = `M${x - w} ${LOW}V${t + 20}C${x - w} ${t + 9} ${x - 9} ${t + 2} ${x} ${t - 4}C${x + 9} ${t + 2} ${x + w} ${t + 9} ${x + w} ${t + 20}V${LOW}Z`, colour = SIN[i];
    let glass = "";
    for (let r = 0, y = t - 6; y < LOW; r++, y += 13) for (let k = -2; k < 3; k++) {
      const cx = x + k * 14 + (r % 2 ? 7 : 0), q = `M${cx} ${y}L${cx + 7} ${y + 13}L${cx} ${y + 26}L${cx - 7} ${y + 13}Z`, far = Math.hypot(cx - x, y + 13 - 122);
      if (c.lit) glass += p(q, colour, INK, 0.9, `fill-opacity="${(0.24 + hash(r, k + i * 9, 3) * 0.3 - (far < 30 ? 0.2 : 0)).toFixed(2)}"`);
      else if (hash(r, k + i * 9, 7) > 0.88 && far > 34) glass += p(q, colour, DARK, 0.6, 'fill-opacity="0.16"');
    }
    const broken = c.lit ? "" : p(`M${x - 14} ${LOW - 1}L${x - 9} ${LOW - 8}L${x - 6} ${LOW - 1}ZM${x + 3} ${LOW - 1}L${x + 6} ${LOW - 6}L${x + 12} ${LOW - 1}Z`, colour, DARK, 0.6, 'fill-opacity="0.4"');
    return `<clipPath id="light-${i}"><path d="${d}"/></clipPath>${p(d, "#0a0811", "none", 0)}<g clip-path="url(#light-${i})">${glass}</g>${broken}${p(d, "none", c.lit ? BONE : DARK, 1.7)}<g transform="translate(${x - 6} ${t + 15}) scale(0.75)">${p(SIGIL[i], c.lit ? INK : "none", c.lit ? BONE : "#6d6482", 1.4)}</g>`;
  };
  return svg(`${p(`M4 ${LOW + 4}V72C40 58 116 34 160 3C204 34 280 58 316 72V${LOW + 4}Z`, "#0d0a16", LEAD, 1.6, 'fill-opacity="0.75"')}${p("M8 74C44 60 118 37 160 8.5C202 37 276 60 312 74", "none", LEAD, 0.7)}${p(`M2 ${LOW + 4}H318`, "none", BONE, 2)}${items.map(one).join("")}`);
}

// C. By use: what each one lets the Vessel do.
const USES = [["To move", 78, 12], ["To fight", 242, 12], ["To mend", 78, 118], ["To see", 242, 118]];
const used = () => `<svg class="flat" viewBox="0 0 320 216" aria-hidden="true">${p("M160 14V94M160 122V206", "none", DARK, 0.8)}${p("M160 98L164 108L160 118L156 108Z", "none", LEAD, 1)}${USES.map(([, x, y]) => p(`M${x - 62} ${y + 9}L${x} ${y + 7.6}L${x + 62} ${y + 9}L${x} ${y + 10.4}Z`, LEAD, "none", 0) + p(`M${x} ${y + 5.4}L${x + 2.4} ${y + 9}L${x} ${y + 14}L${x - 2.4} ${y + 9}Z`, INK, BONE, 0.8)).join("")}</svg>${USES.map(([t, x, y]) => `<h3 class="use" style="left:${(x - 70) / 3.2}%;top:${(y - 9) / 2.16}%">${t}</h3>`).join("")}`;

const at = (x, y, w, z = 1) => ({ x, y, w, z });
export const RELIC_PAGES = {
  //    censer            wings              chalice             aegis              crown              veil              lantern
  a: { name: "Worn", back: vessel, at: [at(134, 172, 38, 4), { ...at(56, 82, 64, 0), hidden: true }, at(160, 134, 34, 3), at(212, 146, 56, 4), at(160, 22, 50, 3), at(160, 78, 62, 2), at(100, 142, 48, 4)] },
  b: { name: "The great window", back: lights, small: true, at: Array.from({ length: 7 }, (_, i) => at(28 + i * 44, 122, 35)) },
  c: { name: "By use", back: used, small: true, at: [at(208, 52, 48), at(44, 52, 48), at(44, 158, 48), at(276, 52, 48), at(112, 158, 48), at(112, 52, 48), at(242, 158, 48)], does: ["Third hit burns", "Second jump", "Focus mends more", "Timed guard", "Soul comes back", "Shadow dash", "Light in the dark"] },
};
