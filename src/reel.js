// The one reel. A single photo or video that fills the opening screen, then shrinks into the frame each later screen leaves for it.
// Sample photos are two layers, scenery and athlete, so they move with real depth. A copy of the athlete sits in front of the opening headline.
import {SUBJECT} from './data.js';
const calm=matchMedia('(prefers-reduced-motion: reduce)'),fine=matchMedia('(hover: hover) and (pointer: fine)'),OUT='cubic-bezier(.16,1,.3,1)';
const load=async src=>{const i=new Image();i.alt='';i.src=src;await i.decode();return i};
export function createReel(box,inner,front,frontInner,glow){
let BW=innerWidth,BH=innerHeight;
let layer=null,W=1000,H=1500,last=null,settle,playing=false,moves=[],planes=null;
const mix=(a,b,t)=>a+(b-a)*t;
function crop(w,h,wide){const s=Math.max(w/W,h/H),spare=1-h/(H*s);return {s,dx:-(W*s-w)*.42,dy:-H*s*mix(spare*.62,Math.min(spare,.375),wide)}}
function draw(p,q,m){
 last=[p,q,m];
 if(!p){box.style.visibility=front.style.visibility=glow.style.visibility='hidden';return}
 const e=m*m*(3-2*m),x=mix(p.x,q.x,e),y=mix(p.y,q.y,e),w=mix(p.w,q.w,e),h=mix(p.h,q.h,e),r=mix(p.r,q.r,e),full=mix(+!!p.full,+!!q.full,e);
 if(y>BH||y+h<0){box.style.visibility=front.style.visibility=glow.style.visibility='hidden';return}
 box.style.visibility=glow.style.visibility='visible';
 // The picture lights the page around it.
 glow.style.transform=`translate3d(${x+w/2-80}px,${y+h/2-120}px,0) scale(${w*2.5/160},${h*1.6/240})`;glow.style.opacity=1-full;
 const clip=`inset(${y}px ${BW-x-w}px ${BH-y-h}px ${x}px round ${r}px)`;box.style.clipPath=clip;
 // Uniform scale only, so the picture never stretches. On a wide screen the crop starts just above the runner's head.
 const c=crop(w,h,w>h?full:0),move=`translate3d(${x+c.dx}px,${y+c.dy}px,0) scale(${c.s})`;
 inner.style.transform=move;
 const near=Math.max(0,1-(1-full)*4);
 front.style.visibility=near&&planes?'visible':'hidden';
 if(near&&planes){front.style.opacity=near;front.style.clipPath=clip;frontInner.style.transform=move;planes.shade.style.background=`linear-gradient(to top,rgb(8 12 16/.72),rgb(8 12 16/.12) 55%,transparent 75%) 0 ${-c.dy/c.s}px/100% ${h/c.s}px no-repeat`}
 // The browser redraws it sharply once it stops moving.
 if(m>0&&m<1){inner.style.willChange='transform';clearTimeout(settle);settle=setTimeout(()=>inner.style.willChange='',160)}
 box.style.setProperty('--full',full);
}
const again=()=>last&&draw(...last);
function size(w,h){W=1000;H=1000*h/w;for(const i of [inner,frontInner]){i.style.width=W+'px';i.style.height=H+'px'}again()}
// A new clip pushes the old one up and away, the way a feed does.
function show(el,w,h){
 const old=layer;layer=el;inner.append(el);size(w,h);
 if(!old)return;
 if(calm.matches){old.remove();return}
 const o={duration:620,easing:OUT,fill:'both'};
 old.animate({translate:['0 0','0 -100%']},o).finished.catch(()=>{}).then(()=>old.remove());
 el.animate({translate:['0 100%','0 0']},{...o,fill:'none'});
}
// Slow camera push: the scenery comes closer while the athlete holds. All layers share one clock.
function drift(list){moves=calm.matches?[]:list.map(([el,to,o])=>{el.style.transformOrigin=o;return el.animate({scale:['1.03',to]},{duration:15000,iterations:Infinity,direction:'alternate',easing:'ease-in-out'})});run()}
let clock=0;
function run(){for(const a of moves){if(playing){a.currentTime=clock;a.play()}else{clock=a.currentTime??clock;a.pause()}}}
// The pointer leans the scene a little; it eases after the hand and stops working when it has caught up.
let lead=1,tx=0,ty=0,cx=0,cy=0,raf=0;
function lean(){cx+=(tx-cx)*.07;cy+=(ty-cy)*.07;
 if(planes){planes.plate.style.translate=`${-cx*9*lead}px ${-cy*5*lead}px`;for(const c of [planes.cut,planes.copy])c.style.translate=`${cx*7*lead}px ${cy*2*lead}px`}
 raf=Math.abs(tx-cx)+Math.abs(ty-cy)>.004?requestAnimationFrame(lean):0}
addEventListener('pointermove',e=>{if(!planes||!playing||calm.matches||!fine.matches)return;tx=e.clientX/innerWidth*2-1;ty=e.clientY/innerHeight*2-1;raf||=requestAnimationFrame(lean)},{passive:true});
let token=0,done=null,fail=null;
return {draw,bounds(w,h){BW=w;BH=h},
 async photo(cat,opened){
  if(layer?.dataset.src===cat)return;const my=++token;let plate,cut;
  try{[plate,cut]=await Promise.all([load(`/photos/${cat}-0-plate.webp`),load(`/photos/${cat}-0-cut.webp`)])}catch{return}
  if(my!==token)return;
  const el=document.createElement('div'),copy=document.createElement('div'),face=cut.cloneNode(),shade=document.createElement('div'),b=SUBJECT[cat+'-0'],foot=`${(b[0]+b[2])*50}% ${b[3]*100}%`;
  el.dataset.src=cat;el.append(plate,cut);copy.append(face,shade);
  shade.style.maskImage=shade.style.webkitMaskImage=`url(${cut.src})`;shade.style.maskSize=shade.style.webkitMaskSize='100% 100%';
  frontInner.replaceChildren(copy);planes={plate,cut,copy,shade};
  show(el,plate.naturalWidth,plate.naturalHeight);
  // The open road can move a lot behind the runner. The tighter shots move only a little, so no edge shows.
  const road=cat==='shoe',mid=`${(b[0]+b[2])*50}% ${(b[1]+b[3])*50}%`;lead=road?1:.45;
  drift([[plate,road?'1.1':'1.055',road?`${(b[0]+b[2])*50}% ${b[1]*100}%`:mid],[cut,road?'1.05':'1.065',road?foot:mid],[copy,'1.05',foot]]);
  opened?.()},
 // Where the athlete stands on a screen of this size.
 subject(cat,w,h){const b=SUBJECT[cat+'-0'],c=crop(w,h,w>h?1:0);return {l:c.dx+b[0]*W*c.s,r:c.dx+b[2]*W*c.s,t:c.dy+b[1]*H*c.s,b:c.dy+b[3]*H*c.s}},
 video(src){if(layer?.dataset.src===src)return;const my=++token,v=document.createElement('video');Object.assign(v,{muted:true,loop:true,playsInline:true});v.dataset.src=src;
  v.onloadeddata=()=>{if(my!==token)return;planes=null;moves=[];frontInner.replaceChildren();show(v,v.videoWidth||9,v.videoHeight||16);if(playing)v.play().catch(()=>{});
   // Take the still once a frame is really on screen; before that the picture is black.
   let taken=false;const still=()=>{if(taken||my!==token)return;taken=true;const c=document.createElement('canvas'),k=Math.min(1,540/v.videoWidth);c.width=v.videoWidth*k;c.height=v.videoHeight*k;c.getContext('2d').drawImage(v,0,0,c.width,c.height);done?.(c.toDataURL('image/jpeg',.82))};
   v.requestVideoFrameCallback?.(still);setTimeout(still,1500)};
  v.ontimeupdate=()=>document.getElementById('playhead')?.style.setProperty('transform',`translateX(${v.currentTime/v.duration*100}%)`);
  v.onerror=()=>{if(my===token)fail?.()};v.src=src},
 ready(ok,no){done=ok;fail=no},
 play(on){if(playing===on)return;playing=on;run();const v=layer?.tagName==='VIDEO'?layer:null;if(v)on?v.play().catch(()=>{}):v.pause()}};
}
