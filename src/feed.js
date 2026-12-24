// Scrolling. With a mouse or trackpad the page glides after the hand and the reel moves in the same frame, so the two never separate.
// On touch screens scrolling is left entirely to the browser and the reel is docked inside the page.
export function createFeed(feed,reel,onActive,layers){
const reels=[...feed.querySelectorAll('.reel')],last=reels.length-1,calm=matchMedia('(prefers-reduced-motion: reduce)'),touch=matchMedia('(pointer: coarse)').matches;
let active=0,posted=false,slots=[],vh=0,tops=[],ends=[],shown=[],leap=false,dock=-1;
if(touch){feed.classList.add('native');layers.forEach(l=>feed.prepend(l))}
function measure(){vh=feed.clientHeight;tops=reels.map(r=>r.offsetTop);ends=reels.map((r,i)=>{const over=r.offsetHeight-vh;return tops[i]+(over>8?over:0)});
 const f=feed.getBoundingClientRect(),st=feed.scrollTop,left=touch?0:f.left;reel.bounds(touch?f.width:innerWidth,touch?vh:innerHeight);
 slots=reels.map((r,i)=>{if(!i)return {x:left,y:0,w:f.width,h:vh,r:0,full:true};const s=r.querySelector('[data-slot]');if(!s)return null;const b=s.getBoundingClientRect();return {x:b.left-f.left+left,y:b.top-f.top+st,w:b.width,h:b.height,r:18}});shown=[];dock=-1}
const place=(i,st)=>{const s=slots[i];if(!s||(reels[i].id==='post'&&posted))return null;return s.full?s:{...s,y:s.y-(leap?tops[i]:Math.max(tops[i],Math.min(ends[i],st)))}};
function backdrop(a,b,m){
 const st=feed.scrollTop;if(shown[0]===a&&shown[1]===b&&shown[2]===m&&shown[3]===st)return;shown=[a,b,m,st];
 let p=place(a,st),q=a===b?p:place(b,st);const d=b>a?vh:-vh;
 if(!p&&q)p={...q,y:q.y+d};if(!q&&p)q={...p,y:p.y-d};
 reel.draw(p,q,m);
 // While the opening photo shrinks, the words on either side of it take turns.
 const near=!leap&&a===0&&b===1;copyA.style.opacity=near?Math.max(0,1-m*2.4):1;copyB.style.opacity=near?Math.max(0,(m-.6)/.4):1;
}
// Touch: the reel only changes place once its old one is off screen. A still of the same picture waits in every frame.
function park(st,i){
 const see=n=>n>=0&&slots[n]&&tops[n]+reels[n].offsetHeight>st&&slots[n].y<st+vh;
 if(dock>=0&&see(dock)&&!(reels[dock].id==='post'&&posted))return;
 const to=[i,i+1,i-1].find(n=>see(n)&&!(reels[n].id==='post'&&posted))??-1;if(to===dock&&dock>=0)return;dock=to;
 if(to<0)return reel.draw(null,null,0);
 layers.forEach(l=>l.style.top=tops[to]+'px');const s={...slots[to],y:slots[to].y-tops[to]};reel.draw(s,s,0);
}
const copyA=feed.querySelector('#home'),copyB=feed.querySelector('#upload .copy');
// A screen's contents arrive once, as it comes into view.
const seen=i=>reels[i]?.classList.add('seen');
function setActive(now){
 if(now===active&&reels[now].classList.contains('on'))return;
 seen(now);reels[active].classList.remove('on');active=now;reels[now].classList.add('on');onActive(reels[now].id);
 clearTimeout(setActive.t);setActive.t=setTimeout(()=>history.replaceState(null,'','#'+reels[now].id),250);
}
const at=st=>{let i=0;while(i<last&&st>=tops[i+1]-1)i++;return i};
function frame(){
 ticking=false;if(leap)return;
 const st=feed.scrollTop,i=at(st),gap=i<last?tops[i+1]-ends[i]:1,m=i<last?Math.max(0,Math.min(1,(st-ends[i])/gap)):0,k=m<.002?0:m>.998?1:m;
 if(touch)park(st,k>.5?i+1:i);else k===1?backdrop(i+1,i+1,0):k?backdrop(i,i+1,k):backdrop(i,i,0);
 if(k>.12)seen(i+1);setActive(k>.5?i+1:i);
}
let ticking=false;
feed.addEventListener('scroll',()=>{if(!ticking&&!raf){ticking=true;requestAnimationFrame(frame)}},{passive:true});

// The glide: a critically damped spring towards one target. New input moves the target and keeps the current speed.
let aim=null,pos=0,vel=0,stamp=0,raf=0,queued=null,w=16;
function rest(){cancelAnimationFrame(raf);raf=0;vel=0;aim=null}
function step(now){
 const dt=Math.min(.034,Math.max(.001,(now-stamp)/1000));stamp=now;
 const d=pos-aim,c=vel+w*d,x=Math.exp(-w*dt);pos=aim+(d+c*dt)*x;vel=(vel-w*c*dt)*x;
 const end=Math.abs(pos-aim)<.4&&Math.abs(vel)<12;feed.scrollTop=end?aim:pos;frame();
 if(end&&!loose)return rest();raf=requestAnimationFrame(step);
}
function glide(y,speed){aim=Math.max(0,Math.min(ends[last],y));w=speed;if(raf)return;pos=feed.scrollTop;vel=0;stamp=performance.now()-16;raf=requestAnimationFrame(step)}
function go(x,now){
 const i=typeof x==='number'?Math.max(0,Math.min(last,x)):reels.findIndex(r=>r.id===x);if(i<0)return;
 if(leap){queued=i;return}
 measure();loose=false;
 if(now||calm.matches){rest();feed.scrollTop=tops[i];return frame()}
 if(touch||Math.abs(i-(aim===null?active:at(aim+1)))>1)return i===active?feed.scrollTo({top:tops[i],behavior:'smooth'}):jump(i);
 glide(tops[i],11);
}
// Far away screens: cross-fade straight there rather than rushing past everything in between.
async function jump(i){
 rest();leap=true;const from=active,dir=i>from?1:-1,t0=performance.now(),D=620;
 if(!touch){const run=n=>{const t=Math.min(1,(n-t0)/D);if(t<1){backdrop(from,i,t);return requestAnimationFrame(run)}land()};requestAnimationFrame(run)}
 const land=()=>{leap=false;frame();if(queued!==null){const q=queued;queued=null;if(q!==i)go(q)}};
 const out=feed.animate([{opacity:1,transform:'none'},{opacity:0,transform:`translateY(${-dir*40}px)`}],{duration:170,easing:'ease-out',fill:'forwards'});
 await out.finished.catch(()=>{});
 feed.scrollTop=tops[i];setActive(i);if(touch)land();
 feed.animate([{opacity:0,transform:`translateY(${dir*60}px)`},{opacity:1,transform:'none'}],{duration:450,easing:'cubic-bezier(.16,1,.3,1)'});out.cancel();
}
const next=d=>go((aim===null?active:at(aim+1))+d);

// One push can travel through a tall screen but never past the start of the next one, and never stops halfway between two.
let loose=false,seenAt=0,size=0,peak=0,way=0,low=0,high=0,done=false,timer;
function settle(){
 clearTimeout(timer);loose=false;done=true;if(aim===null)return;
 const i=at(aim),a=ends[i],b=i<last?tops[i+1]:a;if(aim<=a||aim>=b)return;
 const f=(aim-a)/(b-a);glide(way>0?(f>.06?b:a):(f<.94?a:b),11);
}
feed.addEventListener('wheel',e=>{
 if(e.ctrlKey||Math.abs(e.deltaX)>Math.abs(e.deltaY)||!e.deltaY)return;
 const dir=Math.sign(e.deltaY);
 for(let n=e.target;n&&n!==feed;n=n.parentElement)if(n.scrollHeight>n.clientHeight+2&&/auto|scroll/.test(getComputedStyle(n).overflowY)&&(dir>0?n.scrollTop+n.clientHeight<n.scrollHeight-1:n.scrollTop>1))return;
 e.preventDefault();if(leap)return;
 const now=performance.now(),dy=e.deltaY*(e.deltaMode===1?18:e.deltaMode===2?vh:1),abs=Math.abs(dy),fresh=now-seenAt>130||dir!==way||abs>size*1.7+6;
 seenAt=now;size=abs;peak=fresh?abs:Math.max(peak,abs);
 if(fresh){const y=aim??feed.scrollTop,i=at(y+1);way=dir;done=false;low=y>tops[i]+1?tops[i]:i?ends[i-1]:0;high=i<last?tops[i+1]:ends[last]}
 if(done)return;
 loose=true;glide(Math.max(low,Math.min(high,(aim??feed.scrollTop)+dy)),calm.matches?60:18);
 clearTimeout(timer);const i=at(aim);
 // The tail of a trackpad swipe is weak and long. Finish the move in one go instead of creeping along with it.
 if(aim===low||aim===high||(abs<14&&abs<peak*.4&&aim>ends[i]+2))settle();else timer=setTimeout(settle,110);
},{passive:false});
const onKey=e=>{if(e.defaultPrevented||document.querySelector('dialog[open],[popover]:not([popover=manual]):popover-open')||e.target.closest?.('[role=radiogroup],[role=tablist],[role=radio],[role=tab],[role=slider],nav,svg')||e.metaKey||e.ctrlKey||e.altKey||/^(INPUT|TEXTAREA)$/.test(e.target.tagName))return;
 const s={ArrowDown:1,PageDown:1,ArrowUp:-1,PageUp:-1}[e.key];if(!s)return;e.preventDefault();
 const y=aim??feed.scrollTop,i=at(y+1);loose=false;
 if(s>0?y<ends[i]-4:y>tops[i]+4)glide(s>0?Math.min(ends[i],y+vh*.6):Math.max(tops[i],y-vh*.6),calm.matches?60:12);else next(s)};
addEventListener('keydown',onKey);

const watch=new ResizeObserver(()=>{const i=active,off=feed.scrollTop-(tops[i]??0);measure();if(aim===null&&!leap&&Math.abs(off)<4)feed.scrollTop=tops[i];frame()});
[feed,...reels].forEach(x=>watch.observe(x));
const start=location.hash.slice(1);measure();frame();if(reels.some(r=>r.id===start))go(start,true);
return {go,next,posted(v){if(posted!==v){posted=v;measure();frame()}},
 destroy(){watch.disconnect();removeEventListener('keydown',onKey);cancelAnimationFrame(raf)}};
}
