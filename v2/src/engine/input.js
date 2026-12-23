const keys={KeyJ:"attack",KeyK:"technique",KeyQ:"swap",KeyU:"guard",ShiftLeft:"dash",ShiftRight:"dash",KeyC:"art",KeyM:"miracle"};
const MENU_KEYS=new Set(["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Space"]);
// Every button's name, by its place on a standard pad.
const buttons={
  xbox:["A","B","X","Y","LB","RB","LT","RT","View","Menu","LS","RS"],
  ps:["Cross","Circle","Square","Triangle","L1","R1","L2","R2","Share","Options","L3","R3"],
  switch:["B","A","Y","X","L","R","ZL","ZR","−","+","LS","RS"],
};
const family=id=>/057e|nintendo|switch|joy-con/i.test(id)?"switch":
  /054c|dualsense|dualshock|playstation|wireless controller/i.test(id)?"ps":"xbox";
export class Input {
  // `settings` (settings.js) says what each key and button does; without it they do what they do by default.
  constructor(read=()=>navigator.getGamepads?.()??[],settings=null){
    this.read=read;this.settings=settings;this.raw=null;this.menu=false;this.down=new Map();this.device="keyboard";this.pads=new Map();this.selected=null;
    this.held=new Set();this.edges=new Set();this.jumpHeld=false;this.northSince=null;this.focus=false;
    this.padHeld=new Set();this.padEdges=[];
  }
  clear(){
    this.held.clear();this.down.clear();this.edges.clear();this.padHeld.clear();this.padEdges.length=0;this.jumpHeld=false;
    this.northSince=null;this.focus=false;
  }
  keyboard(pressed,down,repeat=false){
    // In a menu or a talk the arrows and Space always do what they say, whatever they are set to in play.
    const was=this.down.get(pressed);if(was)this.held.delete(was);
    if(!down){this.down.delete(pressed);return;}
    const code=this.settings&&!(this.menu&&MENU_KEYS.has(pressed))?this.settings.key(pressed):pressed;if(!code)return;
    this.down.set(pressed,code);
    this.device="keyboard";this.padEdges.length=0;this.northSince=null;this.focus=false;
    this.held.add(code);if(!repeat)this.edges.add(code);
  }
  // The button that does what `button` does by default, by name.
  glyph(button){return (buttons[this.device]??buttons.xbox)[this.settings?.pad[button]??button];}
  get glyphs(){return [0,1,2,3,4,5,6,8].map(b=>this.glyph(b));}
  poll(time){
    let pads;try{pads=Array.from(this.read());}catch{pads=[];}
    const live=new Set(),events=[];this.raw=null;
    for(const pad of pads){
      if(!pad||pad.connected===false||pad.mapping!=="standard")continue;
      live.add(pad.index);
      const now=new Set(),prev=this.pads.get(pad.index)??new Set();
      const pressed=i=>pad.buttons[i]?.pressed||pad.buttons[i]?.value>.5;
      const real=new Set();
      for(let i=0;i<pad.buttons.length;i++)if(pressed(i)){real.add(i);now.add(this.settings?.button(i)??i);}
      const fresh=[...real].find(i=>!this.real?.get(pad.index)?.has(i));if(fresh!==undefined)this.raw=fresh;   // as pressed, for rebinding
      (this.real??=new Map()).set(pad.index,real);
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
