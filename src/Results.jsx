import {Heading} from '@astryxdesign/core/Heading';
import {Text} from '@astryxdesign/core/Text';
import {Button} from '@astryxdesign/core/Button';
import {Table} from '@astryxdesign/core/Table';
import {HStack} from '@astryxdesign/core/HStack';
import {Collapsible} from '@astryxdesign/core/Collapsible';
import {MetadataList,MetadataListItem} from '@astryxdesign/core/MetadataList';
import {LineChart,RevenueChart} from './Charts.jsx';
import {YouTubeBar} from './YouTubeForm.jsx';
import {FeedView,Pic,Pick,Title} from './Create.jsx';
import {useEffect,useState} from 'react';
import {I} from './icons.jsx';
import {Count,Focus,Glow} from './motion.jsx';
import {SUBJECT,CATS,DAYS,ENG,FOLLOW,LIKES,MONTHS,PLATS,REV,SHARE,VIEWS,kf,nf,reelViews,rpm,photo,sum,usd} from './data.js';

const day=s=>{const d=new Date(s+'T00:00Z');return d.getUTCDate()+' '+d.toLocaleString('en-GB',{month:'short',timeZone:'UTC'})};
const month=(s,m='short')=>new Date(s+'-01T00:00Z').toLocaleString('en-GB',{month:m,timeZone:'UTC'});
const Dot=({k})=><span className="dot" style={{background:`var(--${k})`}}/>;
const Say=({say,note,retry,children})=><div className="say"><p role="status">{say}{retry&&<> <Button variant="ghost" label="Try again" onClick={retry}/></>}</p><Text type="supporting">{note}</Text>{children}</div>;

const big=v=>kf(Math.round(v)),whole=v=>nf(Math.round(v));
function sample(stat,one){
 const ks=stat==='all'?Object.keys(PLATS):[stat],values=DAYS.map((_,i)=>sum(ks.map(k=>VIEWS[k][i]))),total=sum(values),eng=sum(ks.map(k=>sum(VIEWS[k])*ENG[k]))/total,rv=reelViews(ks);
 return {note:'Sample numbers, 10 to 23 December.',say:`${CATS[rv[0][0]].reel} is your top reel${stat==='all'?'':' on '+PLATS[stat]}, with ${Math.round(rv[0][1]/total*100)}% of all views.`,
  nums:[['Views',total,big],['Engagement',eng*100,v=>v.toFixed(1)+'%'],['New followers',sum(ks.map(k=>FOLLOW[k])),whole]],values:one?DAYS.map((_,i)=>Math.round(sum(ks.map(k=>VIEWS[k][i]*SHARE[k][one])))):values,names:DAYS.map(d=>d+' Dec'),color:stat==='all'?'var(--color-text-primary)':`var(--${stat})`,title:'Your reels by views',top:rv.map(([c,v])=>({id:c,name:CATS[c].reel,views:v,c}))};
}
function real(yt){
 const note='From YouTube Analytics, last 28 days. The newest days take time to appear.',r=yt.live.stats;
 if(!r)return {note,say:'Loading your YouTube numbers…'};
 if(r.e)return {note,say:r.e.message,retry:()=>yt.retry('stats')};
 const {days,totals:t,top}=r.d;if(!t||!days.length)return {note,say:'No views in the last 28 days yet. Post a video and check back in a couple of days.'};
 return {note,say:top[0]?`“${top[0].title}” is your most viewed video.`:'Your channel over the last 28 days.',nums:[['Views',t.views,big],['Average watched',t.averageViewPercentage,v=>Math.round(v)+'%'],['Subscribers gained',t.subscribersGained,whole]],
  values:days.map(d=>d.views),names:days.map(d=>day(d.day)),color:'var(--yt)',title:'Top videos by views',top:top.map((v,i)=>({id:v.id??i,name:v.title,views:v.views}))};
}
export function Results({stat,setStat,yt,active}){
 const [one,setOne]=useState(null),live=yt.on&&stat==='yt',d=live?real(yt):sample(yt.on&&stat==='all'?'fb':stat,one);
 useEffect(()=>{setOne(null)},[yt.on]);
 useEffect(()=>{if(live)yt.load('stats')},[live,yt.live.stats]);
 // YouTube's rules: its numbers are never added to other platforms', so "All" goes away once it is connected.
 return <section className="reel stack" id="stats"><div className="bar"><Title>Results</Title><Pick label="Platform" value={stat} set={setStat} icons options={yt.on?PLATS:{all:'All',...PLATS}}/></div>
  <Say {...d}><YouTubeBar yt={yt}/></Say>
  {d.nums&&<div className="panel"><dl className="nums">{d.nums.map(([k,v,f])=><div key={k}><dt>{k}</dt><dd><Count value={v} format={f} go={active==='stats'}/></dd></div>)}</dl>
   <div><HStack justify="between" align="center" wrap="wrap"><Heading level={3}>{one&&!live?CATS[one].reel:'Views per day'}</Heading>{one&&!live&&<Button variant="ghost" size="sm" label="Show all reels" onClick={()=>setOne(null)}/>}</HStack>{d.values.length>1?<LineChart values={d.values} names={d.names} color={d.color}/>:<Text>{d.names[0]}: {nf(d.values[0])} views</Text>}
    <Collapsible trigger="View as table" defaultIsOpen={false}><div className="scroll"><Table density="compact" idKey="day" data={d.values.map((v,i)=>({day:d.names[i],views:nf(v)}))} columns={[{key:'day',header:'Day'},{key:'views',header:'Views',align:'end'}]}/></div></Collapsible></div>
   <div><Heading level={3}>{d.title}</Heading>{d.top.map((v,n)=>{const Row=v.c?'button':'div';return <Row className={'hb'+(v.c?' pic':'')} key={v.id} {...(v.c?{type:'button','aria-pressed':one===v.c,'data-dim':one&&one!==v.c||undefined,onClick:()=>setOne(one===v.c?null:v.c)}:{})}>{v.c&&<Pic c={v.c}/>}<Text maxLines={1}>{v.name}</Text><Text weight="semibold">{kf(v.views)}</Text><span className="track"><i style={{width:'100%','--n':n,'--v':d.top[0].views?v.views/d.top[0].views:0,background:d.color}}/></span></Row>})}</div></div>}</section>;
}

// What a reel could earn, from the sample rates above.
function Estimate(){
 const [x,setX]=useState(4.7),views=Math.round(10**x/1000)*1000,ks=Object.keys(PLATS),top=Math.max(...ks.map(rpm));
 return <div className="guess"><Heading level={3}>What could a reel earn?</Heading><label><span>If it gets <b>{nf(views)}</b> views on one platform</span><input type="range" min="3" max="6" step=".01" value={x} aria-valuetext={nf(views)+' views'} style={{'--at':(x-3)/3*100+'%'}} onChange={e=>setX(+e.target.value)}/></label>
  <ul>{ks.map(k=><li key={k}><I i={k} size="sm"/><span>{PLATS[k]}</span><span className="track"><i style={{'--v':Math.max(.012,rpm(k)/top*(x-3)/3),background:`var(--${k})`}}/></span><b>{usd(rpm(k)*views/1000)}</b></li>)}</ul></div>;
}
export function Revenue({yt}){
 const ks=Object.keys(PLATS),paid=yt.on&&yt.can.revenue,r=yt.live.revenue;let d;
 useEffect(()=>{if(paid)yt.load('revenue')},[paid,yt.live.revenue]);
 if(!yt.on){
  const tot=MONTHS.map((_,i)=>sum(ks.map(k=>REV[k][i]))),best=[...ks].sort((a,b)=>REV[b][5]-REV[a][5])[0];
  d={say:`You’ve earned an estimated $${nf(tot[5])} so far in December, up ${Math.round((tot[5]/tot[4]-1)*100)}% on November. ${PLATS[best]} brings in ${Math.round(REV[best][5]/tot[5]*100)}% of it.`,note:'Sample estimates. Each platform shares different earnings data, so some may need adding by hand.',ks,months:MONTHS,rev:REV,
   rows:ks.map(k=>({id:k,name:PLATS[k],ad:'$'+REV[k][5],per:'$'+rpm(k).toFixed(2)})),columns:[{key:'name',header:'December',renderCell:x=><HStack gap={2} align="center"><Dot k={x.id}/>{x.name}</HStack>},{key:'ad',header:'Ad revenue',align:'end'},{key:'per',header:'Per 1,000 views',align:'end'}]};
 }else{
  d={note:'YouTube only, in US dollars. These are estimates, and YouTube adjusts them after each month ends.'};const m=r?.d?.months;
  if(!paid)d.say='YouTube is connected. Your ad revenue needs its own permission.';
  else if(!r)d.say='Loading your YouTube earnings…';
  else if(r.e){d.say=r.e.message;if(r.e.code!=='not_monetized')d.retry=()=>yt.retry('revenue')}
  else if(!m.length)d.say='YouTube has no revenue to show for the last six months.';
  else{const last=m.at(-1);Object.assign(d,{say:`YouTube estimates ${usd(last.estimatedAdRevenue||0)} in ad revenue for ${month(last.month,'long')}.`,ks:['yt'],months:m.map(x=>month(x.month)),rev:{yt:m.map(x=>x.estimatedAdRevenue||0)},
   rows:[...m].reverse().map(x=>({id:x.month,name:month(x.month,'long'),ad:usd(x.estimatedAdRevenue||0),all:usd(x.estimatedRevenue||0),cpm:usd(x.playbackBasedCpm||0)})),columns:[{key:'name',header:'Month'},{key:'ad',header:'Ad revenue',align:'end'},{key:'all',header:'All revenue',align:'end'},{key:'cpm',header:'Playback CPM',align:'end'}]})}
 }
 return <section className="reel stack" id="revenue"><Title>Ad revenue</Title><Say {...d}><YouTubeBar yt={yt} money/></Say>
  {d.rows&&<div className="panel money"><div><Heading level={3}>Ad revenue by month</Heading>{d.ks.length>1&&<ul className="legend">{d.ks.map(k=><li key={k}><Dot k={k}/><Text type="supporting" color="primary">{PLATS[k]}</Text></li>)}</ul>}<RevenueChart ks={d.ks} months={d.months} rev={d.rev}/></div>
   <div><Table data={d.rows} columns={d.columns} idKey="id"/>{!yt.on&&<Estimate/>}</div></div>}</section>;
}

export function Next({saved,setCat,go,toast,yt,active}){
 const [idea,setIdea]=useState(null);useEffect(()=>setIdea(null),[saved]);
 const all=Object.keys(PLATS),pickd=idea??saved,cat=pickd?.cat??reelViews(all)[0][0],plat=pickd?.plat??all.map(k=>[k,sum(VIEWS[k])*SHARE[k][cat]]).sort((a,b)=>b[1]-a[1])[0][0],t=CATS[cat].trends[plat],shuffle=()=>{const list=Object.keys(CATS).flatMap(c=>all.map(p=>({cat:c,plat:p}))),i=list.findIndex(v=>v.cat===cat&&v.plat===plat);setIdea(list[(i+5)%16])},pay=[...all].sort((a,b)=>rpm(b)-rpm(a))[0];
 return <section className="reel" id="next"><div className="copy"><Title>Film this next</Title><p className="lead">{t[1]}</p>
  <MetadataList label={{position:'start',width:110}} className="full"><MetadataListItem label="Trend">{t[0]}</MetadataListItem><MetadataListItem label="Lead with">{PLATS[plat]}</MetadataListItem>
   {!yt.on&&<MetadataListItem label="Pays best">{PLATS[pay]}, ${rpm(pay).toFixed(2)} per 1,000 views</MetadataListItem>}
   <MetadataListItem label="Why">{idea?'Trending in '+CATS[cat].name.toLowerCase()+' (sample)':saved?'You saved this idea':CATS[cat].name+' gets your most views'+(yt.on?' in the sample results':'')}</MetadataListItem></MetadataList>
  <HStack gap={2} wrap="wrap"><Button size="lg" variant="primary" label="Start this reel" onClick={()=>{setCat(cat);go('upload');toast(`${CATS[cat].name} is set. Add your video.`)}}/><Button size="lg" label="Another idea" onClick={shuffle}/></HStack></div>
  <div className="stage"><span className="halo" aria-hidden="true"><Glow src={photo(cat,plat,true)}/></span><div className="frame solid"><span className="push" key={cat+plat}><Pic c={cat} p={plat} small={false}/><Focus key={cat+plat} box={SUBJECT[`${cat}-${all.indexOf(plat)}`]} on={active==='next'}/></span><FeedView p={plat} text={t[0]} likes={LIKES[cat]}/></div><div className="foot"/></div></section>;
}
