import {addArenaArt} from "./chambers.js";
import { effigy, armature } from "./effigies.js";
import { feather, shell, trace, jewel } from "./metalwork.js";
import { patina } from "./sculpture.js";
import { shape, stroke } from "./abbey.js";
import { jointsOf } from "../game/bosses/choreography.js";
import { addBossEffects, drawBossEffects } from "./bossEffects.js";

// Each silhouette has its own metal, textile and reflected-light ramps.
const ramps={
  wrath:["#272329","#534555","#827070","#ec9a56"],
  pride:["#513d49","#a38064","#edd9a9","#fff1af"],
  gluttony:["#24272c","#59524e","#a49d80","#d6e6a9"],
  sloth:["#30232c","#635044","#b28655","#ffdea0"],
  greed:["#30212c","#78603e","#c09b5f","#f9df96"],
  envy:["#211d38","#52405e","#987fa9","#c9b0f2"],
  lust:["#352134","#72374d","#ac6073","#ffbd83"],
  final:["#36394d","#778598","#d1d3d7","#c7f7ff"],
};
function plate(c,pts,r) {
  const ys=pts.map(p=>p[1]),xs=pts.map(p=>p[0]);
  const g=c.createLinearGradient(Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys));
  [[0,r[2]],[.24,r[1]],[.63,r[0]],[.84,r[1]],[1,r[0]]].forEach(([n,v])=>g.addColorStop(n,v));
  shape(c,pts,g);stroke(c,[...pts,pts[0]],"#151320",1.65);
  stroke(c,pts.slice(0,Math.min(3,pts.length)),r[2],1.05);
}
function flight(c,id,r){
  if(id==="pride"){
    const root=[1,65],tip=[81,3],hinge=[45,18];
    plate(c,[root,[17,31],hinge,tip,[63,30],[66,28],[45,51],[26,60],[14,69]],r);
    const ends=[[22,33],[45,20],[74,9],[59,31],[43,48],[24,59]];
    const colors=["#d3bc83","#af8d86","#e4bd7a","#8ba5a2","#979bb8","#ddd2ac"];
    ends.forEach((a,i)=>{const b=ends[(i+1)%ends.length];shape(c,[a,b,[27,43]],colors[i]);stroke(c,[a,[27,43],root],"#352c40",1.7);});
    for(let i=0;i<5;i++)feather(c,11+i*6,46-i*4,.27,17,6,r);
  }else{
    plate(c,[[2,64],[12,35],[32,15],[60,7],[82,0],[65,19],[38,31],[21,55]],r);
    for(let i=8;i>=0;i--)feather(c,18+i*6.7,36-i*3.8,.39+i*.025,26+i%3*4,8,r);
    for(let i=0;i<7;i++)feather(c,18+i*7,30-i*3.6,.55,16,8,r);
  }
}
function instrument(c,id,r){
  if(id==="wrath"){
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4,pt=(d,t)=>[16+Math.cos(a+t)*d,16+Math.sin(a+t)*d];
      plate(c,[pt(8,-.34),pt(16,0),pt(8,.34)],r);
    }
    shell(c,"M5 15 Q5 6 15 5 Q25 3 28 13 L25 24 L17 29 L8 24Z",r,4,5,24,24);
    trace(c,"M6 13 Q16 17 27 12 M7 20 Q15 25 25 20",r[2],2);
    for(let i=0;i<4;i++)jewel(c,9+i*4.4,15+Math.sin(i)*2,1.4,2.2,r[3],"#6c3939");
  }else if(id==="sloth"){
    shell(c,"M12 3 Q16 -1 20 4 L19 13 L24 17 Q31 22 24 28 Q17 33 9 28 Q2 24 7 18 L13 13Z",r,5,2,24,28);
    trace(c,"M13 5 Q16 7 19 5 M8 20 Q16 24 25 19 M8 24 Q15 28 25 23",r[2],1.5);
    trace(c,"M19 14 L16 19 L18 22 L14 27",r[0],1.5);jewel(c,15.5,4.6,1.4,1.4,r[3],r[0]);
  }else{
    const steel=["#424252","#aba5a4","#f6e8c8"];
    shell(c,"M14 11 Q20 11 24 8 L56 10 L63 12 L56 14 L23 17 L16 15Z",steel,13,9,48,9);
    trace(c,"M18 13 Q28 11 58 12",steel[0],1.1);
    shell(c,"M2 11 Q4 10 6 12 L13 12 Q12 9 8 5 Q13 4 17 10 Q20 13 16 17 Q14 21 10 23 L12 17 L6 16 L2 18Z",r,1,5,17,17);
    jewel(c,15,13,2,2.5,"#ffdfa7","#97626e");
  }
}
function jaw(c,lower,r){
  const ivory=["#5c535a","#b2a497","#e2d8b9"];
  if(lower){
    shell(c,"M1 5 Q9 8 15 13 Q30 15 44 6 L41 14 Q32 17 23 20 Q11 25 4 18Z",ivory,1,7,41,13);
    trace(c,"M6 15 Q14 21 25 17 T41 11",ivory[0],1.6);
  }else{
    shell(c,"M1 18 Q1 9 8 4 Q15 -1 24 5 L39 8 Q43 8 45 13 L37 16 L25 13 Q14 10 10 17 L6 22Z",ivory,1,2,43,16);
    shell(c,"M6 13 Q8 5 17 5 Q23 5 24 8 L18 12 L12 11Z",r,6,4,18,9);
    jewel(c,16,8,2.7,1.8,r[3],"#6d7857");
    trace(c,"M22 5 L19 8 M29 7 L27 11 L30 13 M36 10 L41 12",ivory[0],1.1);
  }
  for(let i=0;i<7;i++){
    const x=13+i*4.2,y=lower?13.5-i*.6:12.3+i*.22,l=lower?-5-i%3:5+i%3*1.7;
    shell(c,`M${x} ${y} q1.8 ${l*.25} .6 ${l} q3 -1 3.1 ${-l}Z`,ivory,x,y-3,3,6,.6);
  }
}
export function addBossSprites(add){
  for(const [id,r] of Object.entries(ramps)){
    const bake=(part,w,h,fn)=>add("boss-"+id+"-"+part,w*2,h*2,(_,c)=>{
      c.save();c.scale(2,2);fn(c);c.restore();
      patina(c,id.charCodeAt(0)+w,w*h/5);
    },{emissive:65});
    bake("body",64,96,c=>effigy(c,id,r));
    bake("limb",32,14,c=>armature(c,id,r));
    if(id==="gluttony")bake("talon",34,21,c=>{
      shell(c,"M2 2Q8 0 12 5L15 10L26 12L32 18L21 15L15 14L22 20L13 16L9 14L13 20L7 16L3 13Z",r,1,2,31,17);
      trace(c,"M6 5L11 11L21 13 M7 11L11 15",r[2],1.3);
    });
    if(["wrath","sloth","final"].includes(id))bake("greave",24,38,c=>{
      shell(c,"M3 7Q6 -1 14 2L21 7L19 16L15 28L21 32L23 35L4 36L2 31L6 26L3 17Z",r,2,2,21,34);
      shell(c,"M3 8L9 3L16 4L20 9L16 15L10 18L4 14Z",r,2,3,19,15);
      trace(c,"M6 9L11 6L16 8 M7 17L12 21L16 17 M7 25L13 27 M5 31L14 30L17 32",r[2],1.2);
      for(const x of [6,16])jewel(c,x,10,1,1,r[2],r[0]);
    });
    if(["greed","lust","final","pride","envy"].includes(id))bake("silk",24,32,c=>{
      shell(c,"M3 3 Q9 0 14 2 L19 1 Q16 12 22 22 L21 30 L16 23 L15 31 L11 27 L8 32 L7 25 L1 29 Q7 15 3 3Z",r,2,1,19,28);
      trace(c,"M7 4 Q10 14 5 24 M14 4 Q11 14 16 24",r[2],1.2);
      if(id==="greed"||id==="pride")trace(c,"M8 8 l3 3 -2 3 M9 17 l3 3 -2 3",ramps.greed[2],.9);
    });
    if(id==="final"||id==="pride")bake("wing",84,73,c=>flight(c,id,r));
    if(["wrath","sloth","final"].includes(id))bake("weapon",id==="final"?64:32,id==="final"?26:32,c=>instrument(c,id,r));
    if(id==="gluttony")for(const lower of [false,true])bake(lower?"mandible":"skull",46,24,c=>jaw(c,lower,r));
  }
  addArenaArt(add);
  addBossEffects(add);
}

function figure(world,b,x,air,face,tint){
  const {p,foot,h,w,shoulder,elbow,hand,tip,bladeAngle,bladeLength: length}=jointsOf(b,x,air,face);
  const id=b.id, tick=b.clock, root=x+face*p.lean*.55;
  const put=(part,cx,cy,width,height,angle=0,flip=false,rim=.33)=>
    world(part,cx-width/2,cy-height/2,{w:width,h:height,angle,flip,rim,tint});
  const name=part=>"boss-"+id+"-"+part;
  const link=(part,a,z,thick)=>{
    const dx=z.x-a.x,dy=z.y-a.y;
    put(part,(a.x+z.x)/2,(a.y+z.y)/2,Math.hypot(dx,dy)+1,thick,Math.atan2(dy,dx));
  };
  if(id==="pride"||id==="final"){
    const count=id==="pride"?3:1;
    for(let i=count-1;i>=0;i--)for(const side of [-1,1]){
      const beat=Math.sin(tick*.068+i*.6), span=(id==="final"?85:65-i*4)*(1+p.wind*.14);
      const tilt=.08*beat+(id==="pride"?i*.55-.27:0)+p.recoil*.36-p.wind*.23;
      const pivotY=foot-h*(.70-i*.10);
      // Rotate the wing about its innermost quill.
      const dx=span*.47,dy=-span*.36;
      put(name("wing"),root+side*(dx*Math.cos(tilt)-dy*Math.sin(tilt)),pivotY+dx*Math.sin(tilt)+dy*Math.cos(tilt),
        span,span*.86,side*tilt,side<0);
    }
  }
  if(["greed","lust","final","pride"].includes(id)){
    for(let i=0;i<3;i++){
      const flow=Math.sin(tick*.065+i*.9)*.11+face*p.recoil*.13;
      put(name("silk"),root-face*(w*.26+i*2.4+p.strike*i*2),foot-h*(.47-i*.11),w*(.39-i*.052),h*.31,flow,face<0);
    }
  }
  if(id==="envy"){
    let last={x:root-face*6,y:foot-h*.74};
    for(const [i,j] of b.train.entries()){
      const next={x:root-face*9+j.x,y:last.y+7};
      put(name("silk"),(last.x+next.x)/2,(last.y+next.y)/2,17-i*1.8,
        Math.hypot(next.x-last.x,next.y-last.y)+4,Math.atan2(last.x-next.x,next.y-last.y));
      last=next;
    }
  }
  const limb=name("limb");
  const sway=Math.sin(tick*.06)*.6;
  if(id==="gluttony"){
    for(const side of [-1,1]){
      const hip={x:root+side*w*.30,y:foot-h*.39};
      const knee={x:hip.x-side*w*(.12+.10*p.wind),y:foot-h*.26};
      const ankle={x:hip.x+side*w*(.11+.14*p.strike),y:foot-7+sway};
      link(limb,hip,knee,12);link(limb,knee,ankle,7);
      put(name("talon"),ankle.x+face*5,ankle.y+2,20,12,.12*side,face<0);
    }
  }
  const far={x:root-face*w*.34,y:foot-h*.66};
  const farElbow={x:far.x-face*w*(.18+.08*p.recoil),y:far.y+h*(.16-.09*p.wind)};
  const wrist={x:farElbow.x+face*w*.12,y:farElbow.y+h*(.18+.10*p.recoil)};
  if(id==="pride"||id==="lust"){
    // Spread both sides of the vestment before a volley. The cantor lifts the free palm higher.
    farElbow.x-=face*w*.34*p.wind;wrist.x-=face*w*(.62*p.wind+.27*p.strike);
    wrist.y-=h*(id==="lust"?.43:.31)*p.wind;
  }else if(id==="greed"){
    wrist.x+=face*w*.38*p.wind;wrist.y-=h*(.28*p.wind+.13*p.strike);
  }else if(id==="final"){
    const grip=Math.max(p.wind,p.strike);
    wrist.x+=(hand.x-face*4-wrist.x)*grip;wrist.y+=(hand.y+4-wrist.y)*grip;
  }else if(id==="envy"||id==="gluttony"){
    farElbow.x-=face*w*.16*p.wind;wrist.x+=face*w*(.35*p.strike-.32*p.wind);
    wrist.y+=h*(.10*p.wind-.12*p.strike);
  }
  link(limb,far,farElbow,h*.13);
  link(limb,farElbow,wrist,h*.09);
  put(name("body"),root,foot-h/2,w,h,face*(p.strike*.035-p.wind*.055),face<0);
  if(["wrath","sloth","final"].includes(id)){
    for(const side of [-1,1]){
      const kneeX=root+side*w*.23,footX=kneeX+side*(4+p.wind*4)-face*p.strike*3;
      put(name("greave"),(kneeX+footX)/2,foot-h*.12,Math.max(11,w*.23),h*.25,
        (kneeX-footX)/(h*.25),face<0,.48);
    }
  }
  link(limb,shoulder,elbow,id==="wrath"||id==="sloth"?15:9);
  link(limb,elbow,hand,id==="wrath"||id==="sloth"?12:6);
  if(id==="pride"){
    for(const [grip,tilt] of [[wrist,-.8],[hand,-1.22+p.strike*.92]]){
      const z={x:grip.x+face*35*Math.cos(tilt),y:grip.y+35*Math.sin(tilt)};
      link("boss-lance",grip,z,6);
    }
  }
  if(id==="envy"){
    const z={x:wrist.x-face*27,y:wrist.y+16-p.wind*21};
    link("boss-lance",wrist,z,4);
  }
  if(id==="wrath"||id==="sloth"){
    const dx=tip.x-hand.x,dy=tip.y-hand.y,links=Math.max(4,Math.ceil(Math.hypot(dx,dy)/4));
    for(let i=0;i<links;i++){
      const f=i/links;
      put("boss-link",hand.x+dx*f,hand.y+dy*f+Math.sin(f*Math.PI)*4,5,3,Math.atan2(dy,dx)+i%2*.45);
    }
    put(name("weapon"),tip.x,tip.y,id==="wrath"?32:24,id==="wrath"?32:28,Math.sin(tick*.08)*.12);
  }else if(id==="gluttony"){
    const open=p.wind*.40+(p.strike?.10:.06)+Math.sin(tick*.08)*.04;
    const jawX=root+face*w*.31;
    put(name("skull"),jawX,foot-h*.79,52,27,-face*open,face<0);
    put(name("mandible"),jawX-face*2,foot-h*.62,47,22,face*open,face<0);
  }else if(id==="final"||id==="envy"){
    put(id==="final"?name("weapon"):"weapon"+(b.mirroredWeapon??0),
      hand.x+face*Math.cos(bladeAngle)*length*.36,hand.y+Math.sin(bladeAngle)*length*.36,
      length,id==="final"?20:18,face*bladeAngle,face<0,.63);
  }else if(id==="greed"||id==="lust"){
    const count=id==="lust"?6:7;
    for(let i=0;i<count;i++){
      const a=tick*.032+2*Math.PI*i/count;
      const orbit=w*(.72+.20*p.strike-.17*p.recoil);
      const lift=id==="greed"?h*.23*p.wind:h*(.12*p.wind+.05*Math.sin(a*2));
      const cx=root+Math.cos(a)*orbit,cy=foot-h*.65-lift+Math.sin(a)*(10+7*p.wind)+i%2*3;
      put(id==="greed"?"boss-coin":"boss-cage",cx,cy,id==="greed"?5+Math.abs(Math.cos(a))*7:12,id==="greed"?13:18,Math.sin(a)*.23,false,.75);
    }
  }
  const pulse=.80+.15*Math.sin(tick*.08);
  if(id==="wrath"||id==="final"||id==="lust"){
    const y=foot-h*(id==="wrath"?.57:id==="final"?.60:.43);
    world("boss-spark",root-3,y-5,{w:6,h:10,tint:id==="final"?[.35,.89,1,pulse*tint[3]]:[1,.52,.21,pulse*tint[3]],rim:.74});
  }
  if(p.wind && !p.rush){
    for(let i=0;i<7;i++){
      const t=((tick+i*7)%38)/38,a=i*2.4;
      put("boss-spark",hand.x+Math.cos(a)*(1-t)*22,hand.y+Math.sin(a)*(1-t)*22,
        1+p.wind*2,2+p.wind*3,a);
    }
  }
}
function absorb(world,boss,vessel,reduced){
  const t=boss.deathProgress??0;
  const ash=Math.min(1,t/.68);
  if(ash<1)figure((id,x,y,o)=>world(id,x,y,{...o,dissolve:ash}),boss,boss.x,boss.airHeight,boss.face,[1.12,1.06,1,1]);
  const count=reduced?12:65;
  for(let i=0;i<count;i++){
    const seed=Math.sin((i+1)*174.43)*943.61, f=seed-Math.floor(seed);
    const age=Math.min(1,(t-f*.40)/.57);
    if(age<0||age>=1)continue;
    const side=Math.sin(i*2.39), rise=Math.sin(Math.PI*age);
    const x=boss.x+side*boss.bodyWidth*.45,y=boss.floor-boss.airHeight-boss.bodyHeight*(.12+f*.8);
    const drift=age*age*(3-2*age);
    const tx=x+(vessel.x-x)*drift+side*rise*(reduced?1:9);
    const ty=y+(vessel.feet-12-y)*drift-rise*(reduced?3:16+f*30);
    world(i%4===0?"boss-spark":"grain",tx,ty,{w:i%4===0?2.6:1.2,h:2+f,
      tint:[1,.7+f*.2,.5+f*.2,Math.sin(Math.PI*age)*.95],rim:.7});
  }
}
export function paintEncounter(draw,world,boss,vessel,reduced=false){
  if(boss.defeated&&vessel){absorb(world,boss,vessel,reduced);return;}
  if(boss.shroud)draw("grain",0,0,{w:480,h:216,tint:[.1,.07,.17,boss.shroud]});
  for(const d of boss.decoys)figure(world,boss,d.x,d.airHeight,d.face,d.tint);
  const departure=boss.currentAttack?.guarded&&boss.state==="tell"?Math.max(0,(boss.age/boss.attackTell-.55)/.45):0;
  const flight=boss.id==="pride"||boss.id==="final"?departure*departure*150:0;
  if(boss.id==="envy"&&!reduced&&boss.state==="active"&&!boss.hidden){
    for(let i=3;i>0;i--)figure(world,boss,boss.x-boss.face*i*9,boss.airHeight+i*.8,boss.face,[.50,.40,.75,.21/i]);
  }
  if(!boss.hidden)figure(world,boss,boss.x,boss.airHeight+flight,boss.face,
    boss.flash?[1.55,1.41,1.35,1]:boss.canTakeHit?[1.27,1.22,1.12,1]:[1.05,1.03,1.09,1-departure*.64]);
  else world("ward-ring",boss.x-12,boss.floor-7,{w:24,h:6,rim:.5,tint:[.8,.75,1,.68]});
  drawBossEffects(world,boss);
  const y=boss.box.y-8;
  world("grain",boss.x-boss.bodyWidth/2,y,{w:boss.bodyWidth,h:2,tint:[.12,.1,.13,.92]});
  world("grain",boss.x-boss.bodyWidth/2,y,{w:boss.bodyWidth*boss.hp/boss.maxHp,h:1,tint:[.95,.76,.52,1]});
  for(const orb of boss.soulOrbs??[])world("boss-spark",orb.x-3,orb.y-5,{w:6,h:10,rim:.7});
}

