import { CONFIG } from "../config.js";
import { ageGallery } from "./levels/arenas.js";
import { MOVE, perTick, scaleLegacy, stepBody, launch, circle, rect, hitsBox } from "../engine/physics.js";
import { caps, lostRelics } from "./progression.js";
import { WEAPONS, directedStrike, strikeTarget, makeTechniques, moveTechnique } from "./weapons.js";
import { DASH_FREEZE, DASH_TICKS, shadowThrust, FULL_GROOVE, grooveFull, RELICS } from "./armory.js";

// The Emberwick-sized body: 8×16 (docs/reference/emberwick.md).
export const BODY_WIDTH = 8;
export const BODY_HEIGHT = 16;
const PUSH_EPSILON = scaleLegacy(.12);
const POGO_VERTICAL_GRACE = scaleLegacy(1);
const POGO_SIDE_GRACE = scaleLegacy(6);
// The down-slash as it is drawn: 10 px either side of the feet, from 4 px over them to 6 under. It bounces off any part
// of a body it meets, not only its head (the owner's playtest, 2026-12-22).
const DOWN_SLASH = { half: 10, over: 4, under: 6 };
const STRIDE_PER_PIXEL = .27 / scaleLegacy(1);
const STEP_CUTOFF = scaleLegacy(.01);

// How long a parry goes on turning blockable blows from the side it faced (Milestone 4.10, wing review).
export const PARRY_TICKS = 18;

// Focus: the Soul a Ward costs, and how long after a blow it cannot begin (5.1). Nothing hurts the Vessel for 66 ticks
// after a blow, and a Ward takes 56 of them from the stagger on, so without the wait every blow paid for its own healing.
// Held through the wait, Focus begins as it ends. In the air the Vessel hangs still for it (owner, 2026-12-22), once
// until it lands, whether or not it was held to the end: let go of and pressed again it would be free flight.
export const FOCUS = { cost: 18, wait: 90 };

// Climbing: how near the ladder a hand must be, how fast up and down (px a tick), how far apart its rungs are, and how
// long after letting go it cannot be caught again.
export const LADDER = { reach: 7, up: 1.2, down: 1.6, rung: 6, wait: 14 };

export class Player {
  constructor(state, cue = () => {}, report = () => {}) {
    this.state = state;
    this.cue = cue;
    this.report = report;
    this.tick = 0;
    this.place(scaleLegacy(400));
    this.sync();
  }

  place(x, feet = scaleLegacy(216)) {
    this.b = {
      x: x - BODY_WIDTH / 2,
      y: feet - BODY_HEIGHT,
      w: BODY_WIDTH,
      h: BODY_HEIGHT,
      vx: 0,
      vy: 0,
      grounded: true,
      holding: false,
      coyote: 0,
      buffer: 0,
      facing: 1,
    };
    this.effects = [];
    this.action = null;
    this.queue = null;
    this.dashUsed = false;
    this.invul = 0;
    this.hurtAt = -1000;
    this.hung = false;
    this.ladder = null;      // the ladder being climbed
    this.ladderReady = 0;
    this.guardUntil = 0;
    this.combo = 0;
    this.chainAt = -200;
    this.burstUntil = 0;
    this.tithe = 0;
    this.leech = 0;
    this.fed = 0;
    this.fedAt = -100;
    this.spiltAt = 0;
    this.flare = 0;
    this.impact = 0;
    this.impactX = 0;
    this.impactY = 0;
    this.hitStopMs = 0;
    this.stepAt = 0;
    this.slowUntil = 0;
    this.pogoHitId = null;
    this.landedAt = -100;
    this.dashReady = 0;
    this.ghosts = [];
    this.travel = 0;
    this.stride = 0;
    this.stillSince = 0; // cosmetic: drives the Vessel's idle look-around
    this.pushX = 0;
    this.pushY = 0;
  }

  sync() {
    this.hp = this.state.hp;
    this.soul = this.state.soul;
    this.active = this.state.active;
  }

  has(id) { return !lostRelics(this.state).includes(id); }
  get wornCount() { return 7 - lostRelics(this.state).length; }
  get x() { return this.b.x + this.b.w / 2; }
  get feet() { return this.b.y + this.b.h; }
  get centerY() { return this.b.y + this.b.h / 2; }
  get weapon() { return this.state.slots[this.active] ?? 0; }

  start(kind, length, extra = {}) {
    this.action = { kind, length, age: 0, id: this.weapon, face: this.b.facing, beats: new Set(), struck: new Map(), ...extra };
  }
  // `wards`: how many a blow takes; Nehushtar's and the Ascent's blades take two (5.9a).
  hurt(amount,from,blockable=true,wards=1) {
    if(amount<=0)return false;
    const a=this.action;
    // The rest of a blow already turned: it stays on the Vessel for up to 16 ticks, and none of them may hurt.
    // Unbroken contact is one blow even as it passes through (Malakor's wave); after a gap, only the side faced is safe.
    const t=this.turned;
    if(blockable&&t&&this.tick<t.until&&(this.tick-t.at<=1||(Math.sign(from-this.x)||t.face)===t.face)){t.at=this.tick;return false;}
    if(blockable&&a?.kind==="guard"&&a.age>=4&&a.age<=10&&!a.caught&&Math.sign(from-this.x)===a.face){
      a.caught=true;this.turned={face:a.face,at:this.tick,until:this.tick+PARRY_TICKS};this.soul=Math.min(caps(this.state).soul,this.soul+4);
      this.impact=Math.max(this.impact,10);this.impactX=Math.sign(from-this.x);this.impactY=0;
      this.hitStopMs=Math.max(this.hitStopMs,85);this.cue("parry");return "parry";
    }
    if(this.invul||(a?.kind==="dash"&&a.shadow&&a.age>DASH_FREEZE&&a.age<=DASH_FREEZE+7))return false;
    this.hp=Math.max(0,this.hp-wards);if(wards>1)this.heavyAt=this.tick;this.hurtAt=this.tick;this.invul=CONFIG.hurtTicks;this.impact=8;
    if(this.fed){this.fed=0;this.spiltAt=this.tick;}   // the Greatsword's groove is spilled
    this.impactX=Math.sign(from-this.x);this.impactY=0;
    this.hitStopMs=Math.max(this.hitStopMs,wards>1?130:amount>=8?85:45);
    this.pushX=scaleLegacy(3.6)*(Math.sign(this.x-from)||-this.b.facing);this.pushY=scaleLegacy(-1.25);
    this.start("stagger",8);this.cue(wards>1?"armor-heavy":"armor");return true;
  }
  hit(target,damage,hitStopMs=45) {
    if(target?.canTakeHit===false)return;
    target.hp=Math.max(0,target.hp-Math.max(1,Math.round(damage*(target.hide??1))));   // `hide`: the share a thick skin lets through (4.10d)
    target.flash=8;
    this.impact=Math.max(this.impact,hitStopMs>=85?10:6);
    this.impactX=Math.sign((target.x??target.box.x+target.box.w/2)-this.x);
    this.impactY=Math.sign(target.box.y+target.box.h/2-this.centerY);
    const dull=(target.hide??1)<1;
    this.hitStopMs=Math.max(this.hitStopMs,dull?Math.round(hitStopMs*0.6):hitStopMs);this.cue(dull?"thud":"clang");
  }
  melee(target,a,factor) {
    if(target?.canTakeHit===false)return;
    const c=caps(this.state),w=WEAPONS[a.id];
    this.hit(target,c.power*factor,w.hitStopMs);
    if(a.paid)return;
    if(a.kind!=="pogo"){
      if(a.up)this.pushY=scaleLegacy(1.15);
      else this.pushX=-a.face*scaleLegacy(1.5);
    }
    a.paid=true;this.soul=Math.min(c.soul,this.soul+w.soul);
    if(a.id===3&&!grooveFull(this)&&++this.fed===FULL_GROOVE){this.fedAt=this.tick;this.cue("groove-full");}
    if(this.has("crown")&&!this.tithe)this.tithe=this.tick+12;
    if(this.has("censer")&&this.tick>=this.burstUntil){
      this.combo=this.tick-this.chainAt<=120?this.combo+1:1;this.chainAt=this.tick;
      if(this.combo===3){this.hit(target,c.power*.5);this.flare=9;this.combo=0;this.burstUntil=this.tick+36;}
    }
  }
  command(input) {
    const cmd=input.command;
    if(cmd)this.queue={cmd,up:input.up,down:input.down,until:this.tick+6};
    if(this.queue?.until<this.tick)this.queue=null;
    // One dash per airtime from the start (abilities are never gated); landing, a wall or a pogo refreshes it.
    const dashAvailable=this.tick>=this.dashReady&&!this.dashUsed;
    if(this.action){
      const a=this.action,w=WEAPONS[a.id];
      const recovering=a.kind==="slash"&&a.age>=w.frames[0]+w.frames[1];
      if(!recovering||!(this.queue?.cmd==="dash"&&dashAvailable||
        this.queue?.cmd==="swap"&&this.state.slots[1-this.active]!==null))return;
      this.action=null;
    }
    const q=this.queue;this.queue=null;
    const w=WEAPONS[this.weapon];
    const duration=frames=>frames.reduce((a,b)=>a+b,0);
    switch(q?.cmd){
      case "attack":
        this.start(q.down&&!this.b.grounded?"pogo":"slash",q.down&&!this.b.grounded?Infinity:duration(w.frames),{up:q.up});
        this.cue(w.cue);break;
      case "technique":
        if(this.soul>=10&&!this.effects.some(e=>e.id===this.weapon&&!e.primary)){
          this.soul-=10;this.start("technique",duration(w.technique));this.cue(w.cue);
        } break;
      case "swap":
        if(this.state.slots[1-this.active]!==null){
          this.start("swap",3);this.active=1-this.active;this.cue("swap");
        } break;
      case "guard": if(this.has("aegis")&&this.b.grounded&&this.tick>=this.guardUntil){this.start("guard",25);this.guardUntil=this.tick+55;}break;
      case "dash":
        if(dashAvailable){
          this.start("dash",DASH_TICKS,{shadow:this.has("veil")});
          this.dashUsed=true;this.dashReady=this.tick+CONFIG.dashCooldown;
          this.pushX=this.pushY=0;
        } break;
      case "art": if(this.has("censer")){this.start("art",34);this.cue("whip");}break;
      case "miracle": if(this.has("lantern")&&this.soul>=12){this.soul-=12;this.start("miracle",30);this.cue("bell");}break;
      default: if(input.focus&&!input.move&&!input.jump&&(this.b.grounded||!this.hung)&&this.hp<caps(this.state).hp&&this.soul>=FOCUS.cost&&this.tick-this.hurtAt>=FOCUS.wait){this.start("focus",60);this.hung=!this.b.grounded;}
    }
  }
  // `target` is one hittable thing (the practice target) or a list of them (it and the room's
  // actors). Strikes, pogo, techniques and effects test every one.
  // Up at a ladder, or Down on the landing over it, takes hold. Jump springs off (with Down it only lets go), and so does
  // anything done with the hands, or a blow.
  climb(input, ladders) {
    const b=this.b;
    if(this.ladder){
      if(this.action||input.command||input.jump){
        this.ladder=null;this.ladderReady=this.tick+LADDER.wait;
        if(input.jump&&!input.down){launch(b,MOVE.jumpSpeed);b.vx=input.move*perTick(MOVE.runMax);input={...input,jump:false};this.cue("jump");}
        else if(input.jump)input={...input,jump:false};
      }
      return input;
    }
    if(this.action||input.command||input.jump||this.tick<this.ladderReady)return input;
    const l=ladders?.find(l=>Math.abs(this.x-l.x)<=LADDER.reach&&(input.up?this.feet>l.top+1&&this.feet<=l.feet+1:input.down&&b.grounded&&Math.abs(this.feet-l.top)<1));
    if(l){
      this.ladder=l;Object.assign(b,{vx:0,vy:0,grounded:false,sliding:0,holding:false,canCut:false,buffer:0,coyote:0,usedWings:false,kicked:false,wallLock:0});
      this.dashUsed=false;this.hung=false;this.pushX=this.pushY=0;this.cue("rung");
    }
    return input;
  }
  rungs(input) {
    const b=this.b,l=this.ladder,before=this.feet,go=Number(Boolean(input.down))*LADDER.down-Number(Boolean(input.up))*LADDER.up;
    b.vx=b.vy=0;b.grounded=false;b.usedWings=false;
    b.x+=Math.max(-1.5,Math.min(1.5,l.x-this.x));
    b.y=Math.max(l.top,Math.min(l.feet,before+go))-b.h;
    if(Math.floor(before/(LADDER.rung*2))!==Math.floor(this.feet/(LADDER.rung*2)))this.cue("rung");
    if((go<0&&this.feet<=l.top)||(go>0&&this.feet>=l.feet)){b.grounded=true;this.ladder=null;this.ladderReady=this.tick+LADDER.wait;}
  }

  step(input,room,target) {
    const targets=(Array.isArray(target)?target:[target]).filter(Boolean);
    target=targets[0];
    this.combatMap=room.map;
    room.map.movingSolids = [
      ...(target?.portcullises ?? []),
      ...(target?.hollowFloor ? [] : room.bridgeCaps ?? []),
    ];
    ageGallery(room.map.shelves,this.b);
    this.tick++;this.pogoHitId=null;this.impact=Math.max(0,this.impact-1);this.flare=Math.max(0,this.flare-1);this.invul=Math.max(0,this.invul-1);
    if(this.action?.kind==="focus"&&this.action.age<48&&(!input.focus||input.move||input.jump))this.action=null;
    if(!this.action&&input.move)this.b.facing=Math.sign(input.move);
    input=this.climb(input,room.ladders);
    if(!this.ladder)this.command(input);
    const a=this.action;if(a)a.age++;
    const previousX=this.b.x,wasGrounded=this.b.grounded;
    const before=this.feet, dash=a?.kind==="dash";
    const movement=this.tick<this.slowUntil ? .65 : 1;
    const drive=dash?{vx:a.age<=DASH_FREEZE?0:a.face*perTick(MOVE.dashSpeed)}:a?.kind==="focus"&&!this.b.grounded?{vx:0}:null;
    const hadWings=this.b.usedWings;
    const climbing=Boolean(this.ladder);
    if(climbing)this.rungs(input);
    else stepBody(this.b,room.map,{move:dash||a?.kind==="focus"?0:input.move*movement*(this.has("crown")?1.12:1),
      jump:!dash&&input.jump,released:input.release,down:input.down,doubleJump:this.has("wings"),drive});
    if(dash&&a.age>=a.length)this.b.vx=a.face*perTick(MOVE.dashExit);
    // Wall cling faces away from the wall and refreshes the dash; a wall kick faces the way it flies.
    if(this.b.sliding){this.b.facing=-this.b.sliding;this.dashUsed=false;}
    if(this.b.usedWings&&!hadWings){this.flapAt=this.tick;this.cue("flap");}
    if(this.b.kicked){this.b.facing=-this.b.kicked;this.cue("wall");}
    if(this.pushX||this.pushY){
      room.map.move(this.b,this.pushX,this.pushY);
      this.pushX=Math.abs(this.pushX)>PUSH_EPSILON?this.pushX*.66:0;
      this.pushY=Math.abs(this.pushY)>PUSH_EPSILON?this.pushY*.66:0;
    }
    if(this.b.grounded&&!wasGrounded&&!climbing)this.landedAt=this.tick;
    this.travel=this.b.x-previousX;
    if (this.b.grounded && !dash) this.stride += Math.abs(this.travel) * STRIDE_PER_PIXEL;
    if (!this.b.grounded || this.action || Math.abs(this.travel) > 0.05) this.stillSince = this.tick;
    this.ghosts=this.ghosts.filter(g=>this.tick-g.born<8);
    if(dash&&a.shadow&&a.age%2===1){
      const worn=RELICS.filter(r=>this.has(r.id)).map(r=>r.id);
      this.ghosts.push({x:previousX+this.b.w/2,feet:before,born:this.tick,b:{grounded:wasGrounded,facing:a.face},
        action:{kind:"dash",id:a.id,age:a.age,face:a.face},worn});
    }
    if (this.b.grounded && input.move && Math.abs(this.travel) > STEP_CUTOFF && this.tick >= this.stepAt) {
      this.cue("step");this.stepAt=this.tick+18;
    }
    if(this.b.grounded)this.hung=false;
    if(this.b.grounded&&!dash)this.dashUsed=false;
    const c=caps(this.state),w=WEAPONS[a?.id??this.weapon];
    if(a?.kind==="pogo"&&a.age>=3&&this.feet>=before){
      const cross = (x, y, halfWidth) => before <= y + POGO_VERTICAL_GRACE &&
        this.feet >= y - POGO_VERTICAL_GRACE && Math.abs(this.x - x) < halfWidth + POGO_SIDE_GRACE;
      const bell=room.anchors.find(p=>cross(p.x,p.y,p.radius ?? scaleLegacy(8)));
      const slash=rect(this.x-DOWN_SLASH.half,before-DOWN_SLASH.over,DOWN_SLASH.half*2,this.feet-before+DOWN_SLASH.over+DOWN_SLASH.under);
      let wave=null,tall=null,struck=null,head=null,flank=null;
      for(const t of targets){
        const weapon=t.weaponAnchor;
        wave??=t.pogoAnchors?.find(p=>cross(p.x,p.y,p.radius)) ??
          (weapon&&cross(weapon.x,weapon.y,weapon.radius)?weapon:null);
        const top=t.crownAnchor ?? {x:t.x ?? t.box.x+t.box.w/2,y:t.box.y,radius:t.box.w/2};
        if(!struck&&t.canTakeHit!==false&&t.hp>0&&cross(top.x,top.y,top.radius)){struck=t;head=top;}
        // Below its head: whatever of it the slash meets, wherever the Vessel has fallen to.
        const body=!flank&&strikeTarget(slash,t,a.id,true)&&(hitsBox(slash,t.box)?t.box:t.head);
        if(body&&this.feet>body.y+POGO_VERTICAL_GRACE)flank=t;
        // Things to spring from that are not bodies may be tall too (`h`).
        tall??=t.pogoAnchors?.find(p=>p.h&&this.feet>p.y&&this.feet-DOWN_SLASH.over<p.y+p.h&&Math.abs(this.x-p.x)<p.radius+POGO_SIDE_GRACE)??null;
      }
      const from=bell??wave??head;wave??=tall;
      const side=!struck&&!bell&&!wave&&Boolean(flank);if(side)struck=flank;
      const landed=Boolean(struck);
      if(bell||wave||landed){
        if(from)this.b.y=from.y-this.b.h;launch(this.b,MOVE.pogoSpeed*(bell?1:w.pogo));this.b.canCut=false;this.b.holding=false;
        if(wave)this.pogoHitId=wave.id;
        this.dashUsed=false;this.dashReady=this.tick;
        // A helm on guard (the Glass Sentry's, 4.8c) turns a pogo as a shield turns a strike: the bounce, no harm.
        if(landed&&!bell&&(struck.helmed||side&&struck.shielded)&&!WEAPONS[a.id]?.shieldPierce){struck.ward=10;this.impact=Math.max(this.impact,6);this.cue("shield");}
        else if(landed&&!bell)this.melee(struck,a,a.id===2?.9:w.power);
        if(bell)this.cue("bell");else if(wave||landed&&a.id===5)this.cue("kick");
        this.start("recoil",3);
      }else if(this.b.grounded)this.start("recoil",6);
    }
    if(a?.kind==="slash"){
      const f=a.age-w.frames[0];
      if(f===1&&a.id===6)this.effects.push({...shadowThrust(this.x,this.centerY,a.face,c.power,a.up),primary:true});
      if(f>=1&&f<=w.frames[1]){
        const beat=a.id===2&&f>=5?1:0;
        const shape=directedStrike(a.id,f,this.x,this.centerY,a.face,a.up);
        for(const t of targets){
          const done=a.struck.get(t)??new Set();
          if(!done.has(beat)&&strikeTarget(shape,t,a.id)){done.add(beat);a.struck.set(t,done);a.beats.add(beat);this.melee(t,a,w.power);}
          // A shield turns it (4.6c): a ring of brass, the Vessel pushed back, nothing dealt.
          else if(shape&&!done.has(beat)&&t.shielded&&t.hp>0&&!WEAPONS[a.id]?.shieldPierce&&hitsBox(shape,t.box)){done.add(beat);a.struck.set(t,done);t.ward=10;this.pushX=-a.face*scaleLegacy(2.2);this.impact=Math.max(this.impact,6);this.cue("shield");}
        }
      }
    }
    if(a?.kind==="technique"&&a.age===w.technique[0]+1)this.effects.push(...makeTechniques(a.id,this.x,this.centerY,this.feet,a.face,c.power,room.map));
    if(a?.kind==="art"&&a.age===16){
      const width = scaleLegacy(40), height = scaleLegacy(24);
      const shape = rect(this.x + (a.face < 0 ? -width : 0), this.feet - height, width, height);
      for(const t of targets)if(strikeTarget(shape,t,a.id,true))this.melee(t,a,1.8);
    }
    if(a?.kind==="miracle"&&a.age===10){
      this.flare=16;
      const burst=circle(this.x,this.feet-scaleLegacy(12),scaleLegacy(65));
      for(const t of targets)if(strikeTarget(burst,t,a.id,true))this.hit(t,c.power*1.2,w.hitStopMs);
    }
    if(a?.kind==="focus"&&a.age===48){this.soul-=FOCUS.cost;this.hp=Math.min(c.hp,this.hp+1);this.cue(this.has("chalice")?"focus":"organ");}
    if(a?.kind==="focus"&&a.age===54&&this.has("chalice"))this.hp=Math.min(c.hp,this.hp+1);
    if(a&&a===this.action&&a.age>=a.length)this.action=null;
    if(this.tick===this.tithe){if(this.has("crown"))this.soul=Math.min(c.soul,this.soul+3);this.tithe=0;}
    if(this.tick===this.leech){this.hp=Math.min(c.hp,this.hp+1);this.cue("lamprey-drink");}
    for(const e of this.effects){
      // The bite is held in the hand: it goes where the Vessel goes, and ends if they let go of it.
      if(e.held){e.x=this.x+e.held;e.y=this.centerY;if(this.action?.kind!=="technique")e.done=true;}
      const shape=moveTechnique(e,this.b,room.map);   // null on a tick it cannot strike
      for(const t of targets){
        // A technique that meets a shield is turned with the same ring, and spent on it.
        if(shape&&!e.done&&!e.hits.has(t)&&t.shielded&&t.hp>0&&!WEAPONS[e.id]?.shieldPierce&&hitsBox(shape,t.box)){e.hits.add(t);t.ward=10;this.cue("shield");if(e.kind==="feather"||e.kind==="splinter")e.done=true;continue;}
        if(e.done||!strikeTarget(shape,t,e.id)||e.hits.has(t))continue;
        this.hit(t,e.factor*e.power,WEAPONS[e.id].hitStopMs);e.hits.add(t);
        // The Greatsword's bite gives back a Ward once nine blows have filled its groove, and empties it (4.10e). At
        // full Wards it takes nothing and stays full.
        if(e.kind==="bite"&&this.hp<c.hp&&grooveFull(this)){this.leech=this.tick+12;this.fed=0;this.leechFrom={x:e.x+e.face*8,y:e.y};}
        if(e.kind==="feather"||e.kind==="splinter")e.done=true;
      }
      if(e.turn){e.returning=true;e.turn=false;e.hits.clear();}
    }
    this.effects=this.effects.filter(e=>!e.done&&e.age<e.life);
  }
}
