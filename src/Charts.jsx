import {useEffect,useRef,useState} from 'react';
import {useTween} from './motion.jsx';
import {PLATS,kf,nf,sum,usd} from './data.js';
function useWidth(){const ref=useRef(),[w,set]=useState(0);useEffect(()=>{const o=new ResizeObserver(([e])=>set(Math.round(e.contentRect.width)));o.observe(ref.current);return()=>o.disconnect()},[]);return [ref,w]}
function useTall(share,min,max){const f=()=>Math.max(min,Math.min(max,innerHeight*share)),[h,set]=useState(f);useEffect(()=>{const r=()=>set(f());addEventListener('resize',r);return()=>removeEventListener('resize',r)},[]);return h}
function niceMax(m){if(!(m>0))return 1;const p=10**Math.floor(Math.log10(m));return [1,1.5,2,2.5,3,4,5,6,8,10].find(x=>x*p>=m)*p}
// Monotone curve: smooth, but never bends past the real values.
function curve(p){const n=p.length,s=[],m=[];for(let i=0;i<n-1;i++)s[i]=(p[i+1][1]-p[i][1])/(p[i+1][0]-p[i][0]);
 m[0]=s[0];m[n-1]=s[n-2];for(let i=1;i<n-1;i++)m[i]=s[i-1]*s[i]<=0?0:2*s[i-1]*s[i]/(s[i-1]+s[i]);
 return 'M'+p[0]+p.slice(1).map((q,i)=>{const a=p[i],h=(q[0]-a[0])/3;return `C${a[0]+h} ${a[1]+h*m[i]} ${q[0]-h} ${q[1]-h*m[i+1]} ${q[0]} ${q[1]}`}).join('')}
const Tip=({at,children})=>at?<div className="tip" style={{left:at[0],top:at[1]}}>{children}</div>:null;

export function LineChart({values,names,color}){
 const [ref,W]=useWidth(),H=useTall(.3,150,290),[cur,setCur]=useState(null),last=values.length-1,l=40,b=22,t=14,top=niceMax(Math.max(...values)),at_=useTween([...values,top]),max=at_.at(-1),X=i=>l+10+i*(W-l-24)/last,Y=v=>H-b-v/max*(H-b-t);
 const best=values.indexOf(Math.max(...values)),at=cur??best,path=W?curve(values.map((v,i)=>[X(i),Y(at_[i])])):'',clamp=i=>Math.max(0,Math.min(last,i));
 const move=e=>{const r=e.currentTarget.getBoundingClientRect();setCur(clamp(Math.round((e.clientX-r.left-l-10)/((W-l-24)/last))))};
 return <div className="chart" ref={ref} style={{height:H}}>{W>0&&<svg width={W} height={H} role="img" tabIndex={0} aria-label={`Views per day. Peak ${nf(values[best])} on ${names[best]}. Use the left and right arrow keys to read each day.`}
  onPointerMove={move} onPointerDown={move} onPointerLeave={()=>setCur(null)} onBlur={()=>setCur(null)} onKeyDown={e=>{const s={ArrowLeft:-1,ArrowRight:1}[e.key];if(s){e.preventDefault();setCur(clamp(at+s))}}}>
  <defs><linearGradient id="area" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={color} stopOpacity=".22"/><stop offset="1" stopColor={color} stopOpacity="0"/></linearGradient></defs>
  {[0,.5,1].map(f=><g key={f}><line className="grid" x1={l} x2={W} y1={Y(max*f)} y2={Y(max*f)}/><text x={l-8} y={Y(max*f)+4} textAnchor="end">{kf(Math.round(max*f))}</text></g>)}
  {[...new Set([0,Math.round(last/3),Math.round(last*2/3),last])].map(i=><text key={i} x={X(i)} y={H-4} textAnchor={i===last?'end':'middle'}>{names[i]}</text>)}
  <g className="wipe"><path d={`${path}L${X(last)} ${Y(0)}L${X(0)} ${Y(0)}Z`} fill="url(#area)"/><path d={path} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round"/></g>
  {cur!==null&&<line className="grid" x1={X(at)} x2={X(at)} y1={t} y2={Y(0)}/>}
  {cur===null&&<circle className="ping" cx={X(at)} cy={Y(at_[at])} r="5" fill={color}/>}<circle cx={X(at)} cy={Y(at_[at])} r="5" fill={color} className="pt"/></svg>}
  <Tip at={cur!==null&&[Math.max(50,Math.min(W-50,X(at))),Y(values[at])]}>{names[at]}<br/>{nf(values[at])} views</Tip></div>;
}
export function RevenueChart({ks,months,rev}){
 const [ref,W]=useWidth(),H=useTall(.36,180,330),[cur,setCur]=useState(null),tot=months.map((_,i)=>sum(ks.map(k=>rev[k][i]))),l=42,b=22,t=20,max=niceMax(Math.max(...tot)),bw=24,step=(W-l)/months.length,Y=v=>H-b-v/max*(H-b-t);
 return <div className="chart" ref={ref} style={{height:H}}>{W>0&&<svg width={W} height={H} role="img" aria-label={'Monthly ad revenue: '+months.map((m,i)=>m+' '+usd(tot[i])).join(', ')}>
  {[0,.5,1].map(f=><g key={f}><line className="grid" x1={l} x2={W} y1={Y(max*f)} y2={Y(max*f)}/><text x={l-8} y={Y(max*f)+4} textAnchor="end">{usd(max*f)}</text></g>)}
  {months.map((m,i)=>{let a=0;const x=l+step*(i+.5)-bw/2;return <g key={i}><g className="col" data-dim={cur!==null&&cur!==i||undefined} style={{'--n':i,'--y0':Y(0)+'px'}}>{ks.map((k,n)=>{const y1=Y(a),y0=Y(a+=rev[k][i]),h=Math.max(1,y1-y0-(n?2:0)),c=Math.min(4,h);
    return n===ks.length-1?<path key={k} d={`M${x} ${y0+h}V${y0+c}q0-${c} 4-${c}h${bw-8}q4 0 4 ${c}V${y0+h}z`} fill={`var(--${k})`}/>:<rect key={k} x={x} y={y0} width={bw} height={h} fill={`var(--${k})`}/>})}</g>
   <text x={x+bw/2} y={H-4} textAnchor="middle">{m}</text>{i===months.length-1&&<text className="strong" x={x+bw/2} y={Y(tot[i])-7} textAnchor="middle">{usd(tot[i])}</text>}
   <rect x={l+step*i} y="0" width={step} height={H} fill="transparent" onPointerMove={()=>setCur(i)} onPointerDown={()=>setCur(i)} onPointerLeave={()=>setCur(null)}/></g>})}</svg>}
  <Tip at={cur!==null&&[Math.max(60,Math.min(W-60,l+step*(cur+.5))),Y(tot[cur])]}>{cur!==null&&<>{months[cur]}: {usd(tot[cur])}{ks.length>1&&ks.map(k=><span key={k}><br/>{PLATS[k]} {usd(rev[k][cur])}</span>)}</>}</Tip></div>;
}
