import {gateBodies} from "../game/levels/arenas.js";
import {shell,trace,jewel} from "./metalwork.js";
import {random} from "./abbey.js";

const stone=["#242332","#565466","#9598aa"],bronze=["#382d32","#8b6548","#dbb477"];
const iron=["#24232c","#544c56","#9b9290"],bone=["#423b43","#a3957e","#e4d3b1"];
const glass=["#23233b","#415369","#b3cfdb"],ruby=["#391329","#a72b4a","#ffc6a8"];
const circle=(c,x,y,r,col,thick)=>{c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.lineWidth=thick;c.strokeStyle=col;c.stroke();};
function clock(c){
  c.translate(111,101);c.rotate(-.61);
  shell(c,"M-23 0L-25 -8L-18 -13V-78L-24 -82V-110L-16 -114L0 -132L17 -115L23 -110V-81L17 -77V-14L23 -8L24 0Z",bronze,-25,-131,51,131);
  shell(c,"M-12 -17V-70Q0 -84 12 -70V-17Z",iron,-12,-77,25,64);
  trace(c,"M0 -72L-5 -32",bronze[2],2);jewel(c,-5,-30,7,8,bronze[2],bronze[0]);
  for(const x of [-16,16])trace(c,`M${x} -14v-60`,bronze[2],2);
  jewel(c,0,-96,18,18,"#d1c4ad","#746854");circle(c,0,-96,19,"#302836",3);
  for(let i=0;i<12;i++){const a=i*Math.PI/6;trace(c,`M${16*Math.cos(a)} ${-96+16*Math.sin(a)}l${-3*Math.cos(a)} ${-3*Math.sin(a)}`,iron[0],1.8);}
  trace(c,"M-8 -101L0 -96L5 -109",iron[0],2);
}
function anvil(c){
  for(const x of [29,83]){
    shell(c,`M${x} 108l-4 -47 7 -10 6 9 -2 48Z`,iron,x-5,49,15,60);
    trace(c,`M${x} 62v35`,bronze[2],1.5);
  }
  shell(c,"M3 30L30 38L35 28H116L111 41L94 44Q79 47 76 67L77 77L100 86L106 98H31L37 87L55 77Q57 56 46 48L32 47Q12 44 3 30Z",iron,3,28,113,70);
  trace(c,"M4 31l29 9 5 -8h75 M37 90h59","#b9a49a",1.7);
  trace(c,"M42 35l18 3 7 -2 13 4 -10 4 5 12 -3 9","#ffab50",2.3);
}
function maw(c){
  for(const side of [-1,1]){
    c.save();c.translate(64,8);c.scale(side,1);
    shell(c,"M0 7Q40 -8 57 18L63 56L51 88L35 96L49 63Q58 40 38 32Q15 23 0 28Z",bone,0,2,64,96);
    shell(c,"M7 12Q20 1 35 7L40 13L26 18L13 19Z",iron,7,5,34,16);
    jewel(c,24,12,5,2.7,"#a5c576","#394028");
    trace(c,"M6 5l10 1 4 -4 M42 16l-4 7 6 4 -1 7 M13 21l7 4 9 -4",bone[0],1.6);
    for(let i=0;i<7;i++){const x=5+i*7,y=23+i*i*.69;
      shell(c,`M${x} ${y}q4 2 7 4l-9 ${17-i}q4 -10 2 -21Z`,bone,x-3,y,12,23);
    }c.restore();
  }jewel(c,64,65,11,15,"#c2ff53","#35552b");
  for(let i=0;i<3;i++)trace(c,`M60 66q-22 ${-14+i*9} -29 ${i*11-8}M70 65q15 -9 27 ${i*9-9}`,"#748e48",1.7);
}
function coins(c){
  const rng=random(206);
  for(let i=0;i<1200;i++){
    const x=rng()*128,h=69*(1-Math.abs(x-68)/78),y=105-rng()**1.6*h;
    const col=["#534032","#8c6433","#c89946","#eed08a"][i%4];
    c.fillStyle=col;c.fillRect(x,y,2+rng()*4,1.5);
  }
  shell(c,"M28 83L34 52L48 46L62 50L63 75L57 86Z",bronze,28,46,36,40);
  trace(c,"M33 58l24 -2 3 23 -26 4Z M43 52l2 26",bronze[2],1.5);
}
function mirror(c){
  const path="M28 103L24 38Q26 18 63 2Q98 16 103 40L99 103Z";
  shell(c,path,bronze,24,2,80,103);
  shell(c,"M34 97V38Q40 22 63 13Q87 22 94 38V97Z",glass,34,13,60,85);
  trace(c,"M45 84l27 -41 -7 -8 12 -14 M70 45l10 2 13 -7 M54 71l-4 -10 -12 1",glass[2],1);
  trace(c,"M33 96V38Q41 19 63 10Q90 20 97 37V96",bronze[2],1.5);
  for(let i=0;i<5;i++)trace(c,`M${34+i*3} 89l25 -43`,"#7995a3",.8);
}
function heart(c){
  for(let i=0;i<3;i++){
    c.save();c.translate(64,63);c.rotate(i*1.04-.8);c.strokeStyle=bronze[1];c.lineWidth=3;
    c.beginPath();c.ellipse(0,0,40,16,0,0,Math.PI*2);c.stroke();c.restore();
  }
  shell(c,"M48 42Q54 31 65 37Q80 27 84 43L77 59L62 76L47 57Z",ruby,46,32,38,46);
  trace(c,"M51 43l12 7 16 -10 M63 50l-1 21","#ffb1a0",1.7);
  trace(c,"M47 0l15 32 M85 0L68 31",bronze[1],2);
}
function lancet(c,ruin){
  for(const [x,y,w] of [[2,33,38],[37,3,55],[90,26,35]]){
    const d=`M${x} 110V${y+26}Q${x+3} ${y+13} ${x+w/2} ${y}Q${x+w-2} ${y+12} ${x+w} ${y+26}V110`;
    if(!ruin){
      const palette=["#cfb481","#919dba","#a66770","#7f9895"];
      c.save();c.clip(new Path2D(d));
      for(let j=0;j<12;j++)for(let i=0;i<6;i++){const xx=x+i*10+(j%2)*5,yy=y+j*10;
        c.fillStyle=palette[(i+j)%4];c.fill(new Path2D(`M${xx} ${yy}l5 -9 5 9 -5 9Z`));}
      c.restore();
    }
    trace(c,d,ruin?stone[0]:bronze[0],6);trace(c,d,ruin?stone[2]:bronze[2],2);
    trace(c,`M${x+w/2} 108V${y+17}m-9 22q10 -21 18 0`,ruin?stone[1]:bronze[1],2);
  }
}

export function addArenaArt(add){
  [anvil,c=>lancet(c,false),maw,clock,coins,mirror,heart,c=>lancet(c,true)].forEach((paint,i)=>
    add("chamber-"+i,192,168,(_,c)=>{
      c.save();c.scale(1.5,1.5);paint(c);c.restore();
      const rng=random(271+i);
      c.globalCompositeOperation="source-atop";
      for(let n=0;n<1750;n++){
        c.fillStyle=n%3?"rgba(18,15,24,.13)":"rgba(221,209,191,.17)";
        c.fillRect(rng()*192,rng()*168,1+rng()*2,1);
      }
    },{emissive:66}));
  add("ruby-pavement",96,22,(_,c)=>{
    for(let i=-1;i<6;i++){
      shell(c,`M${i*21} 2h20l-10 10Z`,ruby,i*21,1,22,12);
      shell(c,`M${i*21+11} 12l10 -10 9 10 -10 7Z`,ruby,i*21+11,2,20,17);
    }
    trace(c,"M0 1h96 M0 14h96",bronze[1],1.4);
  },{emissive:98});
  add("portcullis",32,160,(_,c)=>{
    for(const x of [2,10,18,26])shell(c,`M${x} 0h5v149l-2 10 -3 -9Z`,iron,x,0,6,159,.8);
    for(let y=6;y<148;y+=17){
      shell(c,`M0 ${y}h32v4H0Z`,iron,0,y,32,4,.7);
      for(const x of [4,12,20,28])jewel(c,x,y+2,1,1,bronze[2],iron[0]);
    }
  });
}
export function paintChamber(world,loc,b,t){
  const {left,right,floor}=loc.arena,mid=(left+right)/2;
  const i=loc.final?7:loc.wing;
  const hollow=b?.hollowFloor;
  const shade=[[.23,.12,.09],[.92,.77,.54],[.11,.18,.09],[.23,.20,.22],[.32,.24,.15],[.17,.22,.31],[.32,.10,.15],hollow?[.08,.12,.25]:[.57,.50,.43]][i];
  world("vaults",left-10,0,{w:right-left+20,h:floor+28,tint:[...shade,1]});
  if(hollow)world("rift-"+Math.floor(t/12)%6,left+22,6,{w:right-left-44,h:floor+45,tint:[.39,.51,.88,.61]});
  for(let j=0;j<3;j++){
    const x=left+j*(right-left)/3;
    world("cathedral-arcade",x,-4,{w:(right-left)/3+3,h:floor+6,tint:[...shade,1]});
  }
  if(i===7){
    if(hollow){
      for(let j=0;j<36;j++){
        const x=left+((j*83+21)%374),y=7+(j*37)%160;
        world("boss-spark",x,y,{w:1+j%3,h:2+j%3,tint:[.69,.87,1,.69]});
      }
    }else{
      for(let j=0;j<5;j++){
        world("votive-"+Math.floor(t/8+j)%4,left+30+j*75,floor-19,{w:12,h:19,rim:.55});
        world("grain",left+40+j*66,-34,{w:7+j,h:214,angle:.44,tint:[1,.83,.56,.13]});
      }
    }
  }
  if(i===1||i===4||i===5||i===7){
    for(let j=0;j<4;j++){
      const x=left+5+j*(right-left-4)/4;
      world("chamber-"+(i===7&&!hollow?1:i),x,floor-(i===4?79:156),{w:100,h:i===4?79:156,flip:j%2===1,tint:[.54,.53,.61,.88]});
    }
  }else{
    const w=[138,0,255,170,0,0,115][i],h=i===2?178:i===6?112:139;
    world("chamber-"+i,mid-w/2,i===6?floor-85-h*.53:floor-h,{w,h,tint:[.68,.67,.71,1]});
  }
  if(i===0||i===4||i===5||i===6){
    for(const [j,x] of [48,144,240,336].entries()){
      const fired=b?.attackData?.fired?.[j];
      if(i===5&&b?.state==="active"&&fired!=null&&b.age-fired<15){
        world("ward-ring",left+x-14,floor-57,{w:28,h:54,rim:.85,tint:[.67,.79,1,.92]});
        world("boss-spark",left+x-4,floor-19,{w:8,h:12,rim:.8});
      }
      if(i===4)world("ward-ring",left+x-11,floor-5,{w:22,h:5,tint:[1,.76,.32,1]});
      else world("paving-"+i,left+x-17,floor-4,{w:34,h:6,rim:.55});
    }
  }
}
export function paintDoors(world,arena,b,reduced){
  for(const g of b?.portcullises??gateBodies(arena,1)){
    const bottom=g.y+g.h;
    world("portcullis",g.x-4,bottom-238,{w:g.w+8,h:238,rim:.65,tint:[1.35,1.38,1.46,1]});
    world("gallery-stone0",g.x-9,62,{w:26,h:10,rim:.35});
    const age=(b?.clock??0)-3;
    if(!reduced&&age>=0&&age<22)for(let i=0;i<12;i++){
      const dx=(i-5.5)*.38*age;
      world("grain",g.x+4+dx,b.floor-1-Math.sin(age/22*Math.PI)*(4+i%5*2),{w:2.5,h:2,tint:[.79,.71,.61,1-age/22]});
    }
  }
}
