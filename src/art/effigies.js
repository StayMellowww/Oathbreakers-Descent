import {shell,trace,jewel,feather} from "./metalwork.js";

const ivory=["#57515b","#ab9e93","#e5d5b4"];
const brass=["#4c343a","#9c794e","#daba7a"];
const ash=["#302936","#625665","#aa9593"];
const blood=["#392536","#804252","#b67370"];

// Cloth folds fan out from a single clasp. Each scallop has weight and a dark reverse.
function vestment(c,x,y,w,h,r,n=5){
  c.save();c.translate(x,y);c.scale(w/40,h/58);
  shell(c,"M15 1 Q20 -1 26 2 C26 15 29 36 40 53 L32 50 L29 57 L22 51 L19 58 L15 53 L8 57 L9 50 L0 55 C9 41 10 24 15 1Z",r,1,3,38,50);
  for(let i=0;i<n;i++){
    const t=i/(n-1),top=15+10*t,end=3+33*t,hem=51+3*Math.sin(i);
    trace(c,`M${top} 4 Q${top+1} 31 ${end} ${hem}`,r[1],2);
    trace(c,`M${top+.8} 14 Q${top+1.5} 37 ${end+1} ${hem-2}`,r[2],.64);
  }
  c.restore();
}
function chain(c,x,y,w,drop,n,r){
  for(let i=0;i<=n;i++){
    const t=i/n,cy=y+Math.sin(t*Math.PI)*drop;
    c.strokeStyle=r[i%2+1];c.lineWidth=.85;c.beginPath();c.ellipse(x+t*w,cy,1.8,1.1,i/n-.5,0,7);c.stroke();
  }
}
function pauldron(c,x,y,w,h,r){
  c.save();c.translate(x,y);c.scale(w/22,h/17);
  shell(c,"M1 12 Q0 5 9 2 C16 -1 21 5 22 10 Q16 15 4 16Z",r,0,0,23,13);
  trace(c,"M3 12 Q13 13 21 8 M5 7 Q10 2 15 3",r[2],1);
  for(const x of [5,10,15])jewel(c,x,13-x*.12,.85,.85,r[2],r[0]);c.restore();
}
function mask(c,x,y,r,crack=true){
  c.save();c.translate(x,y);
  shell(c,"M-8 -5 C-7 -13 3 -12 8 -6 Q11 -2 6 4 L1 13 Q-6 9 -7 2Z",r,-8,-6,17,17);
  trace(c,"M-6 -2 Q-4 0 -1 0 M2 0 L7 -3","#211c2a",2.6);
  trace(c,"M-5 -2 L-2 -1 M3 -1 L6 -2","#ffedba",1);
  if(crack)trace(c,"M1 -10 L-1 -5 L2 -3 L0 2 L2 6","#53424a",1);
  c.restore();
}
function ribs(c,x,y,w,n,r){
  for(let i=0;i<n;i++){
    const a=x+i*w/n,b=y+2*Math.sin(i*.9);
    shell(c,`M${a} ${b} q6 -2 7 4 q0 10 -6 17 q2 -10 2 -15 q-2 -4 -3 -6Z`,r,a,b,7,17,.8);
  }
}
export function effigy(c,id,r){
  switch(id){
    case "wrath":
      vestment(c,10,38,47,53,blood);
      for(const x of [12,39]){
        shell(c,`M${x} 59 q8 -5 14 3 l-2 14 3 11 5 5 q-11 5 -19 0 l2 -12Z`,r,x,60,18,29);
        pauldron(c,x-1,61,17,13,r);
      }
      shell(c,"M8 29 Q14 21 26 19 L45 22 Q60 26 55 41 Q50 53 40 62 L22 60 Q13 51 8 29Z",r,7,22,49,38);
      for(let i=0;i<4;i++)trace(c,`M13 ${34+i*5} Q31 ${45+i*4} 51 ${31+i*5}`,r[i%2+1],1.55);
      pauldron(c,0,16,25,19,r);pauldron(c,42,15,22,18,r);
      shell(c,"M20 24 Q16 14 23 7 L34 1 Q44 4 45 16 L42 25 L32 32Z",r,18,7,28,24);
      trace(c,"M21 18 Q31 13 44 14","#1b1720",4);
      trace(c,"M26 17 Q35 14 42 15",r[3],1.6);
      for(let i=0;i<4;i++)trace(c,`M${26+i*4} 19 l1 6`,r[1],1.6);
      for(const x of [8,14,48,54])trace(c,`M${x} 20l1 5 2 2`,r[2],1);
      for(let i=0;i<10;i++)jewel(c,13+4*i,52+Math.sin(i*.4)*2,1,1.5,r[2],r[0]);
      chain(c,13,43,32,14,12,brass);
      shell(c,"M22 38L26 32L37 31L43 37L42 48L34 53L24 49Z",brass,22,31,22,21);
      jewel(c,32,41,7,9,"#ffb737","#843623");
      for(const x of [27,32,37])trace(c,`M${x} 34l-1 14`,r[0],1.2);
      break;
    case "pride":
      vestment(c,10,27,44,67,r,6);
      for(let i=0;i<8;i++)feather(c,17+i*4,30-Math.sin(i*.45)*6,.57-i*.16,24+i%3*3,6,ivory);
      shell(c,"M20 14 Q13 11 13 3 L23 9 L28 2 L34 8 L46 1 Q44 14 38 19Z",brass,13,1,33,15);
      mask(c,32,20,ivory);
      chain(c,16,36,29,15,12,brass);jewel(c,31,49,2.5,4,"#98e6db","#36596b");
      break;
    case "gluttony":
      shell(c,"M1 84 Q5 70 4 57 C3 42 13 23 30 22 Q48 16 57 30 Q65 43 55 62 Q46 78 27 72 Q12 65 6 91Z",r,4,25,53,52);
      for(let i=0;i<4;i++){
        const x=9+i*13;
        shell(c,`M${x} 55 q7 -3 10 5 l-4 16 -6 5 -3 11 -3 -2 2 -17Z`,ivory,x-3,55,15,35);
      }
      shell(c,"M5 53 Q10 34 29 32 Q45 27 56 36 Q51 57 33 66 Q14 69 5 53Z",blood,5,32,50,26);
      jewel(c,34,48,15,12,"#acff42","#35481d");
      ribs(c,7,39,46,7,ivory);
      for(let i=0;i<8;i++){
        const x=5+i*6.6,y=35-11*Math.sin(i*.4);
        pauldron(c,x,y,9,8,ivory);
        trace(c,`M${x+2} ${y+1} q-4 -5 -3 -11 q3 6 6 7`,ivory[2],1.5);
      }break;
    case "sloth":
      for(const x of [12,38]){
        shell(c,`M${x} 62 h10 q0 13 2 18 l5 10 q-9 6 -19 1 l4 -10Z`,r,x-2,62,17,28);
        chain(c,x-1,75,15,4,6,brass);
      }
      shell(c,"M2 69 C8 61 12 60 13 48 L16 31 Q17 19 27 15 Q23 9 29 3 Q35 -1 40 6 Q45 11 39 16 Q48 18 49 32 C50 46 52 58 62 66 Q64 73 53 76 Q28 84 4 75Z",r,2,17,61,56);
      for(const [y,w] of [[24,12],[31,15],[47,17],[61,22],[69,28],[73,29]]){
        trace(c,`M${32-w} ${y} Q30 ${y+9} ${32+w} ${y-1}`,r[0],3);
        trace(c,`M${32-w} ${y-1} Q30 ${y+6} ${32+w} ${y-2}`,r[2],1.3);
      }
      shell(c,"M3 11L51 2L62 7L59 15L6 22Z",ash,2,3,60,18);
      trace(c,"M6 14L53 6 M12 16l37 -6 M48 5l3 10 M16 10l3 10",brass[2],1.3);
      for(let i=0;i<5;i++){const x=22+i*4;trace(c,`M${x} 36 q2 -3 3 0 l-1 8 -3 -1Z`,"#392b32",1.5);jewel(c,x+1,37,1,2,r[3],r[1]);}
      trace(c,"M41 51 L38 56 L41 59 L37 66 L39 72","#3d3337",1.5);break;
    case "greed":
      vestment(c,1,26,55,68,r,7);vestment(c,16,38,30,54,blood);
      for(let i=0;i<5;i++){
        const y=50+i*7;
        trace(c,`M20 ${y} q4 -5 8 0 q4 4 8 -1 M24 ${y+2} l4 2 4 -3`,brass[2],.9);
      }
      pauldron(c,12,29,20,12,brass);pauldron(c,35,28,19,12,brass);
      mask(c,34,24,ivory);
      for(const x of [30,37])jewel(c,x,24,2.4,2.1,"#332b30","#16151b");
      trace(c,"M32 28l2 -2 1 3 M29 31l9 -1m-7 0v3m3 -3v3m3 -4v3","#443337",1);
      shell(c,"M18 15 L15 4 L23 10 L24 2 L29 9 L34 1 L37 9 L46 3 L42 18 Q31 15 21 20Z",brass,15,2,29,16);
      for(let i=0;i<3;i++)chain(c,14,34+i*2,34,10+i*2,12,brass);
      jewel(c,32,49,3,4,"#d98c69","#75414c");break;
    case "envy":
      for(const [x,end] of [[22,7],[33,49]]){
        shell(c,`M${x} 50 q9 -4 11 3 l${end-x} 24 3 12 4 4 -11 1 -3 -17Z`,r,x-5,46,20,35);
        pauldron(c,end,71,11,9,r);
      }
      vestment(c,12,28,31,40,r);
      shell(c,"M14 31 Q18 22 28 20 L46 26 L43 36 Q32 42 38 53 L22 60 L24 42Z",r,13,24,30,34);
      shell(c,"M15 23 Q15 10 30 2 Q42 0 47 6 L40 11 Q42 18 48 22 L36 30 Q28 25 17 27Z",r,16,1,31,24);
      trace(c,"M28 18 Q37 19 45 14","#18212c",3.8);trace(c,"M32 18 L43 15",r[3],1.5);
      jewel(c,31,34,2.2,3.5,"#c598fc","#4e326b");
      for(let i=0;i<4;i++)trace(c,`M20 ${32+i*4} q9 4 20 -2`,r[2],1.3);break;
    case "lust":
      vestment(c,1,28,57,66,blood,7);vestment(c,19,35,32,57,r);
      shell(c,"M11 37 Q15 28 17 18 Q20 6 31 1 Q38 3 40 10 C43 23 45 30 54 38 L44 36 L42 44 L34 38 L29 44 L24 37 L15 42Z",r,13,1,38,38);
      trace(c,"M22 20 Q31 16 39 19","#311e2d",3);
      jewel(c,34,18.5,2,.9,"#ffd59e","#994444");
      for(let i=0;i<6;i++)trace(c,`M${22+i*3} 21 q1 9 ${i-2} 16`,r[i%2+1],.9);
      chain(c,13,39,34,14,14,brass);
      shell(c,"M27 50 Q32 44 36 50 L35 59 L31 63 L26 57Z",brass,25,46,12,13);jewel(c,31,54,2.4,4,"#ff9666","#8d3448");break;
    case "final":
      vestment(c,3,32,53,62,blood);vestment(c,21,42,31,50,ash);
      for(let i=0;i<6;i++)feather(c,13+i*6,26,.7-i*.26,17+i%3*2,7,ivory);
      shell(c,"M20 34 Q26 29 33 34 Q39 30 44 33 L42 47 L32 55 L23 46Z",r,20,30,25,21);
      shell(c,"M16 19 Q18 10 14 0 Q23 4 26 11 Q35 8 42 5 L48 0 Q47 12 40 19Z",ivory,14,0,34,18);
      mask(c,33,18,ivory);ribs(c,22,39,16,4,brass);
      jewel(c,33,38,5,7,"#7aeaff","#34678c");break;
  }
}
export function armature(c,id,r){
  const bone=id==="gluttony",metal=bone?ivory:r;
  shell(c,"M1 6 Q2 1 8 1 C13 0 15 5 22 4 L29 3 Q33 6 30 10 L17 10 Q10 15 4 12 Q1 11 1 6Z",metal,1,1,29,12);
  jewel(c,7,6.5,3.1,3.1,metal[2],metal[0]);
  for(let i=0;i<3;i++)trace(c,`M${14+i*4} 4 q3 3 1 6`,metal[2],.95);
  trace(c,"M5 11 Q10 12 15 8",metal[1],1.2);
}
