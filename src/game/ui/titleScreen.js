import { CONFIG } from "../../config.js";

const STYLE_ID = "oathbreaker-title-style";
const STYLE = `
#title-screen{position:fixed;inset:0;z-index:6;pointer-events:auto;overflow:hidden;
  background:radial-gradient(ellipse at 50% 38%,rgba(12,9,16,.34),rgba(4,3,7,.86) 78%,#040307);
  color:#efe3c6;font-family:Georgia,"Times New Roman",serif;text-shadow:0 2px 8px #050409;
  display:flex;flex-direction:column;align-items:center;justify-content:center;animation:title-fade .9s ease-out both}
#title-screen[hidden]{display:none}
#title-screen [hidden]{display:none!important}
#title-screen .title-art{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;
  filter:brightness(.6) saturate(.92) contrast(1.05);opacity:0;transition:opacity 1.1s ease}
#title-screen.has-art .title-art{opacity:1}
#title-screen .title-ash{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
#title-screen .title-vignette{position:absolute;inset:0;pointer-events:none;
  background:radial-gradient(ellipse at 50% 46%,transparent 42%,rgba(3,2,6,.66) 100%)}
#title-screen .title-panel{position:relative;z-index:2;display:flex;flex-direction:column;align-items:center;
  text-align:center;padding:2vh 6vw;max-width:min(92vw,980px)}
#title-screen .title-overline{font:600 clamp(9px,1.05vw,16px)/1.4 system-ui,sans-serif;
  letter-spacing:.52em;text-transform:uppercase;color:#c9a86b;opacity:.9}
#title-screen h1.title{margin:.14em 0 .05em;font-weight:400;text-transform:uppercase;
  font-size:clamp(40px,8.6cqw,150px);line-height:.94;letter-spacing:.1em;color:#f4e7c4;
  text-shadow:0 0 26px rgba(214,170,96,.28),0 3px 10px #050409}
#title-screen h1.title .accent{display:block;font-size:.62em;letter-spacing:.34em;color:#e6c98f}
#title-screen .title-rule{display:flex;align-items:center;justify-content:center;gap:.9em;width:min(60vw,420px);
  margin:.7em 0 1.1em;color:#d8b577}
#title-screen .title-rule:before,#title-screen .title-rule:after{content:"";height:1px;flex:1;
  background:linear-gradient(90deg,transparent,#d8b577,transparent)}
#title-screen .title-sub{font:italic clamp(12px,1.32vw,22px)/1.5 Georgia,serif;letter-spacing:.05em;
  color:#d4c2a4;margin:0 0 1.5em}
#title-screen .title-menu{display:flex;flex-direction:column;gap:.28em;width:min(74vw,380px)}
#title-screen .title-menu button,#title-screen .title-confirm button{font:inherit;cursor:pointer;
  color:#e9dcc0;background:linear-gradient(180deg,#1b1a22cc,#141119e6);border:1px solid #6f6350;
  padding:.62em 1em;letter-spacing:.06em;text-align:left;display:flex;flex-direction:column;gap:.18em;
  transition:border-color .16s,color .16s,background .16s;text-shadow:inherit}
#title-screen .title-menu button .row,#title-screen .title-confirm button .row{display:flex;
  align-items:baseline;justify-content:space-between;gap:1em;width:100%}
#title-screen .title-menu button small,#title-screen .title-confirm button small{font:600 clamp(9px,.82vw,14px)/1.35 system-ui,sans-serif;
  letter-spacing:.14em;text-transform:uppercase;color:#b7a482}
#title-screen .title-menu button[aria-selected=true],#title-screen .title-menu button:focus-visible,
#title-screen .title-confirm button[aria-selected=true],#title-screen .title-confirm button:focus-visible{
  border-color:#e2c07d;color:#fff0cf;background:linear-gradient(180deg,#3a3140,#241d2b);outline:none;
  box-shadow:0 0 0 1px #e2c07d55,0 0 22px rgba(226,192,125,.18)}
#title-screen .title-menu button:disabled{opacity:.4;cursor:default}
#title-screen .title-menu button.danger[aria-selected=true],#title-screen .title-menu button.danger:focus-visible{
  border-color:#d98a6a;color:#ffd9c6;background:linear-gradient(180deg,#3a2420,#241715);box-shadow:0 0 0 1px #d98a6a55,0 0 22px rgba(217,138,106,.2)}
#title-screen .title-confirm{display:flex;flex-direction:column;gap:.5em;width:min(74vw,420px)}
#title-screen .title-confirm p{margin:0 0 .4em;color:#d8c6aa;font-size:clamp(13px,1.24vw,21px);line-height:1.5}
#title-screen .title-confirm .confirm-row{display:flex;flex-direction:column;gap:.28em}
#title-screen .title-badge{margin-top:1.5em;padding:.5em 1.1em;border:1px solid #9d7f4a;color:#f0d79c;
  background:#1a1510cc;font:600 clamp(10px,.92vw,15px)/1.4 system-ui,sans-serif;letter-spacing:.2em;text-transform:uppercase}
#title-screen .title-foot{position:absolute;left:0;right:0;bottom:3.2%;z-index:2;text-align:center;
  font:600 clamp(9px,.82vw,14px)/1.5 system-ui,sans-serif;letter-spacing:.26em;text-transform:uppercase;color:#9f927c}
#title-screen .title-foot kbd{color:#d3b784;font:inherit}
@keyframes title-fade{from{opacity:0}to{opacity:1}}
@media(prefers-reduced-motion:reduce){#title-screen{animation:none}#title-screen .title-art{transition:none}}
`;

function el(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined) node.textContent = text;
  return node;
}

export class TitleScreen {
  constructor(options) {
    this.audio = options.audio;
    this.reduced = Boolean(options.reduced);
    this.isDemo = Boolean(options.isDemo);
    this.hasSave = Boolean(options.hasSave);
    this.stats = options.stats || { kills: 0, sacrificed: 0, total: 8 };
    this.onWake = options.onWake || (() => {});
    this.onContinue = options.onContinue || (() => {});
    this.onNew = options.onNew || (() => {});
    this.onToggleMute = options.onToggleMute || null;
    this.root = options.root || document.getElementById("title-screen");
    if (!this.root) {
      this.root = el("div");
      this.root.id = "title-screen";
      (document.getElementById("stage") || document.body).append(this.root);
    }
    this.root.hidden = true;
    this.view = "menu";
    this.selected = 0;
    this.woken = false;
    this.raf = 0;
    this.motes = [];
    this.build();
    this.injectStyle();
  }

  injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = el("style");
    style.id = STYLE_ID;
    style.textContent = STYLE;
    document.head.append(style);
  }

  build() {
    this.root.replaceChildren();
    this.art = el("img", "title-art");
    this.art.alt = "";
    this.art.setAttribute("aria-hidden", "true");
    this.art.addEventListener("load", () => this.root.classList.add("has-art"));
    this.art.addEventListener("error", () => this.root.classList.remove("has-art"));
    this.art.src = "assets/title_bg.png";
    this.root.append(this.art);

    this.canvas = el("canvas", "title-ash");
    this.canvas.setAttribute("aria-hidden", "true");
    this.root.append(this.canvas);
    this.ctx = this.canvas.getContext("2d");

    this.root.append(el("div", "title-vignette"));

    const panel = el("div", "title-panel");
    panel.append(el("div", "title-overline", "A Reverse-Progression Boss Rush"));
    const h1 = el("h1", "title");
    h1.append(document.createTextNode("Oathbreaker’s"));
    h1.append(el("span", "accent", "Descent"));
    panel.append(h1);
    const rule = el("div", "title-rule");
    rule.append(el("span", undefined, "✧"));
    panel.append(rule);
    panel.append(el("p", "title-sub", "The Church finished your face before it gave you a name."));

    this.menu = el("div", "title-menu");
    this.menuButtons = [];
    const cont = el("button");
    cont.type = "button";
    const contRow = el("span", "row");
    contRow.append(el("span", undefined, "Continue Descent"));
    cont.append(contRow);
    if (this.hasSave) {
      const s = this.stats;
      const meta = el("small", undefined, "Boss Kills " + s.kills + "/" + s.total + " · Relics Sacrificed " + s.sacrificed);
      cont.append(meta);
      cont.addEventListener("click", () => this.chooseContinue());
    } else {
      cont.disabled = true;
      cont.append(el("small", undefined, "No descent recorded yet"));
    }
    this.menu.append(cont);
    this.menuButtons.push(cont);

    const nw = el("button");
    nw.type = "button";
    const nwRow = el("span", "row");
    nwRow.append(el("span", undefined, "New Descent"));
    nw.append(nwRow);
    nw.addEventListener("click", () => this.chooseNew());
    this.menu.append(nw);
    this.menuButtons.push(nw);
    panel.append(this.menu);

    this.confirm = el("div", "title-confirm");
    this.confirm.hidden = true;
    this.confirm.append(el("p", undefined,
      "Begin a new descent? The current record — " + this.stats.kills + "/" + this.stats.total +
      " kills, " + this.stats.sacrificed + " relics sacrificed — will be erased."));
    const row = el("div", "confirm-row");
    this.confirmButtons = [];
    const erase = el("button");
    erase.type = "button";
    erase.className = "danger";
    erase.append(el("span", "row"));
    erase.firstChild.append(el("span", undefined, "Erase and begin"));
    erase.addEventListener("click", () => this.doNew());
    const keep = el("button");
    keep.type = "button";
    const keepRow = el("span", "row");
    keepRow.append(el("span", undefined, "Keep the record"));
    keep.append(keepRow);
    keep.addEventListener("click", () => this.backToMenu());
    row.append(erase, keep);
    this.confirmButtons.push(erase, keep);
    this.confirm.append(row);
    panel.append(this.confirm);

    if (this.isDemo) {
      panel.append(el("div", "title-badge", "Browser Demo — Wrath Wing & First Trial"));
    }
    this.root.append(panel);
    this.root.append(el("div", "title-foot"));
    this.foot = this.root.querySelector(".title-foot");
    this.refresh();
  }

  refresh() {
    const menuView = this.view === "menu";
    this.menu.hidden = !menuView;
    this.confirm.hidden = menuView;
    const items = menuView ? this.menuButtons : this.confirmButtons;
    this.selected = Math.max(0, Math.min(this.selected, items.length - 1));
    items.forEach((b, i) => b.setAttribute("aria-selected", String(i === this.selected && !b.disabled)));
    if(this.padGuide){this.foot.textContent=this.padGuide;return;}
    this.foot.innerHTML = menuView
      ? "<kbd>↑</kbd> <kbd>↓</kbd> Select &nbsp;·&nbsp; <kbd>Enter</kbd> Confirm" + (this.onToggleMute ? " &nbsp;·&nbsp; <kbd>M</kbd> Mute" : "")
      : "<kbd>←</kbd> <kbd>→</kbd> Choose &nbsp;·&nbsp; <kbd>Enter</kbd> Confirm &nbsp;·&nbsp; <kbd>Esc</kbd> Back";
  }

  move(delta) {
    const items = this.view === "menu" ? this.menuButtons : this.confirmButtons;
    const count = items.length;
    for (let step = 0; step < count; step++) {
      this.selected = (this.selected + delta + count) % count;
      if (!items[this.selected].disabled) break;
    }
    this.refresh();
    this.focusSelected();
  }

  focusSelected() {
    const items = this.view === "menu" ? this.menuButtons : this.confirmButtons;
    const b = items[this.selected];
    if (b && !b.disabled) b.focus({ preventScroll: true });
  }

  activate() {
    const items = this.view === "menu" ? this.menuButtons : this.confirmButtons;
    const b = items[this.selected];
    if (b && !b.disabled) b.click();
  }

  chooseContinue() {
    if (!this.hasSave) return;
    this.onContinue();
  }

  chooseNew() {
    if (this.hasSave) {
      this.view = "confirm";
      this.selected = 0;
      this.refresh();
      this.focusSelected();
      return;
    }
    this.doNew();
  }

  doNew() {
    this.onNew();
  }

  backToMenu() {
    this.view = "menu";
    this.selected = this.menuButtons.findIndex(b => !b.disabled);
    if (this.selected < 0) this.selected = 0;
    this.refresh();
    this.focusSelected();
  }

  wake() {
    if (this.woken) return;
    this.woken = true;
    this.onWake();
  }

  onKeyDown = (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const code = e.code;
    if (code === "KeyM" && this.onToggleMute) {
      e.preventDefault();
      this.wake();
      this.onToggleMute();
      return;
    }
    if (this.view === "menu") {
      if (code === "ArrowUp" || code === "ArrowLeft") { e.preventDefault(); this.wake(); this.move(-1); return; }
      if (code === "ArrowDown" || code === "ArrowRight") { e.preventDefault(); this.wake(); this.move(1); return; }
      if (code === "Enter" || code === "Space" || code === "NumpadEnter") { e.preventDefault(); this.wake(); this.activate(); return; }
    } else {
      if (code === "ArrowLeft" || code === "ArrowUp" || code === "ArrowRight" || code === "ArrowDown") {
        e.preventDefault(); this.wake(); this.move(code === "ArrowLeft" || code === "ArrowUp" ? -1 : 1); return;
      }
      if (code === "Enter" || code === "Space" || code === "NumpadEnter") { e.preventDefault(); this.wake(); this.activate(); return; }
      if (code === "Escape") { e.preventDefault(); this.wake(); this.backToMenu(); return; }
    }
  };

  onPointerDown = () => this.wake();

  startMotes() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = (this.canvas.width = Math.floor(window.innerWidth * dpr));
    const h = (this.canvas.height = Math.floor(window.innerHeight * dpr));
    this.canvas.style.width = window.innerWidth + "px";
    this.canvas.style.height = window.innerHeight + "px";
    const target = this.reduced ? 26 : Math.min(70, Math.round(window.innerWidth / 22));
    this.motes = [];
    for (let i = 0; i < target; i++) {
      this.motes.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: (0.6 + Math.random() * 1.9) * dpr,
        vy: (0.14 + Math.random() * 0.5) * dpr,
        vx: (Math.random() - 0.5) * 0.22 * dpr,
        a: 0.12 + Math.random() * 0.4,
        tw: Math.random() * Math.PI * 2,
      });
    }
    this.ctx.clearRect(0, 0, w, h);
    if (this.reduced) { this.drawMotes(0, w, h); return; }
    let last = performance.now();
    const loop = (now) => {
      const dt = Math.min(48, now - last);
      last = now;
      this.drawMotes(dt, w, h);
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }

  drawMotes(dt, w, h) {
    const c = this.ctx;
    c.clearRect(0, 0, w, h);
    for (const m of this.motes) {
      m.y -= m.vy * (dt / 16.7 || 1);
      m.x += m.vx * (dt / 16.7 || 1) + Math.sin((m.tw += 0.01)) * 0.2;
      if (m.y < -4) { m.y = h + 4; m.x = Math.random() * w; }
      if (m.x < -4) m.x = w + 4; else if (m.x > w + 4) m.x = -4;
      const glow = 0.7 + 0.3 * Math.sin(m.tw * 2.3);
      c.beginPath();
      c.fillStyle = "rgba(255,224,178," + (m.a * glow).toFixed(3) + ")";
      c.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      c.fill();
    }
  }

  onResize = () => {
    if (this.root.hidden) return;
    cancelAnimationFrame(this.raf);
    this.startMotes();
  };

  open() {
    this.view = "menu";
    this.selected = this.menuButtons.findIndex(b => !b.disabled);
    if (this.selected < 0) this.selected = 0;
    this.root.hidden = false;
    this.refresh();
    this.startMotes();
    window.addEventListener("keydown", this.onKeyDown, true);
    window.addEventListener("pointerdown", this.onPointerDown, true);
    window.addEventListener("resize", this.onResize);
    const first = this.menuButtons[this.selected];
    if (first && !first.disabled) first.focus({ preventScroll: true });
  }

  close() {
    if (this.root.hidden) return;
    this.root.hidden = true;
    cancelAnimationFrame(this.raf);
    window.removeEventListener("keydown", this.onKeyDown, true);
    window.removeEventListener("pointerdown", this.onPointerDown, true);
    window.removeEventListener("resize", this.onResize);
  }
}

export const TITLE_IS_DEMO = CONFIG.IS_DEMO;
