import { WEAPONS, ECHO_FRAME } from "../game/armory.js";

const TAU = Math.PI*2;

// Offset both sides of a curved centerline. Width falls to zero at each tip.
function ribbon(c,point,width,color){
  const left=[],right=[];
  for(let i=0;i<=32;i++){
    const u=i/32,[x,y]=point(u),[nx,ny]=point(u+.001);
    const length=Math.hypot(nx-x,ny-y)||1;
    const half=width*Math.sin(Math.PI*u)**.8;
    const dx=(ny-y)/length*half,dy=(x-nx)/length*half;
    left.push([x+dx,y+dy]);right.push([x-dx,y-dy]);
  }
  c.fillStyle=color;c.beginPath();
  [...left,...right.reverse()].forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
  c.closePath();c.fill();
}
function ellipse(c,x,y,rx,ry,color,weight=1,angle=0){
  c.strokeStyle=color;c.lineWidth=weight;c.beginPath();
  c.ellipse(x,y,rx,ry,angle,0,TAU);c.stroke();
}
function crescent(c,frame,color,core,weight){
  const arc=(offset,radius)=>u=>{
    const angle=-1.7+frame*.22+u*2.74+offset;
    return [10+radius*Math.cos(angle),22+18*Math.sin(angle)];
  };
  ribbon(c,arc(-.22,34),weight*1.8,color+"44");
  ribbon(c,arc(-.09,35),weight,color);
  ribbon(c,arc(0,36),weight*.45,core);
}
const painters=[
  (c,f)=>crescent(c,f,"#bcdbea","#ffffff",3),
  (c,f)=>{
    const lash=u=>[2+u*(34+f*3),23+Math.sin(u*7-f*.8)*8*Math.sin(Math.PI*u)];
    ribbon(c,lash,2,"#99597180");
    for(let i=0;i<12;i++){
      const [x,y]=lash(i/11),[ex,ey]=lash(i/11+.012);
      ellipse(c,x,y,2.3,1.1,i%2?"#c49aa4":"#eae0cd",1.2,Math.atan2(ey-y,ex-x));
    }
  },
  (c,f)=>{
    for(const sign of [-1,1]){
      const line=u=>[4+u*42,21+sign*((u-.5)*32+Math.sin(u*Math.PI)*5+f-2)];
      ribbon(c,line,3,"#96d6df99");ribbon(c,line,.9,"#f5ffff");
    }
  },
  (c,f)=>crescent(c,f,"#93364f","#ffd0c7",5.4),
  (c,f)=>{
    for(let i=0;i<3;i++)ellipse(c,14+8*i+2*f,22,2.5+i+f*.4,6+3*i+f,"#cdeafa"+["5c","9c","ed"][i],1.4);
  },
  (c,f)=>{
    ellipse(c,29,21,13,12,"#ad743a",3);
    for(let i=0;i<4;i++){
      const arc=u=>{const a=i*Math.PI/2+f*.37+u*1.4;return [29+(12+3*u)*Math.cos(a),21+(12+3*u)*Math.sin(a)]};
      ribbon(c,arc,2.2,"#ffdd89");
    }
    ellipse(c,29,21,8.4,8.4,"#fff3c3",1);
  },
  (c,f)=>{
    const length=38+3*Math.min(3,f);
    for(const sign of [-1,1]){
      const shaft=u=>[1+u*length,21+sign*(1-u)*4];
      ribbon(c,shaft,2.2,"#a798df77");ribbon(c,shaft,.86,"#f5f3ff");
    }
  },
  (c,f)=>{
    crescent(c,f,"#e06a46","#ffe3ac",3.6);
    for(let i=0;i<6;i++){
      const a=-1.5+i*.44+f*.19;
      ribbon(c,u=>[11+34*Math.cos(a)-u*(6+i%3),21+18*Math.sin(a)-u*(4+i%4)],1.3,"#ffab63");
    }
  },
];

export function addCombatArt(add){
  painters.forEach((paint,id)=>{
    for(let f=0;f<5;f++)add("fx"+id+"-"+f,52,44,(_,c)=>paint(c,f),{soft:true,flat:true,emissive:250});
  });
  add("soul-wisp",12,16,(_,c)=>{
    ribbon(c,u=>[6+3*Math.sin(u*Math.PI*1.5),15-14*u],2.8,"#81bdd9a6");
    ribbon(c,u=>[6+2*Math.sin(u*Math.PI),14-10*u],1.1,"#f4fffc");
  },{soft:true,emissive:250});
  add("ward-field",48,32,(_,c)=>{
    const glow=c.createLinearGradient(0,0,0,32);
    glow.addColorStop(0,"#ffffffaa");glow.addColorStop(.5,"#ffffff30");glow.addColorStop(1,"#ffffffbb");
    for(let i=0;i<6;i++)ribbon(c,u=>[3+8*i+Math.sin(u*5+i)*2,1+30*u],2.7,glow);
  },{soft:true,emissive:240});
  add("ward-ring",48,48,(_,c)=>{
    ellipse(c,24,24,22.8,22.8,"#fff8ee",1.7);
    ellipse(c,24,24,20,20,"#ffffff77",1);
  },{soft:true,emissive:240});
}

function strike(draw,id,frame,x,y,angle,length,height,alpha=1){
  const cx=x+Math.cos(angle)*length/2,cy=y+Math.sin(angle)*length/2;
  const left=angle===Math.PI;
  draw("fx"+id+"-"+frame,cx-length/2,cy-height/2,{
    w:length,h:height,angle:left?0:angle,flip:left,tint:[1,1,1,alpha],
  });
}
export function drawStrike(draw,a,x,feet){
  if(!a)return;
  const weapon=WEAPONS[a.id];
  if(!weapon)return;
  const pogo=a.kind==="pogo",miracle=a.kind==="miracle",art=a.kind==="art";
  const lanceArt=a.kind==="technique"&&a.id===6;
  if(!pogo&&!art&&!miracle&&!lanceArt&&a.kind!=="slash")return;
  const start=pogo?2:art?15:miracle?9:lanceArt?weapon.technique[0]:weapon.frames[0];
  const active=pogo?5:art||miracle?4:weapon.frames[1];
  const beat=a.age-start;
  if(beat<=0||(!pogo&&beat>active+3))return;
  const frame=Math.min(4,Math.floor((beat-1)*5/active));
  const fade=pogo?1:Math.min(1,(active+4-beat)/4);
  const angle=pogo?Math.PI/2:a.up?-Math.PI/2:a.face<0?Math.PI:0;
  strike(draw,miracle?4:art?7:a.id,frame,x,feet-(pogo?5:10),angle,miracle?42:weapon.range*1.14,pogo?15:weapon.range*1.35,fade);
}

export function drawTechnique(draw,e){
  const f=Math.floor(e.age/2)%5;
  if(e.kind==="echo"){
    const beat=e.age-ECHO_FRAME;
    if(beat<0)return;
    strike(draw,6,Math.min(4,beat),e.x,e.y,e.angle??(e.face<0?Math.PI:0),32,16,Math.max(0,.66-.09*beat));
    return;
  }
  if(e.kind==="lash"){
    strike(draw,1,f,e.origin,e.y,e.face<0?Math.PI:0,Math.abs(e.x-e.origin)+2,15);
    return;
  }
  if(["chime","fireRing","wither"].includes(e.kind)){
    const r=e.kind==="chime"?12:20;
    draw("ward-ring",e.x-r,e.y-r,{w:r*2,h:r*2,tint:e.kind==="chime"?[.63,.91,1,.8]:[1,.42,.22,e.kind==="wither"?.23:.86]});
    return;
  }
  const w=e.kind==="splinter"||e.kind==="feather"?9:e.kind==="chakram"?18:24;
  draw("fx"+(e.kind==="splinter"?6:e.id)+"-"+f,e.x-w/2,e.y-w/2,{
    w,h:w,angle:e.kind==="chakram"?e.age*.34:Math.atan2(e.vy??0,e.vx??e.face),
  });
}
