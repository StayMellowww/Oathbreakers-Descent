import { WEAPONS } from "../game/armory.js";

// Fixed-step Verlet strand. Each joint stores its previous world-space position.
export class Cloak {
  constructor(){this.joints=[];}
  step(x,y,face,tick,worn){
    const count=2+Math.ceil(worn*.65);
    if(this.joints.length!==count||Math.abs((this.joints[0]?.x??x)-x)>25){
      this.joints=Array.from({length:count},(_,i)=>({x:x-face*i,y:y+i,px:x-face*i,py:y+i}));
    }
    const root=this.joints[0];root.x=x;root.y=y;
    for(const p of this.joints.slice(1)){
      const vx=(p.x-p.px)*.86,vy=(p.y-p.py)*.84;
      p.px=p.x;p.py=p.y;p.x+=vx-face*.20+Math.sin(tick*.065)*.13;p.y+=vy+.19;
    }
    for(let pass=0;pass<4;pass++)for(let i=1;i<count;i++){
      const a=this.joints[i-1],b=this.joints[i],dx=b.x-a.x,dy=b.y-a.y;
      const k=(Math.hypot(dx,dy)-2.05)/Math.max(.001,Math.hypot(dx,dy));
      if(i>1){a.x+=dx*k*.45;a.y+=dy*k*.45;}
      b.x-=dx*k*(i===1?1:.55);b.y-=dy*k*(i===1?1:.55);
    }
  }
}
export function vesselState(p){
  const kind=p.action?.kind;
  if(kind==="stagger")return "hurt";
  if(kind==="guard")return "parry";
  if(kind==="focus")return "heal";
  if(kind==="dash")return "dash";
  if(["slash","art","technique","miracle","pogo"].includes(kind))return "attack";
  if(!p.b.grounded){
    const vy=p.b.vy??0;
    return Math.abs(vy)<1.1?"apex":vy<0?"jump":"fall";
  }
  return Math.abs(p.travel??0)>.08?"run":"idle";
}

export function drawGhosts(draw,ghosts,tick,camera=0){
  for(const g of ghosts??[]){
    const opacity=.45*(1-(tick-g.born)/8);
    if(opacity<=0)continue;
    const style={flip:g.face<0,tint:[.54,.66,.98,opacity],angle:.38*g.face};
    draw("mantle-fold",g.x-camera-5-g.face*7,g.feet-16,{...style,w:12,h:7});
    draw("inquisitor",g.x-camera-8,g.feet-g.height*.78,{...style,w:17,h:g.height*.78});
  }
}

export function drawVessel(draw,p,cloak,camera,tick){
  const a=p.action,face=a?.face??p.b.facing,flip=face<0;
  const state=vesselState(p),feet=p.feet,x=p.x-camera,worn=p.wornCount;
  const stride=state==="run"?Math.sin(p.stride??tick*.26):0;
  const phase=a?.age??0,id=a?.id??p.weapon;
  const weapon=WEAPONS[id];
  const [start,active,recovery]=a?.kind==="technique"?weapon.technique:weapon.frames;
  const release=Math.max(0,Math.min(1,(phase-start+1)/active));
  const extend=phase<=start?-.28*Math.sin(Math.PI*phase/start):
    Math.max(0,1-(phase-start-active)/recovery);
  const reach=state==="attack"?extend:0;
  const height=24+Math.round(worn*4/7);
  const landing=(p.tick??0)-(p.landedAt??-100);
  const settle=p.b.grounded&&landing>=0&&landing<4?(4-landing)*.025:0;
  const scale=({jump:1.10,apex:.92,fall:1.04,heal:.68,parry:.85,dash:.76,hurt:.88}[state]??1)-settle;
  const lean={run:.17,jump:.12,fall:-.09,heal:.22,dash:.46,hurt:-.30,parry:-.12,attack:a?.up?-.19:.21*reach}[state]??0;
  const lift=state==="idle"?Math.sin(tick*.07)*.55:Math.abs(stride)*1.2;
  const head=feet-height*scale-lift;
  const hurt=state==="hurt"&&phase<5?[2,1.6,1.8,1]:[1,1,1,1];
  // Rotate each fitting around the same hip so the eyes, hood and halo travel together.
  function part(sprite,dx,y,w,h,more={}){
    const shifted=dx+(feet-y-h/2)*Math.sin(lean);
    draw(sprite,x+(flip?-shifted-w:shifted),y,{w,h,flip,rim:.36,tint:hurt,...more,angle:face*(lean+(more.angle??0))});
  }
  if(p.has("wings")&&(!p.b.grounded||state==="dash"))part("wings",-17,head+7,34,13,{tint:[.8,.91,1,.75]});
  for(let i=cloak.joints.length-1;i>=0;i--){
    const j=cloak.joints[i],root=cloak.joints[0],u=i/Math.max(1,cloak.joints.length-1);
    const spread={dash:7,fall:5,run:3,apex:-2}[state]??0;
    const width=Math.max(2,8-i*.65)+(state==="fall"?u*3:0);
    const foldY=state==="heal"?4:state==="apex"?-3*u:0;
    draw("mantle-fold",j.x-camera-width/2-face*spread*u,j.y-1+foldY-u*Math.abs(spread)*.65,
      {w:width,h:5,flip,rim:.16,angle:Math.atan2(root.x-j.x,j.y-root.y)});
  }
  for(const sign of [-1,1]){
    const step=stride*sign;
    const tuck=state==="apex"?3:state==="jump"&&sign===1?2:0;
    part("vessel-boot",sign*2-2+step*2.8,feet-5-Math.max(0,step)*1.6-tuck,4.5,5.5,{angle:-step*.5});
  }
  part("inquisitor",-8,head,16,height*scale-1,{rim:.33});
  if(worn>=3)part("halo",-7,head-3,14,4);
  if(worn>=3)part("cuirass",-3,head+height*scale*.6,6,5);
  if(p.has("crown"))part("crown",-1,head+3,5,3);
  if(p.has("censer"))part("censer",-11,feet-11,5,9,{angle:Math.sin(tick*.07)*.16+stride*.22});
  if(p.has("chalice"))part("chalice",0,head+height*scale*.48,4,4);
  if(p.has("veil"))part("veil",-5,head+height*scale*.4,3,7);
  if(p.has("lantern"))part("lantern",7,feet-7+Math.sin(tick*.07),4,6);
  const pogo=a?.kind==="pogo",up=a?.up;
  let angle=.55-stride*.16;
  if(state==="attack")angle=pogo?Math.PI/2:up?-Math.PI/2:id===6?0:-1.05+2*release;
  if(state==="heal")angle=1.4;
  const handX=up?2:pogo?0:3+reach*(id===6?6:3);
  const handY=feet-(state==="heal"?6:up?19:pogo?5:11);
  part("vessel-arm",handX-5,handY-1,7,3.5,{angle:angle*.7});
  const length=id===6?18:14,cy=handY+Math.sin(angle)*length*.38;
  const cx=handX+Math.cos(angle)*length*.38;
  part("weapon"+id,cx-length/2,cy-4,length,8,{angle:angle-lean});
  if(state==="heal"){
    for(let i=0;i<4;i++){
      const progress=((phase+i*12)%48)/48;
      const wx=x+Math.sin(progress*4+i*1.6)*(13-progress*10);
      draw("soul-wisp",wx-1.5,feet-3-progress*14,{w:3,h:5,tint:[.73,.91,1,Math.sin(Math.PI*progress)*.85]});
    }
  }
  if(state==="parry"&&a.caught&&phase<=14)part("ward-ring",3,head+4,12,14,{tint:[.84,.93,1,.65]});
  if(p.has("aegis"))part("aegis",state==="parry"?5:-6,head+(state==="parry"?6:height*scale*.51),state==="parry"?8:5,state==="parry"?12:7);
}
