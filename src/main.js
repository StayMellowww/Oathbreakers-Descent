import { buildSprites } from "./art/sprites.js";
import { Cloak } from "./art/vessel.js";
import { paintRoom } from "./art/courtyard.js";
import { CathedralAudio } from "./engine/audio.js";
import { Renderer } from "./engine/webgl.js";
import { FixedStep } from "./engine/physics.js";
import { openCampaign,caps,newCampaign } from "./engine/storage.js";
import { CONFIG } from "./config.js";
import { Player } from "./game/player.js";
import { room,stationAt,WINGS,KEEPERS,canVisit } from "./game/hub.js";
import { ENTRY, THRESHOLD, SANCTUM_REST, DAIS } from "./game/levels/layout.js";
import { recordVerdict, showVerdict } from "./game/endings.js";
import { WORLD_WIDTH } from "./game/world.js";
import { RELICS,WEAPONS } from "./game/armory.js";
import { LORE } from "./game/lore.js";
import { conversation,NAMES } from "./game/npcs.js";
import { ROLAND_CONFESSION_RESPONSES,ROLAND_WITNESS_LINE } from "./game/narrative.js";
import { impale,Penance } from "./game/sacrifice.js";
import { Overlay } from "./game/ui/overlay.js";
import {node,button,card,abilities} from "./game/ui/elements.js";
import {Dialogue} from "./game/ui/dialogue.js";
import {Inventory} from "./game/ui/inventory.js";
import {Forge} from "./game/ui/forge.js";
import {TitleScreen} from "./game/ui/titleScreen.js";
import { advanceEncounter,createSinBoss,createFinalBoss } from "./game/bosses/index.js";

const $=id=>document.getElementById(id);
const held=new Set(),edges=new Set(),reduced=matchMedia("(prefers-reduced-motion: reduce)");
const bindings={KeyJ:"attack",KeyK:"technique",KeyQ:"swap",KeyU:"guard",ShiftLeft:"dash",ShiftRight:"dash",KeyC:"art",KeyM:"miracle"};
function flush(){held.clear();edges.clear();}
async function start(){
  const store=await openCampaign(),s=store.state,atlas=buildSprites();
  const clock=new FixedStep(),audio=new CathedralAudio(),penance=new Penance(),cloak=new Cloak();
  audio.setRelicsSacrificed(s.gates.filter(Boolean).length);
  const canvas=$("world"),dialog=document.querySelector("dialog");
  const showError=(msg)=>{$("failure").hidden=!msg;$("failure").textContent=msg;};
  const renderer=new Renderer(canvas,atlas,(ready,msg)=>{flush();clock.reset();showError(ready?"":msg||"Restoring the cathedral’s graphics…");});
  const texture=document.createElement("canvas");texture.width=texture.height=atlas.side;
  texture.getContext("2d").putImageData(new ImageData(atlas.diffuse,atlas.side,atlas.side),0,0);
  const note=message=>{$("notice").textContent=message;noticeUntil=performance.now()+4000;};
  const cue=name=>audio.play(name);
  const p=new Player(s,cue,note);
  let loc,camera,boss=null,bossRewardSaving=false,saving=false,noticeUntil=0,previousHUD="",jumpHeld=false,soundRequested=false,titleOpen=true;
  const ui=new Overlay(dialog,save,()=>{flush();clock.reset();canvas.focus();});
  const speech=new Dialogue(ui,audio,reduced),inventory=new Inventory(ui,atlas,texture,p,reduced);
  const forge=new Forge(ui,atlas,texture,save);
  let lastFrame=0,ambient=0,cameraLift=0,frameSize="",elapsedTicks=s.elapsedTicks;
  let liftArrival=0;
  dialog.addEventListener("cancel",e=>{if(saving)e.preventDefault();});
  const blockInput=()=>titleOpen||saving||penance.active||liftArrival>0||!renderer.ready;
  function title(){
    const el=$("region");
    el.firstElementChild.nextElementSibling.textContent=loc.final?"Abyssal Sanctum":loc.hub?"The Narthex":WINGS[loc.wing];
    el.querySelector("p").textContent=loc.final?"The Hollow Saint":loc.hub?"Sunken Abbey":KEEPERS[loc.wing]+"’s threshold";
    $("place").textContent=loc.final?"Abyssal Sanctum":loc.hub?"The Narthex":WINGS[loc.wing];el.classList.remove("enter");void el.offsetWidth;el.classList.add("enter");
  }
  function enter(wing,spawn){
    loc=room(wing,s);boss=null;bossRewardSaving=false;
    const threshold=loc.final?(s.finalDefeated?DAIS:SANCTUM_REST):THRESHOLD;
    const checkpoint=loc.hub?400:s.atThreshold?threshold:ENTRY;
    p.place(spawn??checkpoint);
    p.sync();
    $("boss-banner").hidden=true;
    audio.setRoom(loc.hub);
    camera=Math.max(0,Math.min(loc.width-WORLD_WIDTH,p.x-WORLD_WIDTH/2));flush();title();
  }
  function bossTitle(encounter){
    const banner=$("boss-banner");
    banner.querySelector("h2").textContent=encounter.name;
    banner.querySelector("p").textContent=encounter.title;
    banner.hidden=false;banner.classList.remove("enter");void banner.offsetWidth;banner.classList.add("enter");
    banner.setAttribute("aria-label",encounter.name+", "+encounter.title);
    banner.onanimationend=()=>{banner.hidden=true;banner.classList.remove("enter");};
    cue("organ");
  }
  function close(){if(dialog.open)ui.close();}
  async function save(change,after,{checkpoint=false}={}){
    if(saving)return false;
    saving=true;dialog.inert=true;if(!checkpoint)flush();
    try{
      await store.commit(d=>{
        d.hp=p.hp;d.soul=p.soul;d.active=p.active;
        d.elapsedTicks=elapsedTicks;
        change(d);
      });
      p.sync();audio.setRelicsSacrificed(s.gates.filter(Boolean).length);if(after)after();return true;
    }catch(e){note(e.message);dialog.querySelector(".save-error")?.remove();
      if(dialog.open)ui.content.prepend(node("p",e.message,"save-error"));
      else {
        const el=ui.show("Campaign save interrupted");
        el.append(node("p",e.message));
        button(el,"Retry",()=>{close();save(change,after);});
        button(el,"Reload checkpoint",()=>window.location.reload());
      }
      return false;
    }finally{saving=false;dialog.inert=false;clock.reset();}
  }
  function useGate(wing,spawn=ENTRY){
    if(!canVisit(wing,s)){note("This gate is sealed.");return;}
    if(boss&&!boss.defeated){note("The arena will not open while its keeper is awake.");return;}
    const ridesLift=loc.final||wing===-2;
    save(d=>{d.wing=wing;d.atThreshold=false;},()=>{
      close();
      enter(wing,spawn);
      if(ridesLift){
        liftArrival=reduced.matches?0:42;
        cue("bell");
      }
    });
  }
  function openVerdict(){
    showVerdict(ui,s,(id,after)=>save(d=>recordVerdict(d,id),after),cue);
  }
  function talk(id,line){
    const conv=conversation(id,s),gone=id==="vespera"&&s.kills.length===7;
    const topics=conv.topics.map(([label,response])=>[label,()=>talk(id,response)]);
    if(id==="cassian")topics.push(["Open the forge",()=>forge.open(s)]);
    if(id==="roland"){
      for(const i of s.pages.filter(i=>!s.presented.includes(i)))topics.push(["Present "+LORE.pages[i][0],()=>save(d=>{
        if(!d.pages.includes(i)||d.presented.includes(i))throw new Error("This testimony is unavailable.");
        d.presented.push(i);
        if(d.presented.length===5)d.rolandRedeemed=true;
      },()=>talk(id,ROLAND_CONFESSION_RESPONSES[i]))]);
      if(s.rolandRedeemed&&!s.witness)topics.push(["Countersign the testimony",()=>save(d=>{d.witness=true;},()=>talk(id,ROLAND_WITNESS_LINE))]);
    }
    speech.open(id,gone?"The empty perch":NAMES[id],line??conv.arrival,topics,loc.sites.find(site=>site.id===id).x,gone,conv.speakerTitle);
  }
  function altar(){
    const wing=loc.wing,paid=s.gates[wing];
    const body=ui.show("The Boss Altar");
    if(paid){body.append(node("p",RELICS.find(r=>r.id===paid).name+" holds this gate open."));return;}
    body.append(node("p","Choose a Relic to open "+KEEPERS[wing]+"’s threshold."));
    RELICS.forEach((r,i)=>{
      if(!p.has(r.id))return;
      button(body,r.name,()=>{
        const el=ui.show("Impale "+r.name+"?");
        el.append(node("p","Permanently lose this gift. "+abilities[i]),node("p","HP cap "+caps(s).hp+" → "+(caps(s).hp-10)+" · Soul cap "+caps(s).soul+" → "+(caps(s).soul-10)+" · Power "+caps(s).power+" → "+(caps(s).power-2)));
        button(el,"Impale Relic",()=>save(d=>impale(d,wing,r.id),()=>{
          loc=room(wing,s);
          close();p.action=null;p.queue=null;p.effects=[];p.combo=0;
          penance.begin(loc.sites.find(site=>site.id==="altar").x,cue);
          note(r.name+" impaled.");
        }));
        button(el,"Step away",close);
      });
    });
  }
  function interact(){
    if(blockInput()||dialog.open)return;
    const site=stationAt(loc,p.x,p.feet);if(!site)return;
    if(boss&&!boss.defeated&&site.id==="return"){note("The arena will not open while its keeper is awake.");return;}
    if(NAMES[site.id]){talk(site.id);return;}
    switch(site.id){
      case "gate":useGate(site.i);break;
      case "return":useGate(-1,loc.final?520:780+loc.wing*60);break;
      case "abyss":useGate(-2);break;
      case "verdict":openVerdict();break;
      case "passage":
        if(s.passages.includes(site.passage)){useGate(site.wing,site.destination);break;}
        save(d=>{d.passages.push(site.passage);},()=>{
          loc=room(loc.wing,s);cue("clang");note("The passage opens from both sides.");
        });
        break;
      case "rest":
      case "font":
        save(d=>{
          d.hp=caps(d).hp;d.soul=caps(d).soul;
          d.atThreshold=site.id==="rest";
        },()=>{cue("bell");note("Restored at the font.");});
        break;
      case "ring":{
        const el=ui.show("Reliquary Ring");
        RELICS.forEach(r=>{const wing=s.gates.indexOf(r.id);el.append(node("p",r.name+" · "+(wing<0?"Worn":WINGS[wing]+(s.kills.includes(wing)?" · Keeper fallen":" · Gate open"))));});break;
      }
      case "page":{
        const i=site.i,el=ui.show("Fallen Paladin Confession");card(el,LORE.pages[i]);
        button(el,"Keep the confession",()=>save(d=>{if(!d.pages.includes(i))d.pages.push(i);},()=>{loc=room(loc.wing,s);close();note("Confession added to the ledger.");}));break;
      }
      case "altar":altar();break;
      case "trial":{
        if(loc.final){
          if(!boss&&!s.finalDefeated)boss=createFinalBoss(loc.arena,cue);
          break;
        }
        if(s.kills.includes(loc.wing)){note("The keeper’s memory is in your ledger.");return;}
        if(!s.gates[loc.wing]){note("Make an offering at the altar to wake the guardian.");return;}
        if(boss)return;
        boss=createSinBoss(loc.wing,loc.arena,cue);
        note(KEEPERS[loc.wing]+" answers the paid gate.");break;
      }
    }
    flush();
  }
  function bossStep(){
    if(!boss)return;
    if(boss.defeated){
      if(bossRewardSaving)return;
      bossRewardSaving=true;
      const wing=loc.wing,isFinal=loc.final;
      save(d=>{
        d.wing=isFinal?-2:-1;
        d.atThreshold=isFinal;
        if(p.hp<=0){d.deaths++;d.hp=caps(d).hp;d.soul=caps(d).soul;}
        if(isFinal)d.finalDefeated=true;
        else if(!d.kills.includes(wing))d.kills.push(wing);
      },()=>{
        boss=null;enter(isFinal?-2:-1,isFinal?DAIS:400);
        cue("bell");
        if(isFinal)openVerdict();
        else note(LORE.memories[wing][0]+" acquired. You return to the Narthex.");
      }).then(ok=>{if(!ok)bossRewardSaving=false;});
      return;
    }
    advanceEncounter(boss,p,()=>note("The stolen Soul returns to you."));
    if(boss.consumeTitle())bossTitle(boss);

  }
  function help(){
    const el=ui.show("Controls"),dl=node("dl");el.append(dl);
    for(const [k,v] of [["← → / A D","Move"],["Space","Jump · press again with Wings"],["J + direction","Strike · aim down in the air to pogo"],["K / Q","Weapon technique / swap slots"],["Shift / U","Dash / parry"],["C / M","Censer nail art / Lantern miracle"],["Hold L","Focus and heal"],["E / I / Esc","Interact / inventory / close"]])dl.append(node("dt",k),node("dd",v));
    el.append(node("p","The seven wing arches stand east of the Reliquary Ring. Return to Cassian in the west to spend a keeper’s Remembrance."));
  }
  function icon(canvas,id){
    const c=canvas.getContext("2d"),r=atlas.regions[id];c.clearRect(0,0,canvas.width,canvas.height);c.imageSmoothingEnabled=false;
    c.drawImage(texture,r.x,r.y,r.w,r.h,0,0,canvas.width,canvas.height);
  }
  function hud(){
    const cap=caps(s),state=[p.hp,p.soul,cap.hp,cap.soul,p.weapon,s.gates.join(",")].join("/");
    if(previousHUD===state)return;
    previousHUD=state;
    const pips=$("pips");pips.replaceChildren();
    for(let n=0;n<cap.hp;n+=10){
      const pip=node("i",undefined,"pip");
      const fill=Math.min(1,Math.max(0,(p.hp-n)/Math.min(10,cap.hp-n)))*100;
      pip.style.background="linear-gradient(to top,#d5b897 "+fill+"%,#342f38 "+fill+"%)";
      pips.append(pip);
    }
    const meter=(el,v,max)=>{el.setAttribute("aria-valuemin","0");el.setAttribute("aria-valuenow",v);el.setAttribute("aria-valuemax",max);el.title=v+" / "+max;};
    meter(pips,p.hp,cap.hp);meter($("soul"),p.soul,cap.soul);
    $("soul").firstChild.style.width=(p.soul/cap.soul*100)+"%";
    icon($("blade"),"weapon"+p.weapon);$("blade").setAttribute("aria-label",WEAPONS[p.weapon].name);
    const worn=7-s.gates.filter(Boolean).length;
    icon($("crest"),worn?"crest":"mitre");
    $("crest").style.filter="saturate("+(worn/7)+")";
    $("crest").parentNode.title=worn+" Relics worn";
  }
  function framePosition(){
    const v=renderer.viewport;if(!v)return;
    const dpr=window.devicePixelRatio||1;
    const dimensions=[v.x,v.y,v.w,v.h,dpr].join(",");
    if(dimensions===frameSize)return;
    frameSize=dimensions;
    const style=document.documentElement.style;
    for(const [name,value] of [["left",v.x],["top",v.y],["width",v.w],["height",v.h]])style.setProperty("--scene-"+name,value/dpr+"px");
  }
  async function fullscreen(){
    try{
      if(document.fullscreenElement)await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    }catch{note("Fullscreen is unavailable in this window.");}
  }
  $("fullscreen").onclick=fullscreen;
  document.addEventListener("fullscreenchange",()=>{
    const active=Boolean(document.fullscreenElement);
    $("fullscreen").setAttribute("aria-pressed",String(active));
    $("fullscreen").title=active?"Exit fullscreen (F)":"Fullscreen (F)";
    frameSize="";renderer.resize();framePosition();
  });
  function tick(){
    elapsedTicks++;
    if(liftArrival){liftArrival--;return;}
    if(penance.active){penance.step();p.tick++;return;}
    const move=Number(held.has("ArrowRight")||held.has("KeyD"))-Number(held.has("ArrowLeft")||held.has("KeyA"));
    const jump=held.has("Space"),active=p.active;
    p.step({move,jump:edges.has("Space"),release:(jumpHeld||edges.has("Space"))&&!jump,up:held.has("ArrowUp")||held.has("KeyW"),
      down:held.has("ArrowDown")||held.has("KeyS"),focus:held.has("KeyL"),command:bindings[[...edges].reverse().find(code=>bindings[code])]},loc,boss);
    jumpHeld=jump;edges.clear();bossStep();
    if(saving)return;
    if(p.hp<=0){
      save(d=>{d.deaths++;d.hp=caps(d).hp;d.soul=caps(d).soul;},()=>{
        enter(s.wing);note("You wake at the last font.");
      });
      return;
    }
    if(active!==p.active)save(()=>{});
    else if(!s.ending&&elapsedTicks-s.elapsedTicks>=600)save(()=>{},undefined,{checkpoint:true});
    cloak.step(p.x-2*p.b.facing,p.feet-12,p.b.facing,p.tick,7-s.gates.filter(Boolean).length);

  }
  function frame(time){
    if(renderer.ready&&!document.hidden){
      const dt=Math.min(50,Math.max(0,time-lastFrame));lastFrame=time;
      if(dialog.open||saving||titleOpen)clock.reset();
      else{
        if(p.hitStopMs>0)p.hitStopMs=Math.max(0,p.hitStopMs-dt);
        clock.advance(time,()=>{if(!saving&&!dialog.open&&p.hitStopMs<=0)tick();});
      }
      ambient+=dt*.06;
      const aim=speech.active?speech.x-222:p.x-WORLD_WIDTH/2;
      const ease=reduced.matches?1:1-Math.exp(-dt/(speech.active?265:135));
      camera+=(Math.max(0,Math.min(loc.width-WORLD_WIDTH,aim))-camera)*ease;
      cameraLift+=((speech.active?54:0)-cameraLift)*ease;
      paintRoom(renderer,loc,p,cloak,camera,penance,boss,reduced.matches,ambient,cameraLift);
      $("lift-fade").style.opacity=String(Math.min(1,liftArrival/32));
      framePosition();hud();speech.update(dt);inventory.draw(time);
      const site=stationAt(loc,p.x,p.feet),prompt=$("interact");
      prompt.hidden=!site||blockInput()||dialog.open||Boolean(boss&&!boss.defeated&&["trial","return"].includes(site.id));
      if(site)prompt.textContent="E  ·  "+site.label;
      if(time>noticeUntil)$("notice").textContent="";
    }
    requestAnimationFrame(frame);
  }
  function soundLabel(){$("sound").textContent=audio.muted?"♫":"♪";$("sound").title=audio.muted?"Enable sound":"Mute sound";$("sound").setAttribute("aria-label",$("sound").title);}
  function wakeSound(){if(!soundRequested){soundRequested=true;audio.enable().then(soundLabel).catch(()=>note("Audio is unavailable."));}}
  $("sound").onclick=async()=>{soundRequested=true;if(audio.muted)await audio.enable().catch(()=>note("Audio is unavailable."));else audio.setMuted(true);soundLabel();};
  $("help").onclick=()=>{if(!blockInput())help();};
  $("bag").onclick=()=>{if(!blockInput())inventory.open();};
  $("interact").onclick=()=>{wakeSound();interact();};
  canvas.onpointerdown=()=>{if(titleOpen)return;canvas.focus();wakeSound();};
  window.addEventListener("keydown",e=>{
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    if(titleOpen)return;
    if(e.code==="KeyF"&&!e.repeat){e.preventDefault();fullscreen();return;}
    if(dialog.open){
      if(e.code==="Escape"){e.preventDefault();if(!saving&&!e.repeat)close();return;}
      if(saving)return;
      if(!e.repeat&&e.code==="KeyI"&&inventory.active){e.preventDefault();close();return;}
      if(speech.key(e)||inventory.key(e)||forge.key(e))e.preventDefault();
      return;
    }
    if(blockInput())return;
    if(["Space","Enter"].includes(e.code)&&e.target instanceof HTMLButtonElement)return;
    if(e.code==="Tab")return;
    wakeSound();
    if(e.code==="KeyI"||e.code==="KeyE"||e.code==="Escape"){
      e.preventDefault();if(e.repeat)return;
      if(e.code==="KeyI")inventory.open();else if(e.code==="KeyE")interact();else help();flush();return;
    }
    if(e.code.startsWith("Arrow")||e.code==="Space")e.preventDefault();
    if(!e.repeat)edges.add(e.code);held.add(e.code);
  });
  window.addEventListener("keyup",e=>held.delete(e.code));
  window.addEventListener("blur",()=>{flush();clock.reset();});
  document.addEventListener("visibilitychange",()=>{flush();clock.reset();audio.setPaused(document.hidden);});
  window.addEventListener("pagehide",()=>{
    if(!saving&&!s.ending&&elapsedTicks>s.elapsedTicks)save(()=>{},undefined,{checkpoint:true});
  });
function openTitle(){
    const sacrificed=s.gates.filter(Boolean).length,kills=s.kills.length+(s.finalDefeated?1:0);
    const hasSave=s.revision>0||kills>0||sacrificed>0||s.pages.length>0||s.elapsedTicks>0||Boolean(s.ending);
    const title=new TitleScreen({
      root:$("title-screen"),audio,reduced:reduced.matches,isDemo:CONFIG.IS_DEMO,hasSave,
      stats:{kills,sacrificed,total:8},onWake:wakeSound,onToggleMute:()=>$("sound").click(),
      onContinue:()=>{title.close();titleOpen=false;flush();clock.reset();canvas.focus();if(s.ending)openVerdict();},
      onNew:()=>startNew(title),
    });
    title.open();
  }
  async function startNew(title){
    await save(d=>{const rev=d.revision;Object.assign(d,newCampaign());d.revision=rev;},()=>{
      elapsedTicks=0;previousHUD="";jumpHeld=false;
      p.place(400);p.hp=caps(s).hp;p.soul=caps(s).soul;p.active=s.active;p.sync();
      enter(s.wing);title.close();titleOpen=false;flush();clock.reset();canvas.focus();
      note("A new descent begins.");
    });
  }
  enter(s.wing);soundLabel();
  openTitle();
  requestAnimationFrame(frame);
 }
start().catch(e=>{const el=$("failure");el.hidden=false;el.textContent="Could not open the courtyard. "+e.message;console.error(e);});
