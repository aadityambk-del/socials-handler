// Running and gym gear behind the feed. Pre-drawn pictures, so nothing is redrawn while the page is still.
{
const calm=matchMedia('(prefers-reduced-motion: reduce)'),FRAMES=40,COLS=8,CELL=360;
// Where each object rests on each reel: x and y from -1 to 1, radius as a share of the short side.
const wide={
 shoe:  [[-.33,-.8,.12],[1.02,.56,.17],[.12,-.86,.15],[-1.04,-.98,.15],[-.8,.5,.13],[-.9,-.92,.2],[.12,.62,.08],[.1,.62,.13]],
 bell:  [[1.3,1.3,.1],[-.96,-.72,.2],[1.02,.58,.13],[1.02,-.95,.16],[.84,.42,.12],[1.2,1,.12],[-1,-.8,.17],[-.98,-1.1,.17]],
 dumb:  [[-1.02,-.98,.17],[0,-.82,.11],[-1.02,.42,.11],[1.03,.5,.1],[-.62,-.82,.13],[1.02,.52,.11],[.97,-.84,.16],[1,.52,.14]],
 watch:[[.03,.72,.05],[-.03,.72,.07],[.02,.7,.07],[-.42,1.02,.06],[.68,-.78,.08],[-.05,-.78,.07],[-.06,-.7,.07],[.86,-.7,.1]]};
const slim={
 shoe:  [[.42,.275,.075],[1.06,1.02,.2],[1.08,1.02,.18],[1.08,1,.15],[-1.5,1,.15],[1,.98,.16],[1.04,.98,.15],[1.05,.92,.16]],
 bell:  [[1.6,1.3,.1],[-1,-.42,.2],[-1.05,-.45,.19],[-1.5,-1,.1],[.86,-.7,.1],[-1.5,-1,.1],[-1.5,-1,.1],[-1.02,-.5,.2]],
 dumb:  [[-1.4,.9,.1],[1,-.5,.17],[1.02,-.4,.16],[1.5,0,.1],[-.86,-.72,.12],[1.5,0,.1],[1.5,0,.1],[1,-.6,.18]],
 watch:[[.74,.3,.04],[1.3,.4,.06],[1.3,.5,.06],[1.3,.7,.06],[1.35,.6,.07],[1.4,.4,.05],[1.4,.4,.05],[1.3,.3,.07]]};
const box=document.getElementById('gear'),BASE=400;
const gear=Object.keys(wide).map(k=>{
 const el=document.createElement('div'),bob=document.createElement('div'),img=new Image(),cv=document.createElement('canvas');
 el.className='gear '+k;img.src=`gear/${k}.webp`;img.alt='';cv.width=cv.height=CELL;bob.append(img,cv);el.append(bob);box.append(el);
 return {k,el,bob,img,cv,x:cv.getContext('2d'),shown:0,sheet:null}});
// Spin frames load after the page is up. Until then the gear glides without spinning.
const loadSpins=()=>gear.forEach(async g=>{try{const i=new Image();i.src=`gear/${g.k}-spin.webp`;await i.decode();g.sheet=await createImageBitmap(i)}catch{}});
document.readyState==='complete'?setTimeout(loadSpins,200):addEventListener('load',()=>setTimeout(loadSpins,200));
let W=innerWidth,H=innerHeight;
function draw(a=0,b=0,m=0){
 const set=W<=860&&W<H?slim:wide,still=calm.matches,e=still?Math.round(m):m*m*(3-2*m),n=still?0:Math.round(m*FRAMES)%FRAMES;
 for(const g of gear){const p=set[g.k][a],q=set[g.k][b],mix=j=>p[j]+(q[j]-p[j])*e;
  g.el.style.transform=`translate3d(${W/2*(1+mix(0))-BASE/2}px,${H/2*(1-mix(1))-BASE/2}px,0) scale(${mix(2)*Math.min(W,H)*2.36/BASE})`;
  const f=g.sheet?n:0;if(f===g.shown)continue;
  if(f){g.x.clearRect(0,0,CELL,CELL);g.x.drawImage(g.sheet,f%COLS*CELL,(f/COLS|0)*CELL,CELL,CELL,0,0,CELL,CELL)}
  if(!f!==!g.shown){g.cv.style.opacity=f?1:0;g.img.style.opacity=f?0:1}
  g.shown=f}}
window.drawGear=draw;
window.kickGear=()=>{if(!calm.matches)gear.forEach((g,i)=>g.bob.animate([{transform:'none'},{transform:`translateY(-34%) rotate(${i%2?-24:24}deg)`,easing:'ease-in-out'},{transform:'none'}],{duration:900,delay:i*50,easing:'cubic-bezier(.2,.8,.3,1)'}))};
addEventListener('resize',()=>{W=innerWidth;H=innerHeight});
draw();
}
