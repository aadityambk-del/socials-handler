// The one reel. A single photo or video that fills the opening screen, then shrinks into the frame each later screen leaves for it.
{
const box=document.getElementById('reel'),inner=document.getElementById('reelBox');
let layer=null,W=1000,H=1500,last=null,settle,playing=false;
const mix=(a,b,t)=>a+(b-a)*t;
function draw(p,q,m){
 last=[p,q,m];
 if(!p){box.style.visibility='hidden';return}
 const e=m*m*(3-2*m),x=mix(p.x,q.x,e),y=mix(p.y,q.y,e),w=mix(p.w,q.w,e),h=mix(p.h,q.h,e),r=mix(p.r,q.r,e),full=mix(+!!p.full,+!!q.full,e);
 if(y>innerHeight||y+h<0){box.style.visibility='hidden';return}
 box.style.visibility='visible';
 box.style.clipPath=`inset(${y}px ${innerWidth-x-w}px ${innerHeight-y-h}px ${x}px round ${r}px)`;
 // Uniform scale only, so the picture never stretches. On a wide screen the crop starts just above the runner's head.
 const wide=w>h?full:0,s=Math.max(w/W,h/H),spare=1-h/(H*s),top=mix(spare*.62,Math.min(spare,.375),wide);
 inner.style.transform=`translate3d(${x-(W*s-w)*.42}px,${y-H*s*top}px,0) scale(${s})`;
 // The browser redraws it sharply once it stops moving.
 if(m>0&&m<1){inner.style.willChange='transform';clearTimeout(settle);settle=setTimeout(()=>inner.style.willChange='',160)}
 box.style.setProperty('--full',full);
}
const again=()=>last&&draw(...last);
function size(w,h){W=1000;H=1000*h/w;inner.style.width=W+'px';inner.style.height=H+'px';again()}
function show(el,w,h){
 const old=layer;layer=el;inner.append(el);size(w,h);
 if(old)el.animate([{opacity:0},{opacity:1}],{duration:380,easing:'ease-out'}).finished.catch(()=>{}).then(()=>old.remove());
}
let token=0,done=null,fail=null;
window.Reel={draw,
 async photo(src){if(layer?.dataset.src===src)return;const my=++token,i=new Image();i.alt='';i.dataset.src=src;i.src=src;try{await i.decode()}catch{return}if(my===token)show(i,i.naturalWidth,i.naturalHeight)},
 video(src){if(layer?.dataset.src===src)return;const my=++token,v=document.createElement('video');Object.assign(v,{muted:true,loop:true,playsInline:true});v.dataset.src=src;
  v.onloadeddata=()=>{if(my!==token)return;show(v,v.videoWidth||9,v.videoHeight||16);if(playing)v.play().catch(()=>{});
   const c=document.createElement('canvas'),k=Math.min(1,540/v.videoWidth);c.width=v.videoWidth*k;c.height=v.videoHeight*k;c.getContext('2d').drawImage(v,0,0,c.width,c.height);done?.(c.toDataURL('image/jpeg',.82))};
  v.onerror=()=>{if(my===token)fail?.()};v.src=src},
 ready(ok,no){done=ok;fail=no},
 play(on){playing=on;const v=layer?.tagName==='VIDEO'?layer:null;if(v)on?v.play().catch(()=>{}):v.pause()}};
}
