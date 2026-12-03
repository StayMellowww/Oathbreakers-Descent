import { CONFIG } from "../config.js";
import { RELICS } from "../game/armory.js";
import { available, canVisit } from "../game/hub.js";
import { REGIONS } from "../game/levels/regions.js";

const passageIds = new Set(REGIONS.map(({passage}, wing) => [wing,passage].sort((a,b)=>a-b).join("-")));
const counter = value => Number.isSafeInteger(value) && value>=0;

const key = CONFIG.IS_DEMO ? "demo" : "campaign";
export function newCampaign() {
  return {version:1,revision:0,gates:Array(7).fill(null),kills:[],spent:{},pages:[],presented:[],
    rolandRedeemed:false,witness:false,finalDefeated:false,slots:[0,null],active:0,wing:-1,healthUnit:"mask",hp:CONFIG.masksByLoss[0],soul:100,
    atThreshold:false,passages:[],offeringOrder:[],elapsedTicks:0,deaths:0,legacyTotals:false,ending:null};
}
export function owned(s,id) { return id===0 || (Number.isInteger(id)&&id>=1&&id<=7&&s.spent[id-1]==="weapon"); }
export function caps(s) {
  const loss=s.gates.filter(Boolean).length, embers=Object.values(s.spent).filter(v=>v==="ember").length;
  return {hp:CONFIG.masksByLoss[loss],soul:100-loss*10+2*embers,power:20-loss*2};
}
function validate(s) {
  if(s&&s.version===1&&s.rolandRedeemed===undefined)
    s.rolandRedeemed=Array.isArray(s.presented)&&s.presented.length===5;
  if(s&&s.version===1&&s.finalDefeated===undefined)s.finalDefeated=false;
  if(s?.version===1){
    if(s.legacyTotals===undefined)s.legacyTotals=s.elapsedTicks===undefined&&s.revision>0;
    for(const [field,initial] of Object.entries({atThreshold:false,passages:[],offeringOrder:[],elapsedTicks:0,deaths:0,ending:null})){
      if(s[field]===undefined)s[field]=initial;
    }
  }
  const gateIds=s.gates.filter(Boolean);
  const allowed=new Set(RELICS.map(r=>r.id));
  const unique=a=>Array.isArray(a)&&new Set(a).size===a.length;
  const pages=a=>unique(a)&&a.every(i=>Number.isInteger(i)&&i>=0&&i<5);
  if(s.version!==1||s.gates.length!==7||!unique(gateIds)||gateIds.some(id=>!allowed.has(id))||
    s.gates.some((v,i)=>v!==null&&(!available(i)||!allowed.has(v)))||
    !unique(s.kills)||s.kills.some(i=>!available(i)||!s.gates[i])||
    Object.entries(s.spent).some(([i,v])=>!s.kills.includes(Number(i))||!["ember","weapon"].includes(v))||
    !pages(s.pages)||!pages(s.presented)||s.presented.some(i=>!s.pages.includes(i))||
    typeof s.rolandRedeemed!=="boolean"||s.rolandRedeemed!==(s.presented.length===5)||
    typeof s.finalDefeated!=="boolean"||(s.finalDefeated&&s.kills.length!==7)||
    (s.witness&&(!s.rolandRedeemed||s.presented.length!==5))||
    s.slots.length!==2||!s.slots.every(i=>i===null||owned(s,i))||s.slots[0]===s.slots[1]||
    ![0,1].includes(s.active)||!owned(s,s.slots[s.active])||!canVisit(s.wing,s)||
    typeof s.atThreshold!=="boolean"||(s.atThreshold&&s.wing===-1)||
    !unique(s.passages)||s.passages.some(id=>!passageIds.has(id)||CONFIG.IS_DEMO)||
    !unique(s.offeringOrder)||s.offeringOrder.some(id=>!gateIds.includes(id))||
    !counter(s.elapsedTicks)||!counter(s.deaths)||typeof s.legacyTotals!=="boolean"||
    (s.ending!==null&&(!s.finalDefeated||!["A","B"].includes(s.ending.id)||(s.ending.id==="B"&&!s.rolandRedeemed)||
      !counter(s.ending.ticks)||s.ending.ticks>s.elapsedTicks||!counter(s.ending.deaths)||s.ending.deaths>s.deaths||
      !unique(s.ending.forged)||s.ending.forged.some(id=>!id||!owned(s,id))))||
    !Number.isInteger(s.revision)||s.revision<0||!Number.isFinite(s.hp)||!Number.isFinite(s.soul))
    throw new Error("The campaign record could not be validated.");
  const c=caps(s);
  if(s.healthUnit===undefined){
    const oldCap=100-10*gateIds.length+2*Object.values(s.spent).filter(v=>v==="ember").length;
    s.hp=Math.ceil(s.hp*c.hp/oldCap);
    s.healthUnit="mask";
  }
  if(s.healthUnit!=="mask"||!Number.isInteger(s.hp))throw new Error("Invalid Mask health.");
  s.hp=Math.max(1,Math.min(c.hp,s.hp));s.soul=Math.max(0,Math.min(c.soul,s.soul));
  return s;
}
function desktopBridge() {
  if (typeof window !== "undefined" && window.__OATH_DESKTOP__?.isDesktop) return window.__OATH_DESKTOP__;
  return null;
}
async function openDesktop(bridge) {
  const read = async () => validate((await bridge.saveGet(key)) ?? newCampaign());
  const state = await read();
  return { state, async commit(change) {
    const current = await read();
    if (current.revision !== state.revision) throw new Error("Another window saved this campaign. Reload to continue.");
    const next = structuredClone(current);
    change(next);
    validate(next);
    next.revision++;
    await bridge.savePut(key + "-previous", current);
    await bridge.savePut(key, next);
    Object.assign(state, next);
    return state;
  } };
}
export async function openCampaign() {
  const bridge = desktopBridge();
  if (bridge) return openDesktop(bridge);
  const db=await new Promise((resolve,reject)=>{
    const req=indexedDB.open("oathbreakers-descent",1);
    req.onupgradeneeded=()=>req.result.createObjectStore("campaigns");
    req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);
  });
  const state=await new Promise((resolve,reject)=>{
    const req=db.transaction("campaigns").objectStore("campaigns").get(key);
    req.onsuccess=()=>{try{resolve(validate(req.result??newCampaign()));}catch(e){reject(e);}};
    req.onerror=()=>reject(req.error);
  });
  return {state,commit(change) {
    return new Promise((resolve,reject)=>{
      const tx=db.transaction("campaigns","readwrite"),store=tx.objectStore("campaigns"),read=store.get(key);
      let next, failure;
      read.onsuccess=()=>{
        try {
          const current=validate(read.result??newCampaign());
          if(current.revision!==state.revision)throw new Error("Another tab saved this campaign. Reload to continue.");
          next=structuredClone(current);change(next);validate(next);next.revision++;
          store.put(current,key+"-previous");store.put(next,key);
        }catch(e){failure=e;tx.abort();}
      };
      tx.oncomplete=()=>{Object.assign(state,next);resolve(state);};
      tx.onabort=()=>reject(failure??tx.error??new Error("Save interrupted. Try again."));
    });
  }};
}
