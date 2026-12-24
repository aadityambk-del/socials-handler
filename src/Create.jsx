import {useEffect,useRef,useState} from 'react';
import {Heading} from '@astryxdesign/core/Heading';
import {Text} from '@astryxdesign/core/Text';
import {Button} from '@astryxdesign/core/Button';
import {HStack} from '@astryxdesign/core/HStack';
import {VStack} from '@astryxdesign/core/VStack';
import {SegmentedControl,SegmentedControlItem} from '@astryxdesign/core/SegmentedControl';
import {TabList,Tab} from '@astryxdesign/core/TabList';
import {TextArea} from '@astryxdesign/core/TextArea';
import {TextInput} from '@astryxdesign/core/TextInput';
import {Switch} from '@astryxdesign/core/Switch';
import {Popover} from '@astryxdesign/core/Popover';
import {Link} from '@astryxdesign/core/Link';
import {YouTubeBar} from './YouTubeForm.jsx';
import {CATS,LIKES,LIMIT,PLATS,TONES,nf,photo} from './data.js';
import {I} from './icons.jsx';
import {Clips,Spark,Watch,calm,fly,useStrip,useWriting} from './motion.jsx';

export const Title=({children})=><Heading level={2} type="display-2" textWrap="balance">{children}</Heading>;
export const Pic=({c,p='yt',small=true})=><img src={photo(c,p,small)} alt="" decoding="async"/>;
export const Pick=({label,value,set,options,size='md',icons})=><div className="pick"><SegmentedControl label={label} value={value} onChange={set} size={size}>{Object.entries(options).map(([k,v])=><SegmentedControlItem key={k} value={k} label={v} icon={icons&&PLATS[k]?<I i={k} size="sm"/>:undefined}/>)}</SegmentedControl></div>;
const names=Object.fromEntries(Object.entries(CATS).map(([k,v])=>[k,v.name]));
// What the reel looks like inside a feed: actions on the side, name and caption below.
export const FeedView=({p,text,likes})=><div className="ui" aria-hidden="true"><span className="rail"><I i="heart"/><small>{likes}</small><I i="captions"/><I i="post"/></span><span className="by"><I i={p} size="sm"/><b>yourhandle</b></span><span className="line">{text}</span></div>;

const Words=({n,a,b})=><span className="ln"><span className="w"><i style={{'--n':n}}>{a}</i></span> <span className="w"><i style={{'--n':n+1}}>{b}</i></span></span>;
// A still of the reel that waits in its place on touch screens.
const Still=({cat,video})=><img className="still" src={video?.thumb??photo(cat,'yt')} alt="" decoding="async"/>;
export const Home=({go,split,active,phone,cat,setCat,video})=><section className="reel" id="home" data-split={split||undefined}><Still cat={cat} video={video}/>{split&&!phone&&<Watch on={active==='home'}/>}<div className="copy">
 <h1><Words n={0} a="One" b="video."/><Words n={2} a="Every" b="feed."/></h1>
 <p>Film your run or gym session once. Get captions for each platform, post it everywhere, and see what to make next.</p>
 {!video&&<Clips bare value={cat} set={setCat} names={names} srcOf={k=>photo(k,'yt',true)}/>}
 <Button size="lg" variant="primary" label="Upload a video" onClick={()=>go('upload')}/></div></section>;

export function Upload({cat,setCat,on,setOn,go,useFile,video,fileNote,yt}){
 const [over,setOver]=useState(false),strip=useStrip(video?.url);
 return <section className="reel" id="upload"><div className="copy">
  <Title>Add your video</Title>
  <VStack gap={2}><Text type="label">What is it about?</Text><Clips value={cat} set={setCat} names={names} srcOf={k=>photo(k,'yt',true)}/></VStack>
  <VStack gap={2}><Text type="label">Where should it go?</Text><div className="dests" role="group" aria-label="Where should it go?">{Object.entries(PLATS).map(([k,v])=>{const is=on.includes(k);return <button type="button" key={k} aria-pressed={is} style={{'--c':`var(--${k})`}} onClick={()=>setOn(is?on.filter(x=>x!==k):[...on,k])}><I i={k}/><span>{v}</span><i className="tog"/></button>})}</div></VStack>
  <HStack gap={3} align="center" wrap="wrap"><Button size="lg" variant="primary" label="Write my captions" onClick={()=>go('captions')}/><YouTubeBar yt={yt}/></HStack></div>
  <div className="stage"><label className={'frame drop'+(over?' over':'')} data-slot onDragOver={e=>{e.preventDefault();setOver(true)}} onDragLeave={()=>setOver(false)} onDrop={e=>{e.preventDefault();setOver(false);useFile(e.dataTransfer.files[0])}}>
    <Still cat={cat} video={video}/><input type="file" id="file" accept="video/*" aria-label="Choose a video" onChange={e=>useFile(e.target.files[0])}/>{video&&<span className="strip" aria-hidden="true">{strip.map((p,i)=><img key={i} src={p} alt=""/>)}{strip.length===6&&<span id="playhead"/>}</span>}<span className="dropbar"><I i="upload"/><span>{video?.file.name??'Choose a video or drop it here'}</span></span></label>
   <div className="foot" role="status"><Text type="supporting">{fileNote}</Text></div></div></section>;
}

export function Captions(s){
 const {cat,plat,tone,text,edits,setEdits,subs,setSubs,subsOn,setSubsOn,active}=s,key=`${cat}-${plat}-${tone}`,full=text(plat),[value,writing,stopWriting]=useWriting(full,cat,active==='captions'&&!(key in edits)),count=[...value].length,area=useRef();
 const [n,setN]=useState(0),[editing,setEditing]=useState(false),[look,setLook]=useState('box'),[low,setLow]=useState(66),[held,setHeld]=useState(false),still=editing||held;
 const clampLow=v=>Math.max(8,Math.min(74,v)),grab=e=>{if(e.pointerType==='touch'||e.button)return;const el=e.currentTarget,h=el.parentElement.clientHeight,y0=e.clientY,a=low;let v=a;el.setPointerCapture(e.pointerId);setHeld(true);
  const move=x=>{if(x.pointerId!==e.pointerId)return;v=clampLow(a+(x.clientY-y0)/h*100);el.style.top=v+'%'},up=()=>{el.removeEventListener('pointermove',move);el.removeEventListener('pointerup',up);el.removeEventListener('pointercancel',up);setLow(v);setHeld(false)};
  el.addEventListener('pointermove',move);el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up)};
 useEffect(()=>{if(active!=='captions'||still||calm.matches)return;const t=setInterval(()=>setN(x=>x+1),1900);return()=>clearInterval(t)},[active,still]);
  useEffect(()=>{if(!calm.matches)area.current?.animate({opacity:[.25,1]},{duration:200,easing:'ease'})},[plat,tone]);
 const copy=async()=>{try{await navigator.clipboard.writeText(full);s.toast('Caption copied')}catch{area.current?.select();s.toast('Press Ctrl or Cmd + C to copy')}};
 const undo=()=>setEdits(e=>{const x={...e};delete x[key];return x});
 return <section className="reel" id="captions"><div className="copy">
  <Title>Captions for each platform</Title>
  <TabList value={plat} onChange={s.setPlat} hasDivider size={s.phone?'sm':'lg'} className="full">{Object.entries(PLATS).map(([k,v])=><Tab key={k} value={k} label={v} icon={s.phone?undefined:<I i={k} size="sm"/>}/>)}</TabList>
  <Pick label="Caption style" value={tone} set={s.setTone} options={TONES}/>
  <TextArea ref={area} label="Caption" isLabelHidden rows={8} width="100%" value={value} onFocus={stopWriting} onChange={v=>setEdits(e=>({...e,[key]:v}))} status={count>LIMIT[plat]?{type:'error',message:`Shorten this by ${nf(count-LIMIT[plat])} characters.`}:undefined}/>
  <HStack justify="between" align="center" wrap="wrap" width="100%"><Text type="supporting">{nf(count)} of {nf(LIMIT[plat])} characters</Text>
   <HStack gap={1}><Button variant="ghost" label="Undo my edits" isDisabled={!(key in edits)} onClick={undo}/><Button label="Copy caption" onClick={copy}/></HStack></HStack>
  <Button size="lg" variant="primary" label="See what’s trending" onClick={()=>s.go('trends')}/></div>
  <div className="stage"><div className="frame" data-slot><Still cat={cat} video={s.video}/><span className={'story'+(still||active!=='captions'?' held':'')} aria-hidden="true">{subs.map((_,i)=><i key={i+'-'+n} className={i<n%4?'done':i===n%4?'now':''}/>)}</span>{subsOn&&<span className={`sub ${look}${held?' held':''}`} style={{top:low+'%'}} role="slider" tabIndex={0} aria-label="Subtitle height" aria-orientation="vertical" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round((74-low)/.66)} title="Drag to move" onPointerDown={grab} onClick={e=>{if(e.nativeEvent.pointerType==='touch')setLow(low>53?40:low>27?14:66)}} onKeyDown={e=>{const d={ArrowUp:-4,ArrowDown:4}[e.key];if(d){e.preventDefault();setLow(clampLow(low+d))}}}><span className="say4" key={n}><i>{(subs[n%4]||'\u2026').split(' ').map((w,i,a)=><b key={i} style={{'--n':i,'--c':a.length}}>{w} </b>)}</i></span></span>}<FeedView key={plat} p={plat} text={value.split('\n')[0]} likes={LIKES[cat]}/></div>
   <div className="foot"><Switch label="Subtitles" value={subsOn} onChange={setSubsOn}/>
    <span className="looks" role="group" aria-label="Subtitle style">{Object.entries({box:'Boxed',bold:'Bold',pop:'Highlighted'}).map(([k,v])=><button type="button" key={k} className={k} aria-label={v} title={v} aria-pressed={look===k} onClick={()=>setLook(k)}>Aa</button>)}</span>
    <Popover label="Edit subtitles" placement="above" alignment="end" width={300} padding={4} onOpenChange={setEditing} content={<VStack gap={3}>{subs.map((t,i)=><TextInput key={i} label={`Subtitle ${i+1}`} value={t} onChange={v=>{setN(i);setSubs(subs.map((x,j)=>j===i?v:x))}}/>)}</VStack>}><Button variant="ghost" label="Edit subtitles"/></Popover></div></div></section>;
}

export function Trends({trend,setTrend,saved,setSaved,phone}){
 const [open,setOpen]=useState(0),swipe=useNarrow();
 const t=CATS[trend].trends;
 return <section className="reel stack" id="trends"><div className="bar"><Title>What’s trending</Title><Pick label="Category" value={trend} set={setTrend} options={names}/></div>
  <div className="deck" key={trend}>{Object.keys(PLATS).map((p,n)=>{const on=saved?.cat===trend&&saved.plat===p;const wide=swipe||open===n;return <article className={'trend'+(wide?' open':'')} key={p} style={{'--n':n}} onPointerEnter={e=>e.pointerType==='mouse'&&setOpen(n)}>
   <div className="shot"><Pic c={trend} p={p}/></div>{!wide&&<button type="button" className="peek" aria-label={`Show idea: ${t[p][0]}`} onClick={()=>setOpen(n)}/>}
   <span className="badge"><I i={p} size="sm"/><span>{PLATS[p]}</span></span><div className="info" inert={!wide}><Spark p={p}/>
   <Heading level={3}>{t[p][0]}</Heading><p>{t[p][1]}</p>
   <Button variant={on?'primary':'secondary'} label={on?'Saved':'Save idea'} aria-label={`Save idea: ${t[p][0]}`} aria-pressed={on} icon={on?<I i="check"/>:undefined} onClick={e=>{if(!on)fly(e.currentTarget.closest('.trend').querySelector('img'),document.querySelector('a[href="#next"]'));setSaved(on?null:{cat:trend,plat:p})}}/></div></article>})}</div>
  <Text type="supporting">Sample trends, with sample views for the last 14 days. Save an idea to plan your next reel around it.</Text></section>;
}

const slim=matchMedia('(max-width: 559px)');
function useNarrow(){const [v,set]=useState(slim.matches);useEffect(()=>{const f=()=>set(slim.matches);slim.addEventListener('change',f);return()=>slim.removeEventListener('change',f)},[]);return v}

const SEEN={private:'Only you can see it.',unlisted:'Anyone with the link can see it.',public:'Everyone can see it.'};
export function Post({on,posted,setPosted,go,cat,video,text,yt,ytOn,ask,phone}){
 const list=Object.keys(PLATS).filter(k=>on.includes(k)),cols=phone&&list.length>1?2:list.length||1,rows=Math.ceil(list.length/cols),j=ytOn?yt.job:null;
 let title='Ready to post',label=`Post to ${list.length===1?'1 feed':list.length+' feeds'}`,note='Each feed gets its own caption.',act=()=>setPosted(true);
 if(!list.length){label='Choose platforms';note='No platforms are selected yet.';act=()=>go('upload')}
 else if(!posted&&ytOn){label=video?'Post to YouTube':'Choose a video';note=video?'YouTube is live. Other platforms are still a demo.':'YouTube is connected. Add a real video to post it.';act=ask}
 else if(posted){
  title='Posted';label='See results';note='Demo only: nothing was really posted.';act=()=>go('stats');
  if(j?.error){title='Not posted yet';label='Try again';note=j.error;act=ask}
  else if(j?.done){title='Posted to YouTube';note=<><Link href={'https://www.youtube.com/watch?v='+encodeURIComponent(j.done.videoId)} target="_blank" rel="noopener" hasUnderline>Open your video</Link> {SEEN[j.done.privacy]} YouTube may take a few minutes to process it.</>}
  else if(j){title='Uploading';label=`Uploading ${j.pct}%`;note='Keep this page open until the upload finishes.'}
 }
 const state=p=>p==='yt'&&j?(j.error?'Not posted':j.done?'On YouTube':`Uploading ${j.pct}%`):ytOn?'Demo only':'Posted';
 return <section className="reel stack" id="post"><div className="bar"><VStack gap={1}><Title>{title}</Title><Text type="supporting" role="status">{note}</Text></VStack><Button size="lg" variant="primary" label={label} isLoading={ytOn&&yt.busy} onClick={act}>{ytOn&&yt.busy?`Uploading ${j?.pct??0}%`:undefined}</Button></div>
  <div className={'launch'+(posted?' gone':'')+(video?'':' fan')} style={{'--cols':phone?2:4}}><div className="fly core" aria-hidden="true"><div className="frame" data-slot><Still cat={cat} video={video}/></div><div className="meta"/></div>
   <div id="fly" aria-hidden={!posted} style={{gridTemplateColumns:`repeat(${cols},var(--w))`}}>{list.map((p,n)=>{const last=cols===2&&list.length%2&&n===list.length-1;return <div key={p} className={'fly'+(last?' last':'')} style={{'--n':n,'--turn':[0,-9,9,16][n]+'deg','--slide':[0,-26,26,44][n]+'%',zIndex:4-n,'--x':last?0:(cols-1)/2-n%cols,'--y':(rows-1)/2-Math.floor(n/cols)}}>
    <div className="frame solid">{video?.thumb?<img src={video.thumb} alt=""/>:<Pic c={cat}/>}<span className="tag"><I i={p} size="sm"/></span>{posted&&(p==='yt'&&j&&!j.done?<span className="load"><i style={{transform:`scaleX(${(j.pct??0)/100})`}}/></span>:<svg className="tick" viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="27" pathLength="1"/><path d="m19 31 8 8 15-17" pathLength="1"/></svg>)}</div>
    <div className="meta"><HStack gap={2} align="center"><I i={p} size="sm"/><Text weight="semibold">{PLATS[p]}</Text></HStack><Text type="supporting" display="block" maxLines={1} hasTruncateTooltip={false}>{text(p).split('\n')[0]}</Text><HStack gap={1} align="center">{/^(Posted|On YouTube)$/.test(state(p))&&<I i="check" size="sm"/>}<Text type="supporting" color="primary">{state(p)}</Text></HStack></div></div>})}</div></div></section>;
}
