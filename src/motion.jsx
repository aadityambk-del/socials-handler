// Small shared pieces of motion.
import {useEffect,useLayoutEffect,useRef,useState} from 'react';
import {VIEWS} from './data.js';
export const calm=matchMedia('(prefers-reduced-motion: reduce)');
const out=t=>1-(1-t)**4;
export function tween(ms,step){if(calm.matches){step(1);return()=>{}}let raf;const t0=performance.now(),f=n=>{const t=Math.min(1,Math.max(0,(n-t0)/ms));step(out(t));if(t<1)raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f);return()=>cancelAnimationFrame(raf)}

// Counts up the first time its screen is reached, then glides between values. Writes to the page directly, so nothing re-renders.
export function Count({value,format,go=true,ms=1100}){
 const el=useRef(),now=useRef(0);
 useLayoutEffect(()=>{if(!go){el.current.textContent=format(0);return}const from=now.current;return tween(from?500:ms,t=>{now.current=from+(value-from)*t;el.current.textContent=format(t===1?value:now.current)})},[value,go]);
 return <><span ref={el} aria-hidden="true"/><span className="sr">{format(value)}</span></>;
}
export function useTween(to){
 const [v,set]=useState(to),now=useRef(to),key=to.join();
 useEffect(()=>{const from=now.current;if(from.length!==to.length||from.join()===key){now.current=to;set(to);return}return tween(520,t=>{now.current=to.map((x,i)=>from[i]+(x-from[i])*t);set(now.current)})},[key]);
 return v.length===to.length?v:to;
}
// Draws the sample views of one platform as a small line.
export function Spark({p}){
 const v=VIEWS[p],a=Math.min(...v),b=Math.max(...v),d='M'+v.map((x,i)=>`${(i*72/13+2).toFixed(1)} ${(19-(x-a)/(b-a)*16).toFixed(1)}`).join('L');
 return <svg className="spark" viewBox="0 0 78 22" aria-hidden="true"><path d={d} pathLength="1"/><circle cx="74" cy={19-(v.at(-1)-a)/(b-a)*16} r="2.6"/></svg>;
}
// The running watch: time and distance keep going while the opening screen is in view.
export function Watch({on}){
 const time=useRef(),dist=useRef(),sec=useRef(1458);
 useEffect(()=>{if(!on||calm.matches)return;const t=setInterval(()=>{const s=++sec.current;time.current.textContent=`${s/60|0}:${String(s%60).padStart(2,'0')}`;dist.current.textContent=(s/330).toFixed(2)},1000);return()=>clearInterval(t)},[on]);
 const beat='M0 22 L14 20 26 23 38 15 50 17 62 9 74 14 88 12 100 18 112 11 126 13 138 5 152 9 166 7 180 13 194 8 208 10 220 6';
 return <div className="watch" aria-hidden="true"><svg viewBox="0 0 228 30"><path d={beat} pathLength="1"/><circle cx="220" cy="6" r="3.5"/><circle className="ping" cx="220" cy="6" r="3.5"/></svg>
  <p><b ref={time}>24:18</b><span>time</span></p><p><b ref={dist}>4.42</b><span>km</span></p><p><b>5:30</b><span>per km</span></p></div>;
}
// One marker slides between menu items, so the eye can follow where it went.
export function Marker({active,phone}){
 const el=useRef();
 useLayoutEffect(()=>{const put=()=>{const a=document.querySelector(`${phone?'.tabbar':'nav'} a[href="#${active}"]`),b=a?.getBoundingClientRect();const e=el.current;if(!b||!b.width||active==='home'){e.style.opacity=0;return}
   e.style.opacity=1;e.style.transform=phone?`translate(${b.left+b.width/2-14}px,${b.top-5}px)`:`translate(${b.left-8}px,${b.top+7}px)`;e.style.height=phone?'':b.height-14+'px'};
  put();const t=setTimeout(put,400);addEventListener('resize',put);return()=>{clearTimeout(t);removeEventListener('resize',put)}},[active,phone]);
 return <span ref={el} className={'marker'+(phone?' flat':'')} aria-hidden="true"/>;
}
// Saving an idea sends its picture to the menu item where it will be waiting.
export function fly(img,target){
 const a=img?.getBoundingClientRect(),b=target?.getBoundingClientRect();if(calm.matches||!a||!b?.width)return;
 const box=document.createElement('div'),pic=img.cloneNode();box.className='flying';Object.assign(box.style,{left:a.left+'px',top:a.top+'px',width:a.width+'px',height:a.height+'px'});box.append(pic);document.body.append(box);
 const x=b.left+18-a.left-a.width/2,y=b.top+b.height/2-a.top-a.height/2,o={duration:720,fill:'both'};
 pic.animate({transform:['none',`translateY(${y}px) scale(.08)`],opacity:[1,1,.2]},{...o,easing:'cubic-bezier(.5,0,.2,1)'});
 box.animate({transform:['none',`translateX(${x}px)`]},{...o,easing:'cubic-bezier(.77,0,.175,1)'}).finished.then(()=>{box.remove();target.animate({scale:[1,1.06,1]},{duration:320,easing:'cubic-bezier(.23,1,.32,1)'})},()=>box.remove());
}
// Camera focus: brackets travel from the whole picture to the athlete and lock on.
export function Focus({box,on}){
 const [r,setR]=useState(null),el=useRef();
 useLayoutEffect(()=>{const i=el.current.parentElement.querySelector('img'),put=()=>{if(!i.naturalWidth)return;const k=(i.naturalWidth/i.naturalHeight)/(9/16),wx=v=>k>1?v*k-(k-1)/2:v,wy=v=>k<1?v/k-(1/k-1)/2:v,c=(v,a,b)=>Math.max(a,Math.min(b,v))*100;setR([c(wx(box[0]),.07,.5),c(wy(box[1]),.1,.4),c(wx(box[2]),.5,.93),c(wy(box[3]),.5,.76)])};put();i.addEventListener('load',put);return()=>i.removeEventListener('load',put)},[box]);
 const sec=useRef();useEffect(()=>{if(!on)return;let s=0;sec.current.textContent='0:00';if(calm.matches)return;const t=setInterval(()=>{s++;sec.current.textContent=`0:${String(s%60).padStart(2,'0')}`},1000);return()=>clearInterval(t)},[on]);
 return <><span ref={el} className="af" aria-hidden="true" style={r?{left:r[0]+'%',top:r[1]+'%',width:r[2]-r[0]+'%',height:r[3]-r[1]+'%'}:{opacity:0}}><i/><i/><i/><i/></span><span className="rec" aria-hidden="true"><i/><span ref={sec}>0:00</span></span></>;
}
// Six stills read from the chosen video, one after another.
export function useStrip(url){
 const [pics,setPics]=useState([]);
 useEffect(()=>{setPics([]);if(!url)return;let live=true;const v=document.createElement('video');v.muted=true;v.preload='auto';v.playsInline=true;
  (async()=>{const when=(e,ms=4000)=>new Promise((ok,no)=>{v.addEventListener(e,ok,{once:true});setTimeout(no,ms)});
   const first=when('loadeddata');v.src=url;await first;const c=document.createElement('canvas'),k=96/v.videoWidth;c.width=96;c.height=Math.round(v.videoHeight*k);if(!Number.isFinite(v.duration))return;
   for(let i=0;i<6&&live;i++){const s=when('seeked');v.currentTime=v.duration*(i+.5)/6;await s;c.getContext('2d').drawImage(v,0,0,c.width,c.height);const p=c.toDataURL('image/jpeg',.7);if(live)setPics(x=>[...x,p])}
  })().catch(()=>{}).finally(()=>{v.removeAttribute('src');v.load()});return()=>{live=false}},[url]);
 return pics;
}
// The caption is written out in front of you the first time each topic is opened.
const written=new Set();
export function useWriting(text,id,on){
 const [n,setN]=useState(null),stop=useRef(()=>{});
 useEffect(()=>{if(!on||written.has(id)||calm.matches)return;written.add(id);const len=text.length;let raf;const t0=performance.now()+250,f=t=>{const k=Math.min(1,Math.max(0,(t-t0)/1100));if(k===1)return setN(null);setN(Math.floor(len*k));raf=requestAnimationFrame(f)};setN(0);raf=requestAnimationFrame(f);
  stop.current=()=>{cancelAnimationFrame(raf);setN(null)};return stop.current},[id,on]);
 return [n===null?text:text.slice(0,n),n!==null,()=>stop.current()];
}

// The light a picture throws on the page: the picture itself, shrunk to a few pixels and stretched back until only its colours are left.
const lit=new Map();
function light(src){
 if(!src)return Promise.resolve(null);if(lit.has(src))return lit.get(src);
 const p=(async()=>{const i=new Image();i.src=src;await i.decode();const pad=2;let c=document.createElement('canvas');c.width=10;c.height=14;let x=c.getContext('2d');x.drawImage(i,pad,pad,10-pad*2,14-pad*2);x.globalCompositeOperation='destination-over';x.drawImage(i,0,0,10,14);
  // Lift dark footage so it glows rather than casting a shadow.
  const px=x.getImageData(0,0,10,14),d=px.data;let top=1;for(let n=0;n<d.length;n+=4)top=Math.max(top,(d[n]+d[n+1]+d[n+2])/3);
  for(let n=0;n<d.length;n+=4){const m=(d[n]+d[n+1]+d[n+2])/3,k=(150+m/top*75)/Math.max(m,1);for(let j=0;j<3;j++)d[n+j]=Math.max(0,Math.min(255,(m+(d[n+j]-m)*1.5)*k))}x.putImageData(px,0,0);
  for(const [w,h] of [[24,34],[60,88],[160,240]]){const d=document.createElement('canvas');d.width=w;d.height=h;const y=d.getContext('2d');y.imageSmoothingQuality='high';y.drawImage(c,0,0,w,h);c=d;x=y}
  x.globalCompositeOperation='destination-in';x.scale(1,1.5);const g=x.createRadialGradient(80,80,12,80,80,80);for(let n=0;n<=10;n++)g.addColorStop(n/10,`rgba(0,0,0,${(Math.cos(n/10*Math.PI)+1)/2})`);x.fillStyle=g;x.fillRect(0,0,160,160);return c.toDataURL()})().catch(()=>null);
 if(!src.startsWith('data:'))lit.set(src,p);return p;
}
export function Glow({src,...rest}){
 const [list,set]=useState([]);
 useEffect(()=>{let live=true;light(src).then(u=>{if(live&&u)set(l=>[...l.slice(-1),{u,k:src}])});return()=>{live=false}},[src]);
 return list.map((x,i)=><img key={x.k} src={x.u} alt="" className={'glow'+(i<list.length-1?' old':'')} {...rest}/>);
}
// Photo buttons for choosing a topic.
export function Clips({value,set,names,srcOf,bare}){
 return <div className={'clips'+(bare?' bare':'')} role="group" aria-label="What is it about?">{Object.entries(names).map(([k,v])=><button type="button" key={k} aria-pressed={value===k} aria-label={v} title={bare?v:undefined} onClick={()=>set(k)}><img src={srcOf(k)} alt=""/>{!bare&&<span>{v}</span>}</button>)}</div>;
}
