import {useEffect,useMemo,useRef,useState} from 'react';
import {flushSync} from 'react-dom';
import {Theme} from '@astryxdesign/core/theme';
import {LayerProvider} from '@astryxdesign/core/Layer';
import {AppShell} from '@astryxdesign/core/AppShell';
import {SideNav,SideNavHeading,SideNavItem,SideNavSection} from '@astryxdesign/core/SideNav';
import {HStack} from '@astryxdesign/core/HStack';
import {IconButton} from '@astryxdesign/core/IconButton';
import {useToast} from '@astryxdesign/core/Toast';
import {themes,defaultThemeSlug} from './astryx-themes';
import {createReel} from './reel.js';
import {createFeed} from './feed.js';
import {useYouTube} from './youtube.js';
import {CATS,caption,photo} from './data.js';
import {I} from './icons.jsx';
import {Glow,Marker} from './motion.jsx';
import {Home,Upload,Captions,Trends,Post} from './Create.jsx';
import {Results,Revenue,Next} from './Results.jsx';
import {YouTubeForm} from './YouTubeForm.jsx';

const NAV=[['upload','Upload'],['captions','Captions'],['trends','Trends'],['post','Post'],['stats','Results'],['revenue','Revenue'],['next','Next reel']];
const small=matchMedia('(max-width: 860px)'),calm=matchMedia('(prefers-reduced-motion: reduce)');
const link=(id,go)=>({href:'#'+id,onClick:e=>{e.preventDefault();go(id)}});

export function App(){
 const [mode,setMode]=useState(()=>document.documentElement.dataset.theme==='dark'?'dark':'light');
 useEffect(()=>{document.documentElement.dataset.theme=mode;document.querySelector('meta[name=theme-color]').content=mode==='dark'?'#131517':'#F6F7F7'},[mode]);
 // The new theme opens as a circle from the button that was pressed.
 const flip=e=>{
  const n=mode==='dark'?'light':'dark',set=()=>{flushSync(()=>setMode(n));document.documentElement.dataset.theme=n};try{localStorage.theme=n}catch{}
  if(!document.startViewTransition||calm.matches)return set();
  const b=e.currentTarget.getBoundingClientRect(),x=b.left+b.width/2,y=b.top+b.height/2,r=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y));
  document.startViewTransition(set).ready.then(()=>document.documentElement.animate({clipPath:[`circle(0 at ${x}px ${y}px)`,`circle(${r}px at ${x}px ${y}px)`]},{duration:620,easing:'cubic-bezier(.77,0,.175,1)',pseudoElement:'::view-transition-new(root)'})).catch(()=>{});
 };
 return <Theme theme={themes[defaultThemeSlug]} mode={mode}><LayerProvider><Studio mode={mode} flip={flip}/></LayerProvider></Theme>;
}

function Studio({mode,flip}){
 const showToast=useToast(),toast=body=>{showToast({body,uniqueID:'studio',autoHideDuration:3500})};
 const feedEl=useRef(),boxEl=useRef(),innerEl=useRef(),frontEl=useRef(),frontInner=useRef(),glowEl=useRef(),feed=useRef(),reel=useRef();
 const [active,setActive]=useState('home'),[phone,setPhone]=useState(small.matches);
 const [cat,setCatOnly]=useState('shoe'),[on,setOn]=useState(['yt','fb','tt','ig']),[plat,setPlat]=useState('ig'),[tone,setTone]=useState('trendy');
 const [edits,setEdits]=useState({}),[subs,setSubs]=useState({}),[subsOn,setSubsOn]=useState(true),[trend,setTrend]=useState('shoe'),[saved,setSaved]=useState(null);
 const [stat,setStat]=useState('all'),[posted,setPosted]=useState(false),[video,setVideo]=useState(null),[fileNote,setFileNote]=useState('Using a sample. Your video stays on this device.'),[asking,setAsking]=useState(false);
 const go=(id,now)=>feed.current?.go(id,now);
 const yt=useYouTube({toast,go});
 const ytOn=yt.on&&on.includes('yt');

 useEffect(()=>{
  reel.current=createReel(boxEl.current,innerEl.current,frontEl.current,frontInner.current,glowEl.current);feed.current=createFeed(feedEl.current,reel.current,setActive,[frontEl.current,boxEl.current,glowEl.current]);
  const f=()=>setPhone(small.matches);small.addEventListener('change',f);return()=>{small.removeEventListener('change',f);feed.current.destroy()};
 },[]);
 useEffect(()=>{video?reel.current.video(video.url):reel.current.photo(cat,opened)},[video?.url,cat]);
 // The opening headline is set around the runner: one word on each side, or in the sky above on a phone.
 const split=cat==='shoe'&&!video;
 const opened=()=>{fit();document.getElementById('home').classList.add('lit')};
 const fit=()=>{const f=feedEl.current,h=document.getElementById('home'),w=f.clientWidth,v=f.clientHeight,b=reel.current.subject('shoe',w,v),wide=w>v,gap=(b.r-b.l)*.08;
  const size=wide?Math.min((b.l+gap-28)/2.5,(w-b.r-20)/3,v*.24):Math.min((w-40)/5.15,v*.12);
  for(const [k,x] of Object.entries({l:b.l+gap,m:b.r-b.l-gap*2,t:wide?b.t+(b.b-b.t)*.19:Math.max(66,b.t-size*1.8),f:size}))h.style.setProperty('--'+k,x+'px')};
 useEffect(()=>{const o=new ResizeObserver(()=>{if(split)fit()});o.observe(feedEl.current);return()=>o.disconnect()},[split]);
 useEffect(()=>{if(video)document.getElementById('home').classList.add('lit')},[video]);
 useEffect(()=>{reel.current.play(['home','upload','captions','post'].includes(active)&&!calm.matches)},[active,video]);
 useEffect(()=>{feed.current.posted(posted)},[posted]);
 useEffect(()=>{setStat(yt.on?'yt':'all')},[yt.on]);

 const setCat=k=>{setCatOnly(k);setTrend(k);if(!yt.busy)setPosted(false)};
 const useFile=f=>{
  if(!f)return;if(!f.type.startsWith('video/'))return setFileNote('That file is not a video. Choose an MP4, MOV or WebM.');
  if(video)URL.revokeObjectURL(video.url);
  const v={file:f,url:URL.createObjectURL(f),thumb:null};if(!yt.busy){setPosted(false);yt.forget()}
  reel.current.ready(thumb=>setVideo(x=>x?.url===v.url?{...x,thumb}:x),()=>{setVideo(null);setFileNote('This browser can’t play that video. Try an MP4.')});
  setVideo(v);setFileNote('Ready. It stays on this device until you post it.');
 };
 const text=(p,t=tone)=>edits[`${cat}-${p}-${t}`]??caption(cat,p,t);
 const s={split,go,toast,active,phone,cat,setCat,on,setOn:v=>{setOn(v);if(!yt.busy)setPosted(false)},plat,setPlat,tone,setTone,edits,setEdits,text,subs:subs[cat]??CATS[cat].subs,setSubs:v=>setSubs(x=>({...x,[cat]:v})),subsOn,setSubsOn,
  trend,setTrend,saved,setSaved,stat,setStat,posted,setPosted,video,useFile,fileNote,yt,ytOn,ask:()=>{
   if(yt.busy)return;if(!video){go('upload');return toast('Choose the video you want to post')}
   if(!yt.can.upload)return toast('Connect YouTube again and allow uploads.');setAsking(true)}};
 const at=active==='home'?0:NAV.findIndex(n=>n[0]===active)+1;
 const item=([id,label])=><SideNavItem key={id} label={label} icon={<I i={id}/>} isSelected={active===id} {...link(id,go)}/>;
 const theme=<IconButton variant="ghost" label={mode==='dark'?'Use light mode':'Use dark mode'} icon={<I i={mode==='dark'?'moon':'sun'}/>} onClick={flip}/>;
 const side=useMemo(()=>phone?['sideNav']:[],[phone]);
 return <>
  <AppShell variant="section" mobileNav={false} hiddenRegions={side} sideNav={
   <SideNav header={<SideNavHeading heading="Socials Handler" headingHref="#home"/>} footer={
     <HStack justify="between"><HStack gap={1}>
      <IconButton variant="ghost" label="Previous screen" icon={<I i="up"/>} isDisabled={at===0} onClick={()=>feed.current.next(-1)}/>
      <IconButton variant="ghost" label="Next screen" icon={<I i="down"/>} isDisabled={at===7} onClick={()=>feed.current.next(1)}/></HStack>{theme}</HStack>}>
    <SideNavSection title="Create">{NAV.slice(0,4).map(item)}</SideNavSection>
    <SideNavSection title="Measure">{NAV.slice(4).map(item)}</SideNavSection>
   </SideNav>}>
   <div id="glow" ref={glowEl} aria-hidden="true"><Glow src={video?video.thumb:photo(cat,'yt',true)}/></div>
   <div id="reel" ref={boxEl} aria-hidden="true"><div id="reelBox" ref={innerEl}/></div>
   <div id="front" ref={frontEl} aria-hidden="true" hidden={!split}><div id="frontBox" ref={frontInner}/></div>
   {phone&&<header className={'topbar'+(active==='home'?' over':'')}><a href="#home" onClick={link('home',go).onClick}>Socials Handler</a>{theme}</header>}
   <div id="feed" ref={feedEl}>
    <Home {...s}/><Upload {...s}/><Captions {...s}/><Trends {...s}/><Post {...s}/><Results {...s}/><Revenue {...s}/><Next {...s}/>
   </div>
   {phone&&<nav className="tabbar" aria-label="Main">{NAV.slice(0,6).map(([id,label])=><a key={id} {...link(id,go)} aria-current={active===id?'page':undefined}><I i={id}/>{label}</a>)}</nav>}
  </AppShell>
  <Marker active={active} phone={phone}/>
  <YouTubeForm isOpen={asking} close={()=>setAsking(false)} {...s} send={d=>{setAsking(false);setPosted(true);yt.upload(video.file,d)}}/>
 </>;
}
