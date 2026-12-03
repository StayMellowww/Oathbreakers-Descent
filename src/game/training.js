import { BASE_JUMP, POGO_HEIGHT, TileMap, circle, hitsBox, launch, rect, stepBody } from "../engine/physics.js";
import { DASH_TICKS, DASH_STEP, shadowThrust, makeTechniques, moveTechnique, primaryShape, RELICS, WEAPONS } from "./armory.js";

const FLOOR = 216;
const SPAWN = 119;
const BODY_WIDTH = 10;
const BODY_HEIGHT = 20;
const DUMMY_HP = 200;
const total = frames => frames.reduce((a,b) => a+b,0);
export const ANCHORS = [
  { x:368,y:184,w:16,h:14,id:"bell" },
  { x:344,y:152,w:16,h:8,id:"spikes" },
  { x:368,y:120,w:16,h:14,id:"bell" },
];
export const SHELVES = [
  rect(286,192,24,7), rect(328,88,32,7),
  rect(384,120,28,7), rect(408,152,28,7), rect(432,184,28,7),
];
export const STONE = [rect(0,FLOOR,264,54), rect(312,FLOOR,168,54), rect(264,256,48,14)];

export function trainingMap() {
  const map = new TileMap();
  for (const b of STONE) map.fill(b.x/8,b.y/8,b.w/8,Math.ceil(b.h/8));
  map.fill(-1,0,1,34);
  map.fill(60,0,1,34);
  map.shelves.push(...SHELVES);
  return map;
}

export class Training {
  constructor(cue, report) {
    this.cue = cue;
    this.report = report;
    this.map = trainingMap();
    this.worn = new Set(RELICS.map(r => r.id));
    this.slots = [0,5];
    this.activeSlot = 0;
    this.tick = 0;
    this.reset();
  }

  get tier() { return 7 - this.worn.size; }
  get cap() { return 100 - this.tier * 10; }
  get power() { return 20 - this.tier * 2; }
  get weapon() { return this.slots[this.activeSlot]; }
  get dummyBox() { return rect(this.dummy.x - 8,184,16,32); }

  reset() {
    this.body = { x:SPAWN, y:FLOOR-BODY_HEIGHT, w:BODY_WIDTH, h:BODY_HEIGHT, vy:0,
      gravity:BASE_JUMP/128, grounded:true, coyote:0, buffer:0, facing:1, safeX:SPAWN, safeY:FLOOR-BODY_HEIGHT };
    this.dummy = { x:143, hp:DUMMY_HP, flash:0, pull:0 };
    this.action = null;
    this.queuedSwap = false;
    this.pendingAction = null;
    this.effects = [];
    this.travel=0;this.stride=0;this.ghosts=[];this.dashReady=0;
    this.pushX=0;this.hitStopMs=0;
    this.delayed = {};
    this.chain = 0;
    this.lastChain = -Infinity;
    this.censerReady = 0;
    this.guardReady = 0;
    this.invulnerable = 0;
    this.impact = 0;
    this.lastHit = null;
    this.pogoFlash = null;
    this.refill();
  }

  refill() {
    this.hp = this.cap;
    this.soul = this.cap;
  }

  setRelic(id, worn, announce = true) {
    if (worn === this.worn.has(id)) return;
    if (worn) this.worn.add(id);
    else {
      this.worn.delete(id);
      if (id === "censer") { this.chain = 0; this.delayed.burst = null; this.censerReady = 0; }
      if (id === "crown") this.delayed.tithe = null;
      if (id === "chalice") this.delayed.echo = null;
      if (id === "aegis") { this.guardReady = 0; if (this.action?.kind === "guard") this.action = null; }
      if (!this.worn.has("veil") && !this.worn.has("wings") && this.action?.kind==="dash") this.action=null;
    }
    this.hp = Math.min(this.hp,this.cap);
    this.soul = Math.min(this.soul,this.cap);
    if (announce) {
      if (!worn) this.cue("altar");
      this.report(RELICS.find(r => r.id === id).name + (worn ? " restored." : " impaled."));
    }
  }

  equip(slot, id) {
    if (!WEAPONS[id]) return;
    const other = 1-slot;
    if (this.slots[other] === id) this.slots[other] = this.slots[slot];
    this.slots[slot] = id;
  }

  start(kind, length, extra = {}) {
    const { facing } = this.body;
    this.action = { kind, length, frame:0, facing, ...extra };
  }

  requestSwap() {
    const a=this.action,frames=WEAPONS[a?.id]?.frames;
    if(!a||(a.kind==="slash"&&a.frame>=frames[0]+frames[1]))this.start("swap",3);
    else if (this.action.length - this.action.frame <= 6) this.queuedSwap = true;
  }

  damage(amount = 8, hazard = false) {
    const a = this.action;
    if (!hazard && a?.kind === "guard" && a.frame >= 4 && a.frame <= 10 && !a.caught &&
      Math.sign(this.dummy.x - (this.body.x + this.body.w/2)) === a.facing) {
      a.caught = true;
      this.hitStopMs=85;
      this.soul = Math.min(this.cap,this.soul+4);
      this.cue("blade");
      this.report("Aegis caught the dummy’s strike. +4 Soul.");
      return;
    }
    if (this.invulnerable || (!hazard && this.worn.has("veil") && a?.kind === "dash" && a.frame >= 4 && a.frame <= 8)) return;
    this.hp = Math.max(0,this.hp - amount);
    this.invulnerable = 48;
    this.impact = 12;
    this.delayed.echo = null;
    this.hitStopMs=85;
    this.pushX=2.4*Math.sign(this.body.x+5-this.dummy.x);
    this.start("stagger",8);
    this.cue("hurt");
    if (!this.hp) {
      this.reset();
      this.report("The Vessel returned to the font.");
    } else this.report("The Vessel took " + amount + " damage.");
  }

  hit(factor, power, cue) {
    const amount = Math.max(1,Math.round(factor*power));
    this.dummy.hp = Math.max(0,this.dummy.hp-amount);
    this.dummy.flash = 8;
    this.dummy.resetAt = this.dummy.hp ? null : this.tick+60;
    this.impact = 9;
    this.lastHit = { amount, x:this.dummy.x, until:this.tick+24 };
    this.cue(cue);
    this.report("Dummy took " + amount + " damage · " + this.dummy.hp + " / " + DUMMY_HP + " HP.");
  }

  primaryContact(a, factor) {
    const w = WEAPONS[a.id];
    this.hit(factor,this.power,w.cue);
    this.hitStopMs=w.hitStopMs;
    if(a.kind!=="pogo")this.pushX=-1.5*a.facing;
    if (a.earned) return;
    a.earned = true;
    this.soul = Math.min(this.cap,this.soul+w.soul);
    if (this.worn.has("crown") && !this.delayed.tithe) this.delayed.tithe = this.tick+12;
    if (this.worn.has("censer") && this.censerReady <= this.tick) {
      this.chain = this.tick-this.lastChain > 120 ? 1 : this.chain+1;
      this.lastChain = this.tick;
      if (this.chain === 3) {
        this.delayed.burst = { x:this.dummy.x,y:199,start:this.tick+1, power:this.power };
        this.censerReady = this.tick+37;
        this.chain = 0;
      }
    }
  }

  handleActions(input) {
    if (input.swap) this.requestSwap();
    const pressed = ["attack","technique","guard","dash"].find(key => input[key]);
    if (pressed) this.pendingAction = { key:pressed, down:input.down, expires:this.tick+6 };
    if (this.pendingAction?.expires < this.tick) this.pendingAction = null;
    const canDash=this.tick>=this.dashReady&&!this.body.dashed&&(this.worn.has("wings")||this.worn.has("veil"));
    if(this.action){
      const a=this.action,frames=WEAPONS[a.id]?.frames;
      if(a.kind!=="slash"||a.frame<frames[0]+frames[1]||this.pendingAction?.key!=="dash"||!canDash)return;
      this.action=null;
    }
    const command = this.pendingAction;
    this.pendingAction = null;
    const id = this.weapon;
    const w = WEAPONS[id];
    if (command?.key === "attack") {
      const down = command.down && !this.body.grounded;
      this.start(down?"pogo":"slash",down?Infinity:total(w.frames),{ id, beats:new Set() });
      if (!down) this.cue(w.cue);
    } else if (command?.key === "technique") {
      if (this.soul < 10 || this.effects.some(e => e.id === id&&!e.primary)) return;
      this.soul -= 10;
      this.start("technique",total(w.technique),{ id });
      this.cue(w.cue);
    } else if (command?.key === "guard" && this.body.grounded && this.worn.has("aegis") && this.tick >= this.guardReady) {
      this.start("guard",25);
      this.guardReady = this.tick+55;
    } else if (command?.key === "dash" && canDash) {
      this.start("dash",DASH_TICKS);
      this.dashReady=this.tick+18;
      this.pushX=0;
      this.body.dashed = true;
    } else if (input.focus && !input.move && this.body.grounded && this.soul >= 18) {
      this.start("focus",60);
    }
  }

  move(input) {
    const b = this.body;
    const a = this.action;
    const previousFeet = b.y+b.h;
    const flying = a?.kind === "dash";
    const previousX=b.x;
    stepBody(b,this.map,{
      move:flying || a?.kind === "focus" || a?.kind === "stagger" ? 0 : input.move,
      jump:!flying && a?.kind !== "focus" && input.jump,
      released:!flying&&input.released,
      doubleJump:this.worn.has("wings"),
      suspended:flying,
      dash:flying ? a.facing*DASH_STEP : 0,
    });
    if(this.pushX){
      this.map.move(b,this.pushX,0);
      this.pushX=Math.abs(this.pushX)>.12?this.pushX*.66:0;
    }
    this.travel=b.x-previousX;
    if(b.grounded&&!flying){b.dashed=false;this.stride+=Math.abs(this.travel)*.27;}
    this.ghosts=this.ghosts.filter(g=>this.tick-g.born<8);
    if(flying&&this.worn.has("veil")&&a.frame%2===1)this.ghosts.push({
      x:previousX+5,feet:previousFeet,born:this.tick,b:{grounded:b.grounded,facing:a.facing},
      action:{kind:"dash",id:this.weapon,age:a.frame,face:a.facing},worn:[...this.worn],
    });
    const feet = b.y+b.h, center = b.x+b.w/2;
    if (feet <= previousFeet) {
      if (b.grounded) { b.safeX = b.x; b.safeY = b.y; }
      return;
    }
    const downstroke = a?.kind === "pogo" && a.frame >= 3;
    const crossed = (y, x, width) => previousFeet <= y && feet >= y && Math.abs(center-x) < (b.w+width)/2;
    const anchor = ANCHORS.find(p => crossed(p.y,p.x,p.w));
    const target = this.dummyBox;
    const onDummy = this.dummy.hp && crossed(target.y,this.dummy.x,target.w);
    if (downstroke && (anchor || onDummy)) {
      b.y = (anchor?.y ?? target.y)-b.h;
      launch(b,anchor ? POGO_HEIGHT : POGO_HEIGHT*WEAPONS[a.id].pogo);
      b.canCut = false;
      if(this.worn.has("wings")){b.dashed=false;this.dashReady=this.tick;}
      if (anchor) {
        this.cue("bell");
        this.report("Pogo · 44 px rise");
        this.pogoFlash = { x:anchor.x,y:anchor.y,until:this.tick+16 };
      } else this.primaryContact(a,a.id === 2 ? 0.90 : WEAPONS[a.id].power);
      this.start("recoil",3);
    } else if (anchor?.id === "spikes") {
      b.x = b.safeX;
      b.y = b.safeY;
      b.vy = 0;
      this.damage(6,true);
    } else if (b.grounded && a?.kind === "pogo") this.start("recoil",6);
    if (b.grounded) { b.safeX = b.x; b.safeY = b.y; }
  }

  step(input) {
    this.tick++;
    this.impact = Math.max(0,this.impact-1);
    this.invulnerable = Math.max(0,this.invulnerable-1);
    this.dummy.flash = Math.max(0,this.dummy.flash-1);
    if (this.dummy.resetAt && this.tick >= this.dummy.resetAt) this.dummy = { x:143,hp:DUMMY_HP,flash:0,pull:0 };
    if (this.dummy.pullTicks > 0) {
      this.dummy.x = Math.max(8, Math.min(472, this.dummy.x + this.dummy.pull));
      this.dummy.pullTicks--;
    }
    const b = this.body;
    if (input.move && !this.action) b.facing = Math.sign(input.move);
    if (this.action?.kind === "focus" && this.action.frame < 48 && (!input.focus || input.move)) this.action = null;
    this.handleActions(input);
    const a = this.action;
    if (a) a.frame++;
    if (input.practice) this.damage();
    this.move(input);
    if (a && this.action === a) this.updateAction(a);
    this.updateEntities();
    if (!this.action && this.queuedSwap) {
      this.queuedSwap = false;
      this.requestSwap();
    }
  }

  updateAction(a) {
    const b = this.body;
    const x = b.x+b.w/2, y = b.y+b.h-10;
    const w = WEAPONS[a.id];
    if (a.kind === "swap" && a.frame === 3) this.activeSlot = 1-this.activeSlot;
    if (a.kind === "slash") {
      const phase = a.frame-w.frames[0];
      if(phase===1&&a.id===6)this.effects.push({...shadowThrust(x,y,a.facing,this.power),primary:true});
      if (phase > 0 && phase <= w.frames[1]) {
        const strike = primaryShape(w,phase,x,y,a.facing);
        if (strike) {
          if (this.dummy.hp && !a.beats.has(strike.beat) && hitsBox(strike.shape,this.dummyBox)) {
            a.beats.add(strike.beat);
            this.primaryContact(a,w.power);
          }
        }
      }
    }
    if (a.kind === "technique" && a.frame === w.technique[0]+1) {
      this.effects.push(...makeTechniques(a.id,x,y,b.y+b.h,a.facing,this.power,this.map));
      this.report(w.effect + " · 10 Soul");
    }
    if (a.kind === "focus" && a.frame === 48) {
      this.soul -= 18;
      this.hp = Math.min(this.cap,this.hp+12);
      if (this.worn.has("chalice")) this.delayed.echo = this.tick+6;
      this.cue("organ");
      this.report("Focus · +12 HP");
    }
    if (a.frame >= a.length) this.action = null;
  }

  updateEntities() {
    const d = this.delayed;
    if (d.tithe === this.tick) { this.soul = Math.min(this.cap,this.soul+3); d.tithe = null; }
    if (d.echo === this.tick) { this.hp = Math.min(this.cap,this.hp+6); d.echo = null; }
    if (d.leech === this.tick) { this.hp = Math.min(this.cap,this.hp+3); d.leech = null; }
    if (d.burst) {
      const age = this.tick-d.burst.start;
      if (age >= 6) d.burst = null;
      else if (age >= 0 && !d.burst.hit && this.dummy.hp && hitsBox(circle(d.burst.x,d.burst.y,14),this.dummyBox)) {
        d.burst.hit = true;
        this.hit(0.50,d.burst.power,"hurt");
      }
    }
    for (const e of this.effects) {
      const shape = moveTechnique(e,this.body,this.map);
      if (shape && this.dummy.hp && !e.hits.has(this.dummy) && hitsBox(shape,this.dummyBox)) {
        e.hits.add(this.dummy);
        this.hit(e.factor,e.power,WEAPONS[e.id].cue);
        this.hitStopMs=WEAPONS[e.id].hitStopMs;
        if (["splinter","feather"].includes(e.kind)) e.done = true;
        if (e.kind === "lash") {
          this.dummy.pull = -e.face*2;
          this.dummy.pullTicks = 6;
          e.retractAt = e.age;
          e.tip = e.x;
          e.life = e.age+6;
        }
        if (e.kind === "bite") d.leech = this.tick+12;
      }
      if (e.turn) { e.returning = true; e.turn = false; e.hits.clear(); }
    }
    this.effects = this.effects.filter(e => !e.done && e.age < e.life);
  }
}
