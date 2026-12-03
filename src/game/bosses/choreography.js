const clamp = n => Math.min(1,Math.max(0,n));
const ease = n => n*n*(3-2*n);
const rushes = new Set(["dive","dive-afterimage","mirage","foreclose","exchange","gulp","borrow","sword-combo"]);
const heavy = new Set(["censer-slam","stamp","hook","hook-reversed","bell-swing","kneel","reap","ladle"]);
export function poseOf(b) {
  const attack=b.currentAttack?.id;
  const wind=b.state==="tell"?ease(clamp((b.age+1)/(b.attackTell*.74))):0;
  // The first contact commits immediately; persistent fields hold a quieter follow-through.
  let strike=0;
  if(b.state==="active"){
    const beat=attack==="sword-combo"?b.age%9:b.age;
    strike=.64+.36*Math.max(0,1-beat/10);
  }
  const recoil=b.state==="staggered"?1:b.state==="recovery"?1-ease(clamp(b.age/25)):0;
  const crouch=rushes.has(attack)?wind*.17:wind*.045;
  const lift=heavy.has(attack)?wind:wind*.58;
  const breath=Math.sin(b.clock*.07)*1.2;
  const lean=(strike*.11-wind*.10+recoil*.09)*b.bodyHeight;
  return {wind,strike,recoil,lift,lean, rush:rushes.has(attack),
    height:b.bodyHeight*(1-crouch-recoil*.10)+breath, attack};
}
// World-space joints are shared by the renderer and the descending blade.
export function jointsOf(b, x=b.x, air=b.airHeight, face=b.face) {
  const p=poseOf(b), foot=b.floor-air, h=p.height, w=b.bodyWidth;
  const shoulder={x:x+face*(w*.25+p.lean),y:foot-h*.71};
  const elbow={x:shoulder.x+face*w*(.22-.46*p.lift),y:shoulder.y+h*(.22-.44*p.lift)};
  const hand={x:elbow.x+face*w*(.24+.35*p.strike),y:elbow.y+h*(.08-.24*p.lift+.12*p.strike)};
  const tip={x:hand.x+face*w*.20,y:hand.y+h*(.28-.56*p.lift)};
  if (b.id==="wrath"&&p.strike&&p.attack==="censer-slam"){
    tip.x=b.attackData.targetX; tip.y=b.floor-10;
  }else if(b.id==="wrath"&&p.strike&&p.attack?.startsWith("hook")){
    tip.x=x+face*56*b.sx;tip.y=b.floor-20*b.sy;
  }else if(b.id==="sloth"&&p.attack==="bell-swing"&&p.strike){
    const shape=b.hazards[0]?.shape;
    if(shape?.kind==="box"){tip.x=shape.x+shape.w/2;tip.y=shape.y+shape.h/2;}
  }
  const bladeAngle=-1.10-p.wind*.93+p.strike*(1.3+Math.sin(b.age*.6)*.44)+p.recoil*.95;
  const bladeLength=b.id==="final"?65:37;
  if(b.id==="final"||b.id==="envy"){
    tip.x=hand.x+face*Math.cos(bladeAngle)*bladeLength*.72;
    tip.y=hand.y+Math.sin(bladeAngle)*bladeLength*.72;
  }
  return {p,foot,h,w,shoulder,elbow,hand,tip,bladeAngle,bladeLength};
}
// A damped chain in local space. Advancing once per combat tick keeps its motion
// identical on 60 Hz and high-refresh displays, including during hit-stop.
export function stepTrain(b) {
  const velocity=Math.max(-8,Math.min(8,b.x-b.previousX));
  b.previousX=b.x;
  let leader=b.face*(poseOf(b).lean*.22)-velocity;
  for(const joint of b.train){
    const old=joint.x;
    joint.x+=(joint.x-joint.old)*.70+(leader-joint.x)*.23;
    joint.old=old;
    leader=joint.x-b.face*3.5+Math.sin(b.clock*.09+joint.phase)*.7;
  }
}

