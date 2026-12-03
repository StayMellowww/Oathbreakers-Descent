import {shell,trace,jewel,feather} from "./metalwork.js";

const stone=["#302b37","#736773","#ada09a"],gold=["#50363c","#987344","#d7b477"];
const iron=["#252633","#56525e","#928487"],bone=["#54454b","#ae9983","#e1d1af"];
const glass=["#1e2033","#465668","#93b9c2"],wax=["#48323e","#8d5359","#cd9785"];
const bronze=["#3f3939","#80705a","#ae9271"];
const materials=[iron,glass,bone,bronze,gold,glass,wax];
const names=["WRATH","PRIDE","GLUTTONY","SLOTH","GREED","ENVY","LUST"];
const glyphs={A:"010101111101101",D:"110101101101110",E:"111100110100111",G:"111100101101111",H:"101101111101101",I:"111010010010111",L:"100100100100111",N:"100110101101101",O:"111101101101111",P:"110101110100100",Q:"010101101111011",R:"110101110101101",S:"111100111001111",T:"111010010010010",U:"101101101101111",V:"101101101101010",W:"101101111111101",Y:"101101010010010","—":"000000111000000"};
function cutText(c,text,cx,y,color){
  const x=cx-(text.length*4-1)/2;c.fillStyle=color;
  for(let letter=0;letter<text.length;letter++){
    const bits=glyphs[text[letter]];
    if(bits)for(let i=0;i<15;i++)if(bits[i]==="1")c.fillRect(Math.floor(x+letter*4+i%3),y+Math.floor(i/3),1,1);
  }
}
function slab(c,x,y,w,h,r){
  shell(c,`M${x} ${y+2} l3 -2 h${w-6} l3 2 -2 ${h-3} h-${w-4}Z`,r,x,y,w,h,1);
  trace(c,`M${x+2} ${y+2}h${w-5}`,r[2],1);
}
function ellipse(c,x,y,rx,ry,fill){
  c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=fill;c.fill();
}
function chain(c,x,y,ex,ey,count,sag=5){
  for(let i=0;i<=count;i++){
    const t=i/count,cx=x+(ex-x)*t,cy=y+(ey-y)*t+Math.sin(t*Math.PI)*sag;
    c.beginPath();c.ellipse(cx,cy,1.3,2.8,Math.atan2(ey-y,ex-x)+.9+(i%2)*.38,0,Math.PI*2);
    c.strokeStyle="#292435";c.lineWidth=2;c.stroke();c.strokeStyle="#a19589";c.lineWidth=.78;c.stroke();
  }
}
function tracery(c,wing){
  const r=materials[wing];
  for(const dir of [-1,1]){
    c.save();c.translate(32,0);c.scale(dir,1);
    shell(c,"M14 79 V45 Q14 28 0 14 L0 4 Q22 16 26 37 L27 76Z",r,0,8,28,68);
    trace(c,"M17 75 V46 Q18 28 2 12",r[2],1.5);
    switch(wing){
      case 0:
        for(let i=0;i<4;i++){
          const y=35+i*10;slab(c,15,y,14,4,r);
          jewel(c,18,y+2,1,1,r[2],r[0]);jewel(c,24,y+2,1,1,r[2],r[0]);
        }
        shell(c,"M20 37 L19 14 L23 20 L25 6 L29 26 L26 38Z",iron,17,8,14,27);break;
      case 1:
        for(let i=0;i<4;i++)feather(c,23-i*4,33-i*5,.17,20-i*2,5,[r[0],r[1],gold[2]]);
        trace(c,"M3 17 Q16 14 16 24 Q10 29 7 22 Q9 18 14 21",gold[2],1.4);
        trace(c,"M20 72 V51 L23 44 L25 51 V72",r[2],1);break;
      case 2:
        for(let i=0;i<5;i++){
          const y=36+i*8;
          shell(c,`M26 ${y+6} C22 ${y-3} 15 ${y-7} ${8+i} ${y-3} Q18 ${y-3} 21 ${y+9}Z`,bone,10,y-4,17,12);
        }
        jewel(c,22,27,4,6,bone[2],bone[0]);break;
      case 3:
        shell(c,"M14 31 L19 10 H25 L28 32 L25 38 L16 37Z",bronze,14,11,14,25);
        for(const y of [34,48,65])slab(c,15,y,14,4,gold);
        chain(c,12,21,12,49,7,0);jewel(c,12,53,3,5,gold[2],bronze[0]);break;
      case 4:
        shell(c,"M9 71 V42 Q10 28 2 19 Q17 23 18 39 V71Z",gold,3,20,16,50);
        for(let i=0;i<4;i++)jewel(c,21,39+i*9,3.5,3.7,gold[2],gold[0]);
        trace(c,"M11 66 V43 Q13 40 15 44 V65Z",gold[2],1);break;
      case 5:
        shell(c,"M12 75 L15 41 L13 26 L24 9 L27 52 L23 74Z",glass,12,13,15,60);
        trace(c,"M23 16 L19 49 L15 69 M19 49 L24 55",glass[2],1.2);break;
      case 6:
        for(let i=0;i<5;i++){
          const y=21+i*10,x=12+Math.min(9,i*3);
          trace(c,`M${x+4} ${y+13} q-12 -8 -3 -15 q5 -4 5 -9`,i%2?gold[1]:wax[2],1.6);
          shell(c,`M${x} ${y+2} l-7 -5 5 10Z`,wax,x-6,y-3,6,7,.7);
        }break;
    }
    slab(c,13,74,18,5,r);slab(c,11,79,21,4,stone);c.restore();
  }
}
function gate(c,i){
  shell(c,"M4 81 V41 Q5 17 32 2 Q60 18 60 43 V81 H50 V44 Q50 29 32 16 Q14 29 14 44 V81Z",stone,1,10,62,69);
  tracery(c,i);
  switch(i){
    case 0:
      slab(c,7,17,50,4,iron);
      for(let j=0;j<7;j++)shell(c,`M${13+j*6} 17 v-5 l2 -5 2 5 v5Z`,iron,13+j*6,9,4,8,.75);
      ellipse(c,32,13,6,6,iron[0]);ellipse(c,32,13,4,4,iron[1]);
      trace(c,"M28 13 H36 M32 9 V17",iron[2],1);break;
    case 1:
      for(const [x,y] of [[16,16],[32,4],[48,16]]){
        shell(c,`M${x-4} ${y+9} Q${x-5} ${y+3} ${x} ${y-3} Q${x+5} ${y+3} ${x+4} ${y+9}Z`,glass,x-4,y,8,8);
        trace(c,`M${x} ${y-1}v10 m-3 -4 h6`,gold[2],.8);
      }break;
    case 2:
      shell(c,"M20 16 Q16 9 23 4 Q32 -1 41 4 Q47 9 43 15 L38 17 L37 23 L33 19 L30 23 L28 18 L25 22 L24 16Z",bone,19,2,25,18);
      ellipse(c,27,10,3,2.5,iron[0]);ellipse(c,37,10,3,2.5,iron[0]);
      trace(c,"M32 11 l-1 4 h3Z",iron[0],1.2);break;
    case 3:
      slab(c,8,7,48,6,bronze);chain(c,31,10,31,16,3,0);carving(c,3,24,15,15,15);break;
    case 4:
      for(const [radius,color] of [[10,gold[0]],[8.8,gold[2]],[7,gold[0]],[5,gold[1]]])ellipse(c,32,13,radius,radius,color);
      for(let j=0;j<8;j++){const a=j*Math.PI/4;trace(c,`M${32+Math.cos(a)*6} ${13+Math.sin(a)*6} l${Math.cos(a)*2} ${Math.sin(a)*2}`,bone[2],1);}
      trace(c,"M32 10 V16",iron[0],2);break;
    case 5:
      shell(c,"M22 14 L30 1 L32 10 L26 22Z M34 12 L41 4 L43 14 L33 21Z",glass,21,2,24,18);
      trace(c,"M29 5 L25 16 M40 9 L36 16",glass[2],1);break;
    case 6:
      for(const [x,y] of [[23,14],[32,8],[41,14]]){
        shell(c,`M${x-3} ${y} q3 2 6 0 v7 l-2 -1 -2 2 -2 -1Z`,bone,x-3,y,6,8,.7);
        jewel(c,x,y-2,1.5,3.5,"#f6b274",wax[1]);
      }break;
  }
}
function carving(c,i,x,y,w,h){
  c.save();c.translate(x,y);c.scale(w/30,h/27);
  const r=materials[i];
  switch(i){
    case 0:
      shell(c,"M2 10 L10 10 L12 5 H29 L27 12 L19 15 L18 20 L23 23 L8 24 L12 20 L11 15 Q4 14 2 10Z",r,2,6,25,18);break;
    case 1:
      for(let j=0;j<4;j++)feather(c,9+j*4,3,.6-j*.35,21,6,j%2?bone:gold);break;
    case 2:
      for(let j=0;j<4;j++){
        trace(c,`M${3+j} ${6+j*4} q13 11 20 -3`,bone[0],3.8);
        trace(c,`M${3+j} ${5+j*4} q13 11 20 -3`,bone[2],2);
      }break;
    case 3:
      shell(c,"M3 21 Q7 18 8 12 Q9 4 15 3 Q23 4 23 12 Q23 17 28 20 Q18 26 3 21Z",r,3,3,25,19);
      jewel(c,15,24,2,2,gold[2],r[0]);break;
    case 4:
      trace(c,"M15 25 V3 M2 9 L26 5 M5 9 L1 17 Q5 21 10 17 L5 9 M24 6 L19 14 Q23 18 28 13 L24 6",gold[2],1.5);break;
    case 5:
      shell(c,"M3 24 L6 8 L13 2 L12 19Z",r,3,2,11,21);
      shell(c,"M13 26 L16 11 L23 4 L26 21Z",r,13,5,14,19);
      trace(c,"M20 10 L17 20 M9 9 L7 16",r[2],1);break;
    case 6:
      shell(c,"M4 20 Q0 10 8 15 Q10 11 14 5 Q21 13 25 6 Q30 19 20 24Z",wax,3,5,24,18);
      trace(c,"M9 20 Q18 22 23 14 M5 14 L2 8 M22 14 L27 9",gold[2],1.5);break;
  }
  c.restore();
}
function altar(c,i){
  const r=materials[i];
  slab(c,3,37,49,5,stone);
  const stands=[
    "M5 11 L17 12 L20 8 H52 L47 16 L34 21 L34 29 L44 34 V37 H12 L22 30 V21 Q10 19 5 11Z",
    "M6 10 L26 4 L49 8 L44 15 L32 19 L35 30 L46 36 H10 L21 29 L23 17Z",
    "M4 11 Q27 5 51 11 L47 16 Q34 12 33 19 L36 27 L42 36 H31 L26 28 L20 36 H10 L16 24 L19 16 L8 18Z",
    "M6 36 L9 9 L15 4 H41 L47 10 L50 36 H40 L40 11 H16 L15 36Z",
    "M7 36 V32 L16 30 L20 23 L21 12 H33 L34 24 L38 30 L47 33 V36Z",
    "M7 35 L12 16 L24 4 L22 24 L17 36Z M24 35 L27 16 L44 5 L39 23 L46 35Z",
    "M8 35 Q15 25 11 19 Q4 15 6 8 Q16 17 21 11 L25 4 Q23 16 29 19 Q36 15 40 6 Q41 13 47 8 Q51 20 40 24 L44 36Z"
  ];
  shell(c,stands[i],r,4,5,46,31);
  switch(i){
    case 0: slab(c,21,7,29,5,iron);trace(c,"M20 17 L41 14 M21 20 L33 18",iron[2],1.2);break;
    case 1: for(const dir of [-1,1])for(let j=0;j<3;j++)feather(c,27+dir*(5+j*3),14-j*2,-dir*.65,14,5,bone);break;
    case 2: carving(c,i,13,14,30,20);for(const x of [7,17,36,46])jewel(c,x,12,2.6,3.1,bone[2],iron[0]);break;
    case 3: chain(c,28,9,28,15,3,0);carving(c,i,17,15,21,18);break;
    case 4: carving(c,i,3,0,47,27);slab(c,16,30,24,4,gold);break;
    case 5: trace(c,"M8 33 L20 12 L17 27 M27 32 L40 11 L35 26",glass[2],1.5);break;
    case 6: carving(c,i,13,10,27,23);trace(c,"M9 15 Q13 18 13 25 M39 15 Q34 19 36 27",bone[2],2);break;
  }
  ellipse(c,27,i===3?7:11,4.5,1.3,"#191621");
}
function basin(c,i){
  const r=materials[i];
  slab(c,3,33,42,4,stone);
  const profiles=[
    "M4 13 H44 L41 26 L36 29 L37 33 H31 L29 28 H17 L15 33 H9 L10 28 L5 25Z",
    "M8 8 Q14 11 24 10 Q34 11 40 8 Q38 20 27 23 L26 28 L35 32 L36 34 H12 L13 32 L22 28 L21 23 Q11 20 8 8Z",
    "M3 12 Q14 16 19 14 L24 17 L30 14 Q41 16 45 11 Q44 24 34 26 L29 32 L24 29 L19 33 L13 26 Q4 23 3 12Z",
    "M7 15 Q24 20 41 15 Q39 25 26 27 Q13 27 7 15Z",
    "M4 13 Q23 16 44 12 L41 19 L32 24 L29 29 L39 32 V34 H9 V32 L19 29 L16 24 L6 20Z",
    "M2 23 L10 18 L22 17 L44 21 L46 26 L39 31 L20 34 L3 29Z",
    "M5 12 Q11 16 16 13 Q19 9 24 12 Q34 17 43 10 L40 21 Q37 25 30 27 L34 33 H14 L18 27 Q8 25 5 12Z"
  ];
  if(i===3){trace(c,"M3 33 L5 6 Q24 -1 43 6 L45 33",bronze[1],3);chain(c,7,6,10,16,4,0);chain(c,41,6,38,16,4,0);}
  if(i===5)for(const [x,y] of [[8,10],[16,4],[35,12]])shell(c,`M${x} 24 l1 -11 6 -${15-y} -2 18Z`,glass,x,y,7,17);
  shell(c,profiles[i],r,3,12,41,18);
  const lip=[13,8,12,15,13,22,12][i],rx=[20,16,20,17,20,21,19][i];
  ellipse(c,24,lip,rx,3.2,r[2]);ellipse(c,24,lip,rx-2,2,"#29303a");
  trace(c,`M13 ${lip+.2} q5 -2 15 -.5`,i===5?"#c1ebec":"#9baeb7",.85);
  if(i===0){slab(c,4,17,39,3,iron);for(const x of [7,16,31,39])jewel(c,x,18,1,1,bone[2],iron[0]);}
  if(i===1)for(let j=0;j<5;j++)trace(c,`M${11+j*6} 12 Q${15+j*4} 19 24 22`,gold[2],.9);
  if(i===2)carving(c,i,9,15,29,14);
  if(i===4)for(let j=0;j<7;j++)jewel(c,8+j*5,17+Math.sin(j*.5)*3,1.6,2.1,gold[2],gold[0]);
  if(i===6)for(const [x,len] of [[9,4],[16,9],[20,5],[31,7],[37,3]])trace(c,`M${x} 13 q-1 2 0 ${len}`,bone[2],2.5);
}
function remains(c,i){
  const r=materials[i];
  slab(c,5,32,45,6,stone);slab(c,10,29,35,4,r);
  c.save();c.translate(10,2);c.rotate(-.11);
  if(i===0){
    chain(c,27,1,21,13,5);shell(c,"M6 19 L3 13 L11 15 Q17 8 23 14 L29 10 L27 20 L24 27 L15 26 L14 19 L12 26 L5 24Z",iron,4,11,25,18);
  }else if(i===1){
    shell(c,"M5 8 Q13 2 21 8 L18 14 L19 19 L12 27 Q4 22 5 8Z",bone,5,6,15,18);
    trace(c,"M7 12 L13 14 M16 8 L12 12 L15 17","#342932",1.6);feather(c,24,11,-.6,19,6,gold);
  }else if(i===2){
    shell(c,"M1 16 Q19 24 34 12 L31 23 Q18 33 3 24Z",bone,1,12,32,16);
    for(let j=0;j<6;j++)trace(c,`M${4+j*5} ${19+Math.sin(j)*2} l1 -6`,bone[2],2);
  }else if(i===3){
    shell(c,"M10 4 L13 2 L19 11 L16 16 L13 12Z M17 18 Q27 12 29 21 Q31 27 24 29 Q15 30 14 23Z",r,10,4,19,24);
  }else if(i===4){
    shell(c,"M2 12 L10 17 L12 8 L17 16 L21 6 L23 14 L32 10 L28 23 L18 24 L15 18 L13 25 L5 24Z",gold,2,7,30,20);
  }else if(i===5){
    shell(c,"M2 26 L12 15 L14 17 L25 6 L22 14 L16 20 L11 18 L5 28Z M26 3 L34 0 L27 10Z",glass,2,0,32,27);
  }else{
    shell(c,"M7 13 L12 6 L25 8 L29 15 L25 26 L17 23 L12 28 L6 21Z",r,6,6,24,21);
    trace(c,"M12 15 L23 12 L20 17 L24 21 M10 12 L15 25",gold[2],1.4);
  }
  c.restore();
}
export function addWingFixtures(add){
  const bake=(id,w,h,paint,emissive=48)=>add(id,w*2,h*2,(_,c)=>{c.scale(2,2);paint(c);},{emissive});
  for(let i=0;i<7;i++){
    bake("gate-"+i,64,84,c=>gate(c,i));
    bake("gate-leaf-"+i,20,59,c=>{
      const r=materials[i];
      if(i===0||i===3||i===6){
        for(const x of [2,8,15]){
          if(i===0)shell(c,`M${x} 2 h3 v49 l-1.5 7 -1.5 -7Z`,iron,x,2,3,54,.8);
          else if(i===3)chain(c,x,5,x,57,15,0);
          else trace(c,`M${x} 58 q-4 -9 1 -17 t-1 -18 t0 -19 M${x} 29 l5 -6 M${x} 41 l-4 -5`,wax[1],2);
        }
        if(i===0)for(const y of [15,35])slab(c,0,y,20,4,iron);
      }else{
        shell(c,"M1 16 Q8 3 19 1 V58 H1Z",r,0,4,18,55);
        carving(c,i,2,22,15,20);
        trace(c,"M3 55 V18 L16 6 V53Z",r[2],1);
        if(i===4){jewel(c,15,35,3,4,gold[2],gold[0]);for(const y of [17,47])slab(c,2,y,15,3,gold);}
      }
    });
    bake("offer-"+i,55,43,c=>altar(c,i));bake("font-"+i,48,38,c=>basin(c,i));
    bake("remains-"+i,54,40,c=>remains(c,i));
    add("vanquished-"+i,90,24,(_,c)=>{
      slab(c,0,0,90,24,stone);const line=(s,y)=>{cutText(c,s,45,y+1,"#201b24");cutText(c,s,45,y,"#ead7b7");};
      line(names[i]+" —",4);line("VANQUISHED",13);
    },{emissive:125});
  }
  bake("gate-chains",48,47,c=>{chain(c,2,2,45,44,14);chain(c,45,2,2,44,14);});
  bake("broken-chains",48,47,c=>{chain(c,2,2,8,18,5);chain(c,45,2,41,25,6);chain(c,7,41,17,43,4);});
  add("slain-seal",26,12,(_,c)=>{slab(c,0,0,26,12,gold);cutText(c,"SLAIN",13,3,"#241925");},{emissive:155});
  bake("cold-brazier",18,23,c=>{
    shell(c,"M1 9 Q9 12 17 8 Q15 15 10 15 L10 20 L14 21 V23 H4 L8 20 L7 15 Q3 14 1 9Z",iron,1,8,16,14);
    ellipse(c,9,9,7,1.8,"#a0baca");trace(c,"M4 9 L7 7 L10 8 L14 6","#708394",1.3);
  });
  for(let f=0;f<4;f++)bake("votive-"+f,10,19,c=>{
    for(const [x,y] of [[2,8],[7,10]]){
      slab(c,x-1,y,3,18-y,bone);
      jewel(c,x+.4,y-2.5,1.5,2.3+((x+f)%3)*.65,"#ffd28c","#b05b42");
    }
  },155);
}
