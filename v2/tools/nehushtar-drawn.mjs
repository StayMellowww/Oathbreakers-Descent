// Is everything of his that hurts also drawn? For each attack in phases 1-3, how much of the hit shapes his art covers.
const [{ Practice }, N, { drawNehushtarEffects }] = await Promise.all(["practice", "nehushtar", "nehushtar-fx"].map(f => import(`../src/game/${f}.js`)));
let ms=0,calls=0,maxN=0;
for(const [room,phase] of [['last-stage',1],['last-stage',2],['last-stage',3]]) for(const kind of N.ATTACKS){
 const g=new Practice(()=>{},room);const a=g.room.actors.find(m=>m.kind==='nehushtar');g.player.place(260,264);for(let i=0;i<130;i++){g.player.hp=8;g.player.invul=2;g.step({move:0})}
 a.phase=phase;a.spells=[];N.nehushtarStart(a,kind,g);a.state='cast';let tot=0,hit=0,worst=1,wt=0,bad=0;
 for(let t=0;t<340;t++){g.player.hp=8;g.player.invul=2;g.step({move:0});const hz=N.nehushtarHazards(a).filter(h=>h.kind===kind);if(!hz.length)continue;
  const W=640,H=360,buf=new Uint8Array(W*H);let n=0;const r=(x,y,w,h,c)=>{n++;if(![x,y,w,h].every(Number.isFinite))bad++;for(let j=Math.max(0,y);j<Math.min(H,y+h);j++)for(let i=Math.max(0,x);i<Math.min(W,x+w);i++)buf[(j|0)*W+(i|0)]=1};
  const s0=performance.now();drawNehushtarEffects(r,a,g.tick,0);ms+=performance.now()-s0;calls++;maxN=Math.max(maxN,n);
  let T=0,D=0;for(let y=0;y<336;y+=2)for(let x=2;x<638;x+=2){const inside=hz.some(({shape:s})=>{if(s.kind==='circle')return(x-s.x)**2+(y-s.y)**2<s.r**2;if(s.kind==='capsule'){if(y>263)return false;const vx=s.ex-s.x,vy=s.ey-s.y,q=Math.max(0,Math.min(1,((x-s.x)*vx+(y-s.y)*vy)/(vx*vx+vy*vy)));return Math.hypot(x-s.x-vx*q,y-s.y-vy*q)<s.r}return x>=s.x&&x<s.x+s.w&&y>=s.y&&y<s.y+s.h});if(inside){T++;D+=buf[y*W+x]}}
  tot+=T;hit+=D;if(T>4&&D/T<worst){worst=D/T;wt=t}}
 console.log(phase,kind,'covered',(hit/tot*100).toFixed(1)+'%','worst tick',(worst*100).toFixed(0)+'%','@'+wt,bad?'BAD '+bad:'')}
console.log('draw ms avg incl. raster',(ms/calls).toFixed(2),'most rects',maxN);
