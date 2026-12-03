const keys={KeyJ:"attack",KeyK:"technique",KeyQ:"swap",KeyU:"guard",ShiftLeft:"dash",ShiftRight:"dash",KeyC:"art",KeyM:"miracle"};
const labels={
  xbox:["A","B","X","Y","LB","RB","RT","View / Start"],
  ps:["Cross","Circle","Square","Triangle","L1","R1","R2","Share / Options"],
  switch:["B","A","Y","X","L","R","ZR","− / +"],
};
const family=id=>/057e|nintendo|switch|joy-con/i.test(id)?"switch":
  /054c|dualsense|dualshock|playstation|wireless controller/i.test(id)?"ps":"xbox";
const directions=["up","down","left","right"];
export class Input {
  constructor(read=()=>navigator.getGamepads?.()??[]){
    this.read=read;this.device="keyboard";this.pads=new Map();this.selected=null;
    this.held=new Set();this.edges=new Set();this.jumpHeld=false;this.northSince=null;this.focus=false;
    this.padHeld=new Set();this.padEdges=[];
  }
  clear(){
    this.held.clear();this.edges.clear();this.padEdges.length=0;this.jumpHeld=false;
    this.northSince=null;this.focus=false;
  }
  keyboard(code,down,repeat=false){
    if(!down){this.held.delete(code);return;}
    this.device="keyboard";this.padEdges.length=0;this.northSince=null;this.focus=false;
    this.held.add(code);if(!repeat)this.edges.add(code);
  }
  get glyphs(){return labels[this.device]??labels.xbox;}
  poll(time){
    let pads;try{pads=Array.from(this.read());}catch{pads=[];}
    const live=new Set(),events=[];
    for(const pad of pads){
      if(!pad||pad.connected===false||pad.mapping!=="standard")continue;
      live.add(pad.index);
      const now=new Set(),prev=this.pads.get(pad.index)??new Set();
      const pressed=i=>pad.buttons[i]?.pressed||pad.buttons[i]?.value>.5;
      for(let i=0;i<pad.buttons.length;i++)if(pressed(i))now.add(i);
      let [x=0,y=0]=pad.axes;
      const mag=Math.hypot(x,y);
      if(mag<=.22){x=0;y=0;}
      else {x/=mag;y/=mag;}
      if([12,13,14,15].some(pressed)){x=Number(pressed(15))-Number(pressed(14));y=Number(pressed(13))-Number(pressed(12));}
      if(x>.38)now.add("right");if(x<-.38)now.add("left");
      if(y>.38)now.add("down");if(y<-.38)now.add("up");
      const down=[...now].filter(k=>!prev.has(k));
      if(down.length){
        if(this.selected!==pad.index||this.device==="keyboard"){
          this.clear();this.selected=pad.index;
        }
        this.device=family(pad.id);
      }
      if(this.selected===pad.index&&this.device!=="keyboard"){
        this.padHeld=now;
        for(const k of down){
          if(k===3)this.northSince=time;
          if(typeof k==="number"&&k>=12&&k<=15)continue;
          events.push(k);
        }
        if(this.northSince!==null){
          if(now.has(3))this.focus=time-this.northSince>=220;
          else{
            if(time-this.northSince<220)events.push("technique");
            this.northSince=null;this.focus=false;
          }
        }
      }
      this.pads.set(pad.index,now);
    }
    for(const k of this.pads.keys())if(!live.has(k))this.pads.delete(k);
    if(this.selected!==null&&!live.has(this.selected)){
      this.selected=null;this.padHeld.clear();this.device="keyboard";this.clear();
    }
    return events;
  }
  queuePad(k){this.padEdges.push(k);}
  sample(){
    const pad=this.device!=="keyboard",held=this.held,pe=this.padEdges;
    const jump=pad?this.padHeld.has(0):held.has("Space");
    const pressed=pad?pe.includes(0):this.edges.has("Space");
    const axis=(d,a,b)=>pad?this.padHeld.has(d):held.has(a)||held.has(b);
    const commands={2:"attack",4:"swap",5:"dash",6:"guard",7:"dash",10:"art",11:"miracle",technique:"technique"};
    const command=pad?commands[pe.findLast(k=>commands[k])]:keys[[...this.edges].reverse().find(k=>keys[k])];
    const out={move:Number(axis("right","ArrowRight","KeyD"))-Number(axis("left","ArrowLeft","KeyA")),
      up:axis("up","ArrowUp","KeyW"),down:axis("down","ArrowDown","KeyS"),jump:pressed,
      release:(this.jumpHeld||pressed)&&!jump,focus:pad?this.focus:held.has("KeyL"),command};
    this.jumpHeld=jump;this.edges.clear();pe.length=0;return out;
  }
}
export function padMenu(k,{title,dialog,inventory,forge,speech,close}){
  const arrow=directions.includes(k)?"Arrow"+k[0].toUpperCase()+k.slice(1):null;
  const code=arrow??({0:"Enter",1:"Escape",4:"KeyQ",5:"KeyE"})[k];
  const e={code,key:"",target:document.activeElement,preventDefault(){}};
  if(title){if(code)title.onKeyDown(e);return;}
  if(k===1||inventory.active&&(k===8||k===9)){close();return;}
  if(!code)return;
  if(inventory.active){inventory.key(e);return;}
  if(speech.key(e))return;
  const choice=e.target?.classList.contains("forge-choice");
  if(forge.active&&(!choice||k===4||k===5)&&forge.key(e))return;
  const scope=choice?forge.detail:dialog.querySelector(".content");
  const choices=[...scope.querySelectorAll("button:not(:disabled)")].filter(b=>b.getClientRects().length);
  const index=choices.indexOf(e.target);
  if(k===0){(choices[index]??choices[0])?.click();return;}
  if(arrow&&choices.length){
    const delta=k==="up"||k==="left"?-1:1;
    choices[index<0?0:(choices.length+index+delta)%choices.length].focus();
  }
}
