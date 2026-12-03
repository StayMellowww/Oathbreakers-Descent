import {button,node} from "./elements.js";
import {corners} from "./ornaments.js";
const titles={vespera:"Crestfallen Seraph",cassian:"Penitent Smith",roland:"Lieutenant of the Gilded Order",maelis:"Blind Confessor"};
export class Dialogue {
  constructor(overlay,audio,reduced){
    this.ui=overlay;this.audio=audio;this.reduced=reduced;
  }
  get active(){return this.ui.dialog.open&&this.ui.dialog.dataset.mode==="speech";}
  open(id,name,line,choices,worldX,silent=false,speakerTitle){
    const body=this.ui.show(name,"speech");this.x=worldX;this.id=id;this.silent=silent;
    const title=node("small",silent?"":(speakerTitle??titles[id]),"speaker-title");
    this.ui.dialog.querySelector("h2").append(" ",title);
    const passage=node("p",undefined,"speech-line");
    const text=node("span","");text.setAttribute("aria-hidden","true");
    passage.append(text,node("span",line,"reader-only"));body.append(passage);
    this.text=text;this.letters=Array.from(line);this.shown=0;this.elapsed=0;this.chimeAt=-200;
    this.actions=choices;
    const nav=node("nav",undefined,"topics");nav.setAttribute("aria-label","Conversation topics");body.append(nav);
    choices.forEach(([label,act],i)=>{const b=button(nav,"",act);b.append(node("kbd",String(i+1)),node("span",label));});
    this.ui.decorate(corners);
    if(this.reduced.matches)this.finish();
  }
  finish(){this.text.textContent=this.letters.join("");this.shown=this.letters.length;}
  update(dt){
    if(!this.active||this.shown>=this.letters.length)return;
    this.elapsed+=dt;
    const next=Math.min(this.letters.length,Math.floor(this.elapsed/28));
    if(next<=this.shown)return;
    this.text.textContent=this.letters.slice(0,next).join("");this.shown=next;
    if(!this.silent&&this.elapsed-this.chimeAt>=110&&/\p{L}/u.test(this.letters[next-1])){
      this.audio.voiceChime(this.id,next);this.chimeAt=this.elapsed;
    }
  }
  key(e){
    if(!this.active)return false;
    const idx=Number(e.key)-1;
    if(Number.isInteger(idx)&&idx>=0&&idx<this.actions.length){
      if(!e.repeat)this.actions[idx][1]();return true;
    }
    if((e.code==="Space"||e.code==="Enter")&&this.shown<this.letters.length){this.finish();return true;}
    return false;
  }
}
