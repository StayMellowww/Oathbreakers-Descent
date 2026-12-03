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
      const vx=(p.x-p.px)*.73,vy=(p.y-p.py)*.72;
      p.px=p.x;p.py=p.y;p.x+=vx-face*.075+Math.sin(tick*.033)*.025;p.y+=vy+.29;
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
    drawVessel((sprite,x,y,style)=>draw(sprite,x,y,{...style,tint:[.40,.57,.89,opacity],rim:0}),
      {...g,wornCount:g.worn.length,has:id=>g.worn.includes(id)},{joints:[]},camera,g.born);

  }
}

export function drawVessel(draw,p,cloak,camera,tick){
  const a=p.action,face=a?.face??p.b.facing,flip=face<0;
  const state=vesselState(p),feet=p.feet,x=p.x-camera,worn=p.wornCount;
  const stride=state==="run"?Math.sin(p.stride??tick*.26):0;
  const phase=a?.age??0,id=a?.id??p.weapon;
  const weapon=WEAPONS[id];
  const [start,active,recovery]=a?.kind==="technique"?weapon.technique:weapon.frames;
  const extend=phase<=start?-.28*Math.sin(Math.PI*phase/start):
    Math.max(0,1-(phase-start-active)/recovery);
  const reach=state==="attack"?extend:0;
  const height=worn?39:35;
  const landing=(p.tick??0)-(p.landedAt??-100);
  const settle=p.b.grounded&&landing>=0&&landing<4?(4-landing)*.025:0;
  const scale=({jump:1.10,apex:.92,fall:1.04,heal:.68,parry:.85,dash:.76,hurt:.88}[state]??1)-settle;
  const lean={run:.17,jump:.12,fall:-.09,heal:.22,dash:.46,hurt:-.30,parry:-.12,attack:a?.up?-.19:.21*reach}[state]??0;
  const lift=state==="idle"?Math.sin(tick*.024)*.17:Math.abs(stride)*1.2;
  const head=feet-height*scale-lift;
  const hurt=state==="hurt"&&phase<5?[2,1.6,1.8,1]:[1,1,1,1];
  // Rotate each fitting around the same hip so the worn fittings and hood travel together.
  function part(sprite,dx,y,w,h,more={}){
    const shifted=dx+(feet-y-h/2)*Math.sin(lean);
    draw(sprite,x+(flip?-shifted-w:shifted),y,{w,h,flip,rim:.36,tint:hurt,...more,angle:face*(lean+(more.angle??0))});
  }
  const shoulder=head+height*scale*.46,hip=feet-10*scale;
  if(p.has("veil"))part("worn-shroud",-10.5,shoulder-1,12,height*scale*.51,{angle:-.1-stride*.12});
  if(p.has("wings")&&state==="apex")part("worn-pinions",-11,shoulder-3,19,8,{angle:-.14});
  for(let i=(p.has("veil")?cloak.joints.length:0)-1;i>=0;i--){
    const j=cloak.joints[i],root=cloak.joints[0],u=i/Math.max(1,cloak.joints.length-1);
    const spread={dash:7,fall:5,run:3,apex:-2}[state]??0;
    const width=Math.max(2,8-i*.65)+(state==="fall"?u*3:0);
    const foldY=state==="heal"?4:state==="apex"?-3*u:0;
    draw("mantle-fold",x+(j.x-root.x)*.78-width/2-face*(3+spread*u),shoulder+2+(j.y-root.y)*.8+foldY-u*Math.abs(spread)*.65,
      {w:width,h:5,flip,rim:.16,angle:Math.atan2(root.x-j.x,j.y-root.y)});
  }
  for(const sign of [-1,1]){
    const step=(a?.kind==="pogo"?.82:stride)*sign;
    const tuck=a?.kind==="pogo"&&sign>0?6:state==="apex"?3:state==="jump"&&sign===1?2:0;
    part(worn?"vessel-boot":"linen-leg",sign*2.4-2+step*3.7,feet-13-Math.max(0,step)*1.6-tuck,5.5,13.5,{angle:-step*.5});
  }
  part(worn?"inquisitor":"linen-husk",-10,head,20,height*scale-1,{rim:.33});
  if(worn>=3||p.has("lantern"))part("cuirass",-4,shoulder,9,8*scale);
  if(p.has("wings"))part("worn-mantle",-8,shoulder-2,14,6);
  if(p.has("crown"))part("crown",-3.5,head+height*scale*.16,8,4.5);
  if(p.has("censer"))part("worn-thurible",-2.6,shoulder+.5,6.2,8);
  if(p.has("chalice")){
    part("vessel-arm",.2,hip-1,3.7,1.4);
    part("chalice",1.5,hip-1,3.6,4.7);
  }
  if(p.has("lantern"))part("worn-heart",.4,shoulder+.7,3.8,4.4);
  const pogo=a?.kind==="pogo",up=a?.up;
  const swing=a?.kind==="slash";
  const forward=up?-Math.PI/2:0;
  const progress=Math.max(0,Math.min(1,(phase-start-1)/Math.max(1,active-1)));
  const rest=state==="heal"?1.35:.74-stride*.22;
  const first=weapon.angles[0]*Math.PI/180, last=weapon.angles[1]*Math.PI/180;
  const blend=swing?Math.min(1,phase/start,Math.max(0,(start+active+recovery-phase)/recovery)):0;
  const aim=rest+(forward+first+(last-first)*progress-rest)*blend;
  const casting=state==="attack"&&!swing&&!pogo;
  const angle=pogo?Math.PI/2:casting?forward-.65+1.2*reach:aim;
  const shoulderX=x+face*(2+(feet-shoulder)*Math.sin(lean));
  const length=pogo?13:Math.max(10,weapon.range-5);
  // Grip and tip are measured in normalized atlas coordinates.
  const tips=[[.98,.17],[.93,.34],[.89,.05],[.97,.27],[.90,.25],[.90,.5],[.97,.5],[.96,.45]];
  const [gx,gy]=id===0?[.13,.64]:[.13,.54], [tx,ty]=tips[id];
  const h=length*.46,w=length;
  const radius=Math.hypot((tx-gx)*w,(ty-gy)*h);
  const extension=(u)=>id===6&&swing?3+u*7:5;
  const wrist=(theta,u)=>[shoulderX+face*(Math.cos(theta)*extension(u)+(pogo?-2:0)),
    (pogo?feet-radius-extension(u):shoulder+4)+Math.sin(theta)*extension(u)];
  const [hx,hy]=wrist(angle,progress);
  const line=(sprite,x1,y1,x2,y2,h,tint=hurt)=>{
    const w=Math.hypot(x2-x1,y2-y1);
    draw(sprite,(x1+x2-w)/2,(y1+y2-h)/2,{w,h,angle:Math.atan2(y2-y1,x2-x1),tint,rim:.35});
  };
  const elbowX=shoulderX-face*1.8,elbowY=shoulder+4;
  line("vessel-arm",shoulderX,shoulder,elbowX,elbowY,3);
  line("vessel-arm",elbowX,elbowY,hx,hy,2.6);
  const rotation=angle-Math.atan2((ty-gy)*h,(tx-gx)*w);
  const cos=Math.cos(rotation),sin=Math.sin(rotation);
  const dx=(.5-gx)*w,dy=(.5-gy)*h;
  draw("weapon"+id,hx+face*(dx*cos-dy*sin)-w/2,hy+dx*sin+dy*cos-h/2,
    {w,h,angle:face*rotation,flip,tint:hurt,rim:.5});
  if(swing&&phase>start&&phase<=start+active){
    const tip=(u)=>{
      const theta=forward+first+(last-first)*u,[wx,wy]=wrist(theta,u);
      return [wx+face*radius*Math.cos(theta),wy+radius*Math.sin(theta)];
    };
    let previous=tip(Math.max(0,progress-.52));
    for(let i=1;i<=12;i++){
      const next=tip(Math.max(0,progress-.52*(1-i/12)));
      line("grain",...previous,...next,.35+1.25*i/12,[.52,.95,1,i/13]);
      previous=next;
    }
  }
  if(state==="heal"){
    for(let i=0;i<4;i++){
      const progress=((phase+i*12)%48)/48;
      const wx=x+Math.sin(progress*4+i*1.6)*(13-progress*10);
      draw("soul-wisp",wx-1.5,feet-3-progress*14,{w:3,h:5,tint:[.73,.91,1,Math.sin(Math.PI*progress)*.85]});
    }
  }
  if(state==="parry"&&a.caught&&phase<=14)part("ward-ring",3,head+4,12,14,{tint:[.84,.93,1,.65]});
  if(p.has("aegis")){
    const guard=state==="parry",elbow=guard?3:-6;
    part("vessel-arm",elbow-1,shoulder+2,5,3,{angle:guard?-.75:.62});
    part("aegis",elbow-2,shoulder+(guard?-3:2),guard?9:6.5,guard?13:9,{angle:guard?.16:-.14});
  }
}
