import {gateBodies} from "../levels/arenas.js";
import { CONFIG } from "../../config.js";
import { jointsOf, poseOf, stepTrain } from "./choreography.js";
import { capsule, rect, hitsBox } from "../../engine/physics.js";

export function arenaMetrics(arena = {}) {
  const left = arena.left ?? 0;
  const right = arena.right ?? left + 384;
  const floor = arena.floor ?? 216;
  const top = arena.top ?? floor - 128;
  const width = Math.max(1, right - left);
  const height = Math.max(1, floor - top);
  return { left, right, floor, top, width, height, sx: width / 384, sy: height / 128 };
}

export const arenaX = (boss, x) => boss.left + x * boss.sx;
export const arenaY = (boss, rise = 0) => boss.floor - rise * boss.sy;

export function floorBox(boss, x, rise, width, height) {
  return rect(
    arenaX(boss, x),
    boss.floor - (rise + height) * boss.sy,
    width * boss.sx,
    height * boss.sy,
  );
}

export function worldFloorBox(boss, x, rise, width, height) {
  return rect(x - width * boss.sx / 2, boss.floor - (rise + height) * boss.sy, width * boss.sx, height * boss.sy);
}

export function worldCircle(boss, x, rise, radius) {
  return { kind: "circle", x, y: arenaY(boss, rise), r: radius * boss.sx };
}

export function ringSegments(boss, x, rise, radius, thickness = 2) {
  const points = Array.from({ length: 9 }, (_, i) => {
    const angle = i * Math.PI / 4;
    return {
      x: x + Math.cos(angle) * radius * boss.sx,
      y: arenaY(boss, rise + Math.sin(angle) * radius),
    };
  });
  return points.slice(0, -1).map((point, i) => capsule(
    point.x, point.y, points[i + 1].x, points[i + 1].y, thickness * boss.sx,
  ));
}

export function tell(shape, color = "gold", label = "") {
  return { shape, color, label };
}

export function attackHit(shape, id, damage = 6, options = {}) {
  return { shape, id, damage, frontal: false, ...options };
}

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const moveToward = (value, target, step) => value + clamp(target - value, -step, step);

export class BaseBoss {
  constructor({
    id, name, title, hp, arena, attacks, rite, phaseTwo = attacks,
    tint = [1, 0.9, 0.78, 1], bodyWidth = 34, bodyHeight = 58,
    staggerThreshold = 24, cue = () => {},
  }) {
    Object.assign(this, arenaMetrics(arena));
    this.id = id;
    this.name = name;
    this.title = title;
    this.maxHp = hp;
    this._hp = hp;
    this.rite=rite;
    this.crowd=0;
    const interleave=moves=>moves.flatMap(move=>[move,rite]);
    this.phaseOne = interleave(attacks);
    this.phaseTwo = interleave(phaseTwo);
    this.tint = tint;
    this.baseBodyWidth = bodyWidth;
    this.baseBodyHeight = bodyHeight;
    this.bodyWidth = bodyWidth * this.sx;
    this.bodyHeight = bodyHeight * this.sy;
    this.staggerThreshold = staggerThreshold;
    this.cue = cue;
    this.x = arenaX(this, 260);
    this.airHeight = 0;
    this.face = -1;
    this.clock = 0;
    this.previousX=this.x;
    this.train=Array.from({length:6},(_,i)=>({x:i*3,old:i*3,phase:i*.7}));
    this.state = "intro";
    this.age = 0;
    this.phase = 1;
    this.attackIndex = 0;
    this.currentAttack = null;
    this.attackData = null;
    this.attackTell = 0;
    this.attackActive = 0;
    this.attackRecovery = 0;
    this.hitIds = new Set();
    this.hazards = [];
    this.pogoAnchors = [];
    this.telegraphs = [];
    this.decoys = [];
    this.stagger = 0;
    this.staggerClock = 0;
    this.flash = 0;
    this.titlePending = true;
    this.shroud = 0;
    this.rimPlayer = false;
  }

  get hp() { return this._hp; }
  set hp(value) {
    if (!this.canTakeHit) return;
    const next = Math.max(0, Math.min(this.maxHp, value));
    const damage = this._hp - next;
    if (damage <= 0) return;
    this._hp = next;
    this.flash = 8;
    this.stagger += damage;
    this.staggerClock = 90;
    if (next <= 0) {
      this.state = "dead";
      this.deathProgress=0;
      this.hazards = [];
      this.pogoAnchors = [];
      this.telegraphs = [];
      this.decoys = [];
      this.shroud = 0;
      this.currentAttack = null;
      return;
    }
    if (this.phase === 1 && next <= this.maxHp * .5) {
      this.beginPhaseTransition();
      return;
    }
    if (this.stagger >= this.staggerThreshold && this.state === "recovery") {
      this.enterStagger();
    }
  }

  get canTakeHit() {
    return this.state==="recovery"||this.state==="staggered";
  }

  get hidden(){return this.state==="active"&&this.currentAttack?.guarded;}

  get portcullises(){
    const drop=Math.min(1,(this.clock+1)/3);
    const opening=this.defeated?Math.min(1,(this.deathProgress??0)*4):1-drop*drop;
    return gateBodies(this,opening);
  }

  get hollowFloor(){
    return this.id==="final"&&this.phase===2&&(this.state!=="transition"||this.age>=24);
  }

  get defeated() { return this.state === "dead"; }

  get weaponAnchor() {
    if (!this.canTakeHit || !["wrath","sloth","envy","final"].includes(this.id)) return null;
    const {tip}=jointsOf(this);
    const radius=this.id==="wrath"||this.id==="sloth"?9:4;
    const hit=this.hazards.find(h=>/^(hook|bell-swing|censer-impact|sword-cut-|borrow-)/.test(h.id));
    return {x:tip.x,y:tip.y-radius,radius,id:hit?.id};
  }

  get crownAnchor() {
    const {p,h,w,foot}=jointsOf(this);
    const beast=this.id==="gluttony";
    return {x:this.x+this.face*(p.lean*.55+(beast?w*.31:0)),y:foot-h*(beast?.93:.975),
      radius:beast?18:Math.max(6,w*.16)};
  }

  get box() {
    const height=poseOf(this).height;
    return rect(
      this.x - this.bodyWidth / 2,
      this.floor - height - this.airHeight,
      this.bodyWidth,
      height,
    );
  }

  consumeTitle() {
    if (!this.titlePending) return false;
    this.titlePending = false;
    return true;
  }

  attackList() {
    return this.phase === 1 ? this.phaseOne : this.phaseTwo;
  }

  beginAttack(player) {
    const list = this.attackList();
    if (!list.length) return;
    this.currentAttack = list[this.attackIndex % list.length];
    if(this.phase===2&&this.id==="final")this.airHeight=26*this.sy;
    this.attackData = this.currentAttack.prepare?.(this, player) ?? {};
    this.attackTell=Math.max(this.rite.tell,this.currentAttack.tell??0);
    this.attackActive = typeof this.currentAttack.activeTicks === "function"
      ? this.currentAttack.activeTicks(this, this.attackData) : this.currentAttack.activeTicks;
    this.attackRecovery=Math.max(this.rite.recovery,this.currentAttack.recovery??0);
    this.hitIds.clear();
    this.state = "tell";
    this.age = 0;
    this.telegraphs = this.currentAttack.telegraph?.(this, player, this.attackData, 0) ?? [];
    this.hazards = [];
    this.pogoAnchors = [];
    this.decoys = [];
    this.cue(this.currentAttack.cue ?? "organ");
  }

  enterStagger() {
    // Heavy damage buckles the pose for the remainder of this opening.
    this.state="staggered";
    this.stagger=0;
    this.staggerClock=0;
    this.onStagger();
    this.cue("clang");
  }

  onStagger() {}

  beginPhaseTransition() {
    this.phase = 2;
    this.crowd=0;
    this.state = "transition";
    this.age = 0;
    this.attackIndex = this.id==="final"?1:0;
    this.currentAttack = null;
    this.attackData = null;
    this.hazards = [];
    this.pogoAnchors = [];
    this.telegraphs = [];
    this.decoys = [];
    this.shroud = 0;
    this.cue("organ");
  }

  step(player) {
    const result = { hits: [], forces: [], pickups: [] };
    this.hazards = []; // Subclasses append their still-living hazards once per tick.
    if (this.defeated) return result;
    this.clock++;
    stepTrain(this);
    this.flash = Math.max(0, this.flash - 1);
    this.staggerClock = Math.max(0, this.staggerClock - 1);
    if (!this.staggerClock) this.stagger = Math.max(0, this.stagger - 0.5);

    if (this.state==="disengage"){
      this.age++;
      if(this.age===this.rite.tell){
        const shape=worldCircle(this,this.burstX,this.burstRise,25);
        this.telegraphs=[];
        this.hazards=[attackHit(shape,"repulse",1,{color:"ivory"})];
        if(hitsBox(shape,player.b))result.hits.push({...this.hazards[0],from:this.burstX});
      }
      if(this.age>=this.rite.tell){
        this.x=moveToward(this.x,this.escapeX,8*this.sx);
        if(this.age>=this.rite.tell+16){this.state="ready";this.age=0;}
      }
      return result;
    }
    const present=["ready","tell","active","recovery","staggered"].includes(this.state)&&!this.hidden;
    this.crowd=present&&hitsBox(this.box,player.b)?this.crowd+1:0;
    if(this.crowd>=CONFIG.crowdTicks){
      this.crowd=0;this.state="disengage";this.age=0;
      this.burstX=player.x;this.burstRise=(this.floor-player.feet+10)/this.sy;
      const dir=this.x<(this.left+this.right)/2?1:-1;
      this.escapeX=clamp(this.x+dir*96*this.sx,this.left+this.bodyWidth/2,this.right-this.bodyWidth/2);
      this.telegraphs=[tell(worldCircle(this,this.burstX,this.burstRise,25),"ivory","Break contact")];
      this.decoys=[];this.pogoAnchors=[];this.shroud=0;this.attackIndex++;
      this.cue("clang");return result;
    }
    if (this.state === "intro") {
      this.age++;
      if (this.age >= 60) this.beginAttack(player);
      return result;
    }
    if (this.state === "transition") {
      this.age++;
      if(this.id==="final")this.airHeight=Math.sin(Math.PI*this.age/48)*125;
      if (this.age >= 48) {
        this.state = "ready";
        this.age = 0;
      }
      return result;
    }
    if (this.state === "ready") {
      if (this.phase === 1 && this.hp <= this.maxHp * 0.5) this.beginPhaseTransition();
      else this.beginAttack(player);
      return result;
    }
    if (this.state === "tell") {
      this.age++;
      this.telegraphs = this.currentAttack.telegraph?.(this, player, this.attackData, this.age) ?? [];
      if (this.age >= this.attackTell) {
        this.state = "active";
        this.age = 0;
        this.hazards = [];
        this.pogoAnchors = [];
      }else return result;
    }
    // Keep the final contact frame visible (and pogoable) until the next tick.
    if (this.state==="active" && this.age>=this.attackActive) {
      this.state="recovery";
      this.age=0;
      this.pogoAnchors=[];
      this.telegraphs=[];
      this.decoys=[];
      this.shroud=0;
    }
    if (this.state === "active") {
      this.age++;
      const output = this.currentAttack.run?.(this, player, this.attackData, this.age) ?? {};
      this.hazards = output.hazards ?? [];
      this.telegraphs = output.telegraphs ?? [];
      this.decoys = output.decoys ?? [];
      this.pogoAnchors = this.hazards
        .filter(hit => hit.pogoable && hit.shape.kind === "box")
        .map(hit => ({
          x: hit.shape.x + hit.shape.w / 2,
          y: hit.shape.y + hit.shape.h / 2,
          radius: hit.shape.w / 2,
          id: hit.id,
        }));
      result.forces.push(...(output.forces ?? []));
      const playerBox = rect(player.b.x, player.b.y, player.b.w, player.b.h);
      for (const hit of this.hazards) {
        if (hit.id === player.pogoHitId) continue;
        if (hitsBox(hit.shape, playerBox) && !this.hitIds.has(hit.id)) {
          this.hitIds.add(hit.id);
          result.hits.push({ ...hit, from: hit.from ?? this.x });
        }
      }
      return result;
    }
    if (this.state === "recovery" || this.state==="staggered") {
      this.age++;
      this.airHeight=this.id==="final"&&this.phase===2?24*this.sy:0;
      if (this.age > this.attackRecovery) {
        this.attackIndex++;
        if (this.phase === 1 && this.hp <= this.maxHp * 0.5) this.beginPhaseTransition();
        else this.state = "ready";
      }
    }
    return result;
  }
}
