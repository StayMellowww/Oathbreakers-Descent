import {shell,trace,jewel} from "./metalwork.js";
import { drawStrike } from "./combat.js";
import { WEAPONS } from "../game/armory.js";
import { shape, stroke } from "./abbey.js";

export function addBossEffects(add){
  const bake=(name,w,h,paint)=>add("boss-"+name,w,h,(_,c)=>paint(c),{emissive:180});
  bake("link",12,7,c=>{stroke(c,[[1,3],[4,1],[10,2],[11,4],[8,6],[2,5],[1,3]],"#ad917a",1.7);});
  bake("spark",12,17,c=>{shape(c,[[6,0],[8,6],[12,8],[8,9],[5,17],[4,10],[0,8],[4,6]],"#fff1cc");});
  bake("coin",25,25,c=>{
    for(const [r,col] of [[12,"#322538"],[10,"#e5af60"],[8,"#77533d"],[6,"#d39a54"]]){
      c.fillStyle=col;c.beginPath();c.arc(12,12,r,0,Math.PI*2);c.fill();
    }
    stroke(c,[[9,17],[10,7],[15,10],[11,13],[16,16]],"#ffdfa3",1.7);
  });
  bake("lance",64,10,c=>{
    trace(c,"M1 6L48 5","#d9ae72",2);shape(c,[[41,5],[48,1],[63,4],[48,8]],"#ffe5a1");trace(c,"M44 5L61 4","#ffffe1",1.3);
  });
  bake("cage",21,31,c=>{
    const r=["#252030","#65505a","#be9780"];
    shell(c,"M4 9L8 5L10 1L14 6L18 9L16 25L10 30L4 25Z",r,3,2,16,26);
    jewel(c,10,18,5.4,8,"#ff583d","#942140");
    trace(c,"M4 11L17 10 M5 23L16 24 M8 10L8 24 M13 10L13 24",r[0],1.5);
  });
  bake("bone",27,19,c=>{
    shape(c,[[2,7],[3,4],[8,4],[11,7],[20,9],[23,7],[26,9],[25,13],[26,16],[22,18],[18,14],[9,11],[6,12],[2,11]],"#c8b89b");
    stroke(c,[[4,6],[8,6],[11,9],[20,11]],"#fff0cf",1.5);
  });
  bake("feather",38,14,c=>{
    shape(c,[[0,13],[7,6],[17,2],[15,5],[26,1],[38,0],[29,7],[23,7],[24,5],[16,10],[10,10]],"#ccb5b0");
    stroke(c,[[1,12],[18,7],[36,1]],"#fff1ce",1.7);
  });
  bake("crack",64,12,c=>{
    const pts=[[0,8],[10,7],[17,3],[22,7],[30,5],[33,9],[42,5],[48,6],[55,3],[63,5]];
    stroke(c,pts,"#622e38",3);stroke(c,pts,"#ffd5a0",1.3);
    for(const [x,y] of pts.slice(2,8).filter((_,i)=>i%2===0))stroke(c,[[x,y],[x+2,y-3],[x+8,0]],"#cd8363");
  });
  for(let frame=0;frame<4;frame++){
    const phase=frame*Math.PI/2;
    bake("acid"+frame,48,32,c=>{
      const wave=Array.from({length:17},(_,i)=>[i*3,4+Math.sin(i*.8+phase)*1.8]);
      shape(c,[...wave,[48,32],[0,32]],"#668629");
      shape(c,[...wave.map(([x,y])=>[x,y+5]),[48,32],[0,32]],"#3f592c");
      stroke(c,wave,"#c6ee65",2);
      for(let i=0;i<6;i++)jewel(c,(i*13+frame*2)%46,7+i%3*5,1.6+i%2,1.2,"#b4d557","#5c752c");
    });
    bake("fire"+frame,32,55,c=>{
      for(let i=0;i<4;i++){
        const x=6+i*6,tip=3+Math.round((1+Math.sin(phase+i*2))*7)+Math.abs(i-1)*4;
        shape(c,[[x-6,53],[x-4,34],[x,22],[x-2,tip],[x+5,tip+8],[x+4,25],[x+9,37],[x+7,54]],i%2?"#cc7950":"#a14648");
        shape(c,[[x-3,54],[x,38],[x+3,28],[x+2,39],[x+5,47],[x+4,54]],"#ffe3a0");
      }
    });
    bake("wave"+frame,48,26,c=>{
      const k=Math.round(Math.sin(phase)*3);
      const ridge=[[0,25],[9,20],[14,19],[24,11],[32,4+k],[39,1],[38,8],[33,11],[42,13],[47,23]];
      shape(c,ridge,"#a596aa");stroke(c,ridge.slice(0,8),"#fff1c7",2);
      stroke(c,[[14,24],[26,19],[33,13]],"#ffffff",1);
    });
    bake("cut"+frame,66,27,c=>{
      c.fillStyle="#f4ddd3";c.beginPath();c.moveTo(0,25);
      c.quadraticCurveTo(35,20-frame*2,65,0);c.quadraticCurveTo(40,28,0,25);c.fill();
      stroke(c,[[24,21],[43,15],[62,3]],"#fff8df",1.5);
    });
  }
}
const colors={gold:[1,.81,.54],molten:[1,.51,.29],amber:[1,.82,.47],orange:[1,.60,.35],
  flame:[1,.76,.47],abyss:[.68,.55,1],toxic:[.69,.98,.61],sonic:[.58,.91,1],
  ivory:[1,.97,.87],violet:[.78,.69,1],miasma:[.62,.67,.86]};
export function drawBossEffects(world,b){
  const frame=Math.floor(b.clock/3)%4;
  function paint(s,id,warning,color){
    if(Array.isArray(s)){for(const part of s)paint(part,id,warning,color);return;}
    if(!s)return;
    const tint=[...(colors[color]??colors.ivory),warning?.56+.16*Math.sin(b.clock*.24):.98];
    const put=(name,cx,cy,w,h,angle=0,flip=false)=>world(name,cx-w/2,cy-h/2,{w,h,angle,flip,tint,rim:warning?.42:.85});
    const line=(x,y,ex,ey,width)=>put("boss-cut"+frame,(x+ex)/2,(y+ey)/2,Math.hypot(ex-x,ey-y)+1,width,Math.atan2(ey-y,ex-x));
    if(s.kind==="capsule"&&(id==="lantern-gaze"||id==="pendulum-arm"||id.startsWith("lance-grid"))){
      const dx=s.ex-s.x,dy=s.ey-s.y,length=Math.hypot(dx,dy),angle=Math.atan2(dy,dx);
      const beam=id==="lantern-gaze";
      world("grain",(s.x+s.ex-length)/2,(s.y+s.ey)/2-s.r,{w:length,h:s.r*2,angle,
        tint:beam?[1,.08,.13,.94]:id==="pendulum-arm"?[.66,.44,.24,1]:[1,.83,.46,1]});
      put("grain",(s.x+s.ex)/2,(s.y+s.ey)/2,length,1,angle);return;
    }
    if(s.kind==="capsule"){line(s.x,s.y,s.ex,s.ey,Math.max(2,s.r*2));return;}
    if(s.kind==="sector"){
      const n=Math.max(3,Math.ceil(Math.abs(s.end-s.start)*5));
      for(let i=0;i<n;i++){
        const a=s.start+(s.end-s.start)*i/n,z=a+(s.end-s.start)/n;
        line(s.x+Math.cos(a)*s.r,s.y+Math.sin(a)*s.r,s.x+Math.cos(z)*s.r,s.y+Math.sin(z)*s.r,3.5);
      }
      return;
    }
    if(s.kind==="circle"){
      if(id==="pendulum-bob"){put("boss-sloth-weapon",s.x,s.y,2.2*s.r,2.4*s.r);return;}
      if(id.startsWith("bile-mote")){put("ward-ring",s.x,s.y,s.r*2,s.r*2);put("boss-spark",s.x,s.y,s.r,s.r*1.4);return;}
      if(id.startsWith("flame-spiral")){put("boss-fire"+frame,s.x,s.y,2*s.r,2*s.r);return;}
      if(!warning&&/skull|balance/.test(id)){
        put(id.startsWith("skull")?"boss-bone":"boss-coin",s.x,s.y,s.r*2+1,s.r*2,b.clock*.13);return;
      }
      put("ward-ring",s.x,s.y,2*s.r,2*s.r);
      if(!warning)put("boss-cut"+frame,s.x,s.y,2*s.r,1.7*s.r,b.clock*.09);
      return;
    }
    const {x,y,w,h}=s,cx=x+w/2,cy=y+h/2;
    if(warning){
      if(id==="lethargy"){for(let i=0;i<4;i++)put("boss-cut"+frame,cx,y+(i+.5)*h/4,w,5);return;}
      if(w<=13&&h<=14){put("boss-spark",cx,cy,6,8);return;}
      if(y+h>=b.floor-2||h>2*w){
        put("boss-crack",cx,y+h-2,w,5);
        for(let i=0;i<4;i++){
          const f=((b.clock+i*9)%34)/34;
          put("boss-spark",x+w*(i+.5)/4,y+h-f*h,1.6,3.5);
        }
        if(h>40)for(const edge of [x+1,x+w-1])for(let dy=0;dy<h;dy+=15)put("boss-spark",edge,y+dy,1.4,4);
      }else put("boss-cut"+frame,cx,cy,w,Math.max(3,h),0,b.face<0);
      return;
    }
    if(id==="mirror-kick-0"||id==="mirror-kick-1"){
      put("boss-envy-body",cx,cy-h*.3,w,h*1.5,.38,b.face<0);
      put("boss-cut"+frame,cx,cy,w,h);return;
    }
    if(id.startsWith("bile-tide")){
      put("boss-acid"+frame,cx,cy,w,h);return;
    }
    if(id.startsWith("light-spear-ascent")&&b.phase===2){
      world("grain",x+w*.18,y,{w:w*.64,h,tint:[.50,.81,1,.92]});
      world("grain",cx-1,y,{w:2,h,tint:[1,.97,.86,1]});
      put("boss-spark",cx,y,w+3,7);return;
    }
    if(id.startsWith("phantom-chain")){for(let k=2;k<h;k+=4)put("boss-link",cx+Math.sin(k)*2,y+k,7,5,k);return;}
    if(id.startsWith("echo-arrow")){put("boss-lance",cx,cy,w+3,h+2,0,id.endsWith("1")||id.endsWith("3"));return;}
    if(id.startsWith("falling-debris")){put("gallery-stone1",cx,cy,w,h,b.clock*.11);return;}
    if(id==="shadow-shroud"){put("boss-envy-silk",cx,cy,w,h,Math.PI);return;}
    if(id==="beam-wall"){
      put("boss-feather",cx,cy,h,w,Math.PI/2);
      put("boss-spark",cx,y+h-3,w+3,6);return;
    }
    if(id.startsWith("light-spear")){put("boss-feather",cx,cy,h,w,Math.PI/2);return;}
    if(/quill|feather/.test(id)){put("boss-feather",cx,cy,Math.max(9,w),Math.max(5,h),0,(b.attackData?.direction??b.attackData?.dir??b.face)<0);return;}

    if(/balance|dividend/.test(id)){
      const n=Math.max(1,Math.ceil(h/13));
      for(let i=0;i<n;i++)put("boss-coin",cx,y+h*(i+.5)/n,Math.max(3,w*(.65+.3*Math.sin(b.clock*.2+i))),h/n,b.clock*.09);
      return;
    }
    if(/lethargy/.test(id)){
      for(let i=0;i<8;i++)put("boss-cut"+frame,cx+Math.sin(i+b.clock*.04)*4,y+(i+.5)*h/8,w,7);
      return;
    }
    if(/kindle|furnace|molten|bile|pilgrim|flame|impact/.test(id)){
      const n=Math.max(1,Math.ceil(w/16));
      for(let i=0;i<n;i++)put("boss-fire"+(frame+i)%4,x+(i+.5)*w/n,cy,w/n+1,h);
    }else if(h>w*1.7){
      put("boss-crack",cx,y+h-2,w,5);
      for(let i=0;i<3;i++)put("boss-feather",x+(i+.5)*w/3,cy,h,w*.5,Math.PI/2);
    }else if(/wave|surge|litany|stamp|silence|antiphon/.test(id)){
      put("boss-wave"+frame,cx,cy,w,h,0,cx<(b.attackData?.origin??b.x));
    }else put("boss-cut"+frame,cx,cy,w,Math.max(4,h),0,b.face<0);
  }
  for(const t of b.telegraphs)paint(t.shape,b.currentAttack?.id??"",true,t.color);
  for(const h of b.hazards){
    if(b.id==="envy" && /^(borrow-|shadow-clone)/.test(h.id)){
      const d=b.attackData, weapon=WEAPONS[d.weaponId];
      const age=weapon.frames[0]+(h.id==="shadow-clone"?weapon.frames[1]:b.age);
      drawStrike(world,{kind:"slash",id:d.weaponId,face:d.face,age},d.origin,b.floor);
    }else paint(h.shape,h.id,false,h.color);
  }
}

