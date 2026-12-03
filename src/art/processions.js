import { shell, trace, jewel, feather } from "./metalwork.js";
import { random } from "./abbey.js";

const stone=["#262735","#505262","#9a9aa3"],gold=["#4c3330","#947040","#e8c376"];
const ivory=["#514855","#a59886","#eee1c0"],iron=["#251f2a","#53464b","#998071"];
const ruby=["#400f2b","#aa2446","#ff8993"],glass=["#253347","#657d90","#c1e2ea"];
const TAU=Math.PI*2;
function oval(c,x,y,w,h,color){
  c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,TAU);c.fill();
}
function block(c,x,y,w,h,material=stone){
  shell(c,`M${x} ${y+2}l3 -2h${w-6}l3 2 -2 ${h-3}h-${w-4}Z`,material,x,y,w,h);
  trace(c,`M${x+2} ${y+2}h${w-4}`,material[2],.8);
}
function arcade(c,x,y,w,h,material=stone){
  shell(c,`M${x} ${y+h}v-${h*.48}q0 -${h*.3} ${w*.5} -${h*.52}q${w*.5} ${h*.22} ${w*.5} ${h*.52}v${h*.48}h-5v-${h*.48}q0 -${h*.25} -${w*.5-5} -${h*.42}q-${w*.5-5} ${h*.17} -${w*.5-5} ${h*.42}v${h*.48}Z`,material,x,y,w,h);
}
function dais(c){
  block(c,5,80,118,7);block(c,11,74,106,7);block(c,19,56,90,18);
  for(let i=0;i<6;i++)arcade(c,23+14*i,57,13,16);
  block(c,15,52,98,6);
}
function candles(c,x,y,n,seed){
  const rng=random(seed);
  for(let i=0;i<n;i++){
    const cx=x+i*3.2,h=3+rng()*10;
    block(c,cx,y-h,3.2,h,ivory);jewel(c,cx+1.4,y-h-2,1.2,2.8,"#ffcf64","#e28438");
  }
}
function coins(c,x,y,w,h){
  const rng=random(Math.round(x+y));
  for(let j=0;j<Math.ceil(w*h/4);j++){
    const u=rng()*2-1,cy=y-rng()*(1-Math.abs(u))*h;
    oval(c,x+u*w/2,cy,1.9,.85,["#644322","#b38943","#e7bc60","#f4d89a"][j%4]);
  }
}
function furnace(c){
  for(const x of [31,87]){
    block(c,x,26,9,53,iron);block(c,x-4,72,17,7);
    for(const y of [31,54,69])block(c,x-2,y,13,4,gold);
  }
  shell(c,"M65 13L101 7L113 19L110 32L78 37L69 33Z",iron,62,9,50,28);
  oval(c,74,25,10,13,"#542b32");oval(c,74,29,8,7,"#ff953d");
  trace(c,"M71 31 Q65 35 66 49 L65 55","#fb8c2d",5);
  trace(c,"M71 32 Q66 37 66 48","#ffe18c",1.7);
  for(const [x,y,r] of [[47,58,24],[88,72,18]]){
    shell(c,`M${x-r} ${y}q4 22 ${r} 22q${r-5} 0 ${r} -22Z`,iron,x-r,y,r*2,22);
    oval(c,x,y,r,5,gold[1]);oval(c,x,y,r-3,3.4,"#ffc65e");
  }
}
function windowBay(c){
  for(const [x,y,w,h] of [[6,39,29,49],[33,21,28,66],[62,5,36,82],[97,30,25,57]]){
    const outline=`M${x+4} 85V${y+17}Q${x+5} ${y+8} ${x+w/2} ${y+2}Q${x+w-4} ${y+12} ${x+w-4} ${y+17}V85Z`;
    c.save();c.clip(new Path2D(outline));c.fillStyle="#988573";c.fillRect(x,y,w,h);
    for(let row=0;row<11;row++)for(let col=0;col<4;col++){
      const px=x+col*8+(row%2)*4,py=y+row*8;
      shell(c,`M${px} ${py}l4 -7 4 7 -4 7Z`,[glass,gold,ruby,ivory][(row+col*3)%4],px,py-7,8,14,.6);
    }
    c.restore();arcade(c,x,y,w,h,ivory);trace(c,`M${x+1} 84V${y+18}l${w/2-1} -16`,gold[2],1.8);
  }
}
function feast(c){
  for(const [x,y,h] of [[24,31,40],[53,9,60],[88,23,46]]){
    shell(c,`M${x} 70V${y+10}l9 -10 10 10v${h}Z`,iron,x,y,19,h);
    shell(c,`M${x+3} 64V${y+13}l6 -8 7 8v${h-12}Z`,ruby,x+3,y+5,13,h);
  }
  for(const x of [13,49,77,109])block(c,x,59,7,24,iron);
  block(c,6,53,116,9,iron);
  const rng=random(793);
  for(let i=0;i<66;i++){
    const x=13+rng()*100,y=52-rng()*9*Math.sin(x*.07)**2;
    jewel(c,x,y,2+rng()*3,2+rng()*3,["#a24945","#939449","#bd8561"][i%3],"#432932");
  }
  trace(c,"M32 48q10 -12 17 -10l4 -4m-4 4 6 1 M80 47l13 -8 4 -5",ivory[2],2);
}
function sundial(c){
  for(const [y,w,h] of [[76,51,7],[71,42,7],[46,26,27],[41,39,8]])block(c,64-w/2,y,w,h,stone);
  oval(c,64,42,34,11,gold[0]);oval(c,64,39,35,11,glass[1]);oval(c,64,38,31,8,stone[2]);
  for(let i=0;i<24;i++){
    const a=i*TAU/24;trace(c,`M${64+29*Math.cos(a)} ${38+7*Math.sin(a)}l${-4*Math.cos(a)} ${-2*Math.sin(a)}`,stone[0],1);
  }
  shell(c,"M49 40L83 12L72 38Z",glass,48,14,36,26);
}
function avarice(c){
  for(const [x,y,w] of [[11,31,30],[44,8,40],[86,28,31]])arcade(c,x,y,w,78-y);
  dais(c);shell(c,"M47 22 Q64 16 82 21 Q81 39 68 40 L68 46 L78 51 H51 L61 46 L61 40 Q50 38 47 22Z",gold,47,19,35,31);
  oval(c,64,22,16,3,gold[2]);oval(c,64,21,14,2,gold[0]);
  coins(c,52,53,44,8);coins(c,78,55,29,4);
  for(let i=0;i<11;i++)oval(c,49+Math.sin(i*.8)*2,25+2*i,1.5,.8,gold[2]);
}
function fountain(c){
  oval(c,64,76,47,10,stone[0]);oval(c,64,72,48,10,stone[2]);oval(c,64,71,43,7,glass[1]);
  block(c,58,45,12,26);oval(c,64,44,26,6,glass[2]);oval(c,64,43,23,4,glass[1]);
  shell(c,"M47 42Q57 34 56 24Q57 13 65 10Q73 11 74 21L70 28Q74 35 81 41Q65 46 47 42Z",stone,48,10,34,34);
  trace(c,"M64 15Q60 22 66 27L63 39 M70 22L67 25",glass[2],1.4);
  for(const x of [41,49,79,87])trace(c,`M${x} 45q2 8 0 24`,glass[2],1);
}
function pyre(c){
  dais(c);candles(c,18,54,29,18);candles(c,35,44,18,19);candles(c,12,80,12,22);candles(c,83,80,11,21);
  shell(c,"M64 5L72 15L69 27L62 32L56 23L57 13Z",ruby,56,5,18,28);
  trace(c,"M64 7L62 17L64 29 M58 14L62 17L70 14","#ffc0b6",1.2);
}
export const shrines=[furnace,windowBay,feast,sundial,avarice,fountain,pyre];
export function registerShrines(add){
  // Broken fascia and a continuous light-catching lip mark the collision plane.
  const materials=[iron,ivory,ivory,stone,["#201f2b","#37323e","#69616a"],glass,ivory];
  for(let wing=0;wing<7;wing++)add("paving-"+wing,96,32,(_,c)=>{
    const rng=random(927+wing),m=materials[wing];
    for(let row=2;row>=0;row--)for(let j=-1;j<5;j++){
      const x=24*j+(row%2)*11,y=row*6;
      if(row===2&&rng()>.48)continue;
      block(c,x,y,24,7+Math.floor(rng()*3),m);
      trace(c,`M${x+9} ${y+2}l3 1 -2 3 4 1`,m[1],.7);
    }
    if(wing===0||wing===3){
      for(let x=2;x<96;x+=7){
        if(wing===0)trace(c,`M${x} 2l-2 4`,"#251f25",2);
        jewel(c,x,9,1.3,1.3,"#cba477",iron[0]);
      }
      trace(c,"M0 8H96",wing===3?gold[1]:iron[2],1.5);
    }
    if(wing===1||wing===6){
      if(wing===6){c.fillStyle="#682239";c.fillRect(2,0,90,3);}
      trace(c,"M0 4H96",gold[2],1);
      for(let x=3;x<96;x+=12)trace(c,`M${x} 8l4 4 4 -4`,gold[1],1);
    }
    if(wing===2)for(let x=0;x<96;x+=17){
      shell(c,`M${x} 2q6 -1 12 1l4 -1 -1 4 -4 -1q-4 -2 -10 1l-2 -2Z`,ivory,x,1,17,6);
      trace(c,`M${x+2} 8q5 2 6 11q-3 -6 -8 -8`,"#aaa08e",1.6);
    }
    if(wing===4)for(let x=0;x<96;x+=27){
      trace(c,`M${x+1} 13l6 -6 6 1 9 -5m-14 4 1 -3`,gold[1],1.2);
      coins(c,x+10,3,14,2);
    }
    if(wing===5)for(let x=1;x<96;x+=24)trace(c,`M${x} 3l10 2 4 4 6 1`,"#a6bbc3",.9);
  },{emissive:73});
  shrines.forEach((paint,i)=>add("procession-"+i,192,132,(_,c)=>{c.scale(1.5,1.5);paint(c);},{emissive:108}));
  for(let f=0;f<4;f++)add("soul-shrine-"+f,128,88,(_,c)=>{
    dais(c);
    for(let i=0;i<23;i++){
      const x=19+4*i,h=9+Math.sin(i*1.7+f)*7+14*Math.sin(i*Math.PI/22);
      for(const [k,color] of [[1,"#e99134"],[.69,"#ffd16c"],[.40,"#fff2b0"]]){
        const path=new Path2D(`M${x-4} 52Q${x-6} ${50-h*k*.5} ${x+3} ${52-h*k}Q${x} ${46-h*k*.24} ${x+5} 51Z`);
        c.fillStyle=color;c.fill(path);
      }
    }
  },{emissive:148});
  add("cathedral-arcade",144,196,(_,c)=>{
    for(const [x,y,w,h] of [[2,1,140,194],[8,10,128,185],[14,20,116,175],[15,56,58,139],[71,56,58,139]])arcade(c,x,y,w,h,stone);
    for(const x of [6,69,135]){
      block(c,x-4,181,13,13);block(c,x-2,89,9,92);
      for(let y=99;y<178;y+=12)trace(c,`M${x-2} ${y}l9 -1`,"#323441",1);
      block(c,x-4,87,13,5);
    }
    for(const [x,y,r] of [[71,45,12],[56,48,6],[86,48,6]]){
      c.strokeStyle=stone[1];c.lineWidth=3;c.beginPath();c.arc(x,y,r,0,TAU);c.stroke();
    }
  },{emissive:68});
  for(const n of [8,9,16])add("stair-flight-"+n,n*10,(n-1)*(n===8?12:6)+14,(_,c)=>{
    const rng=random(482);
    const rise=n===8?12:6;
    shell(c,`M0 2l${n*10} ${n*rise}v8L0 12Z`,stone,0,2,n*10,n*rise);

    for(let i=0;i<n;i++){
      const x=i*10,y=i*(n===8?12:6);
      c.fillStyle=stone[1];c.fillRect(x,y+1,10,rise+4);
      c.fillStyle=stone[2];c.fillRect(x,y,10,1.5);
      trace(c,`M${x} ${y+3}h9`,stone[0],.9);
      trace(c,`M${x+3} ${y+5}l2 2 -1 3`,rng()>.5?stone[0]:stone[1],.7);
    }
  });
  add("weeping-seraph",48,76,(_,c)=>{
    const pale=["#313747","#657182","#adb9c4"];
    for(let i=0;i<6;i++)feather(c,12+i*2,20+i*.8,.3-i*.1,34-i*2,7,pale);
    shell(c,"M16 61Q21 44 20 34Q17 29 19 24Q14 15 22 9Q25 3 32 7Q40 12 36 19L32 23Q37 35 32 42Q34 54 40 61L36 65L27 62L22 66Z",pale,15,5,25,60);
    trace(c,"M25 10Q20 16 27 20L33 18 M22 30L29 20L32 21L27 34L20 35 M22 59Q29 44 28 38 M32 59L31 45",pale[2],1.2);
    trace(c,"M29 16l3 1m-1 1v3","#bed2db",1);
    block(c,7,65,37,6);block(c,5,71,41,5);
  });
  add("gargoyle",50,39,(_,c)=>{
    shell(c,"M5 34Q12 31 16 24L12 17L5 3Q16 4 23 19L28 20L31 12L30 6L37 11L43 9L42 15L48 17L47 21L41 22L39 19L37 24L33 28L36 33L41 34L38 36L28 35L26 29L24 36L13 36Z",stone,4,3,43,33);
    trace(c,"M9 6Q19 12 21 22L15 16 M16 9L23 19 M14 32Q10 34 4 28Q1 20 6 18 M41 16h2",stone[2],1.3);
    block(c,8,35,33,4);
  });
  for(let f=0;f<6;f++)add("rift-"+f,64,96,(_,c)=>{
    const mask=new Path2D("M4 94V43Q5 20 32 2Q58 20 60 43V94Z");
    c.clip(mask);c.fillStyle="#38475e";c.fillRect(0,0,64,96);
    c.translate(33,53);c.scale(1,1.6);
    for(let i=0;i<8;i++)for(let j=0;j<34;j++){
      const a=i*TAU/8+j*.057+f*TAU/12,r=2+j*1.17;
      trace(c,`M${r*Math.cos(a)} ${r*Math.sin(a)} l${(r+1.17)*Math.cos(a+.057)-r*Math.cos(a)} ${(r+1.17)*Math.sin(a+.057)-r*Math.sin(a)}`,[glass[1],glass[2],"#e7f5ff",glass[0]][i%4],.5+j*.12);
    }
  },{emissive:180});
}
