const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const root=document.documentElement;root.classList.add('js');
const calm=matchMedia('(prefers-reduced-motion: reduce)');
const store={get(k){try{return localStorage[k]}catch{}},set(k,v){try{localStorage[k]=v}catch{}}};

/* ---------- Sample data ---------- */
const PLATS={yt:'YouTube',fb:'Facebook',tt:'TikTok',ig:'Instagram'};
const CATS={
 bell:{name:'Gym basics',word:'Swing\nright',reel:'Kettlebell swing fix',hook:'Your kettlebell swing is probably a squat.',help:'Push your hips back, snap them forward, and let the bell float.',story:'I swung with my arms for a year. My lower back noticed first.',ask:'What weight are you swinging?',tags:['#kettlebell','#strengthtraining','#formcheck'],
  subs:['Stop squatting your swings','Push your hips back','Now snap them forward','Let the bell float'],
  trends:{yt:['Fix it in 30 seconds','Show one bad rep, then one good rep. Freeze the frame where they differ.'],fb:['First month at the gym','Film a simple session a beginner could finish before work.'],tt:['Last rep face','Keep the camera on your face for the last three reps. Reveal the weight at the end.'],ig:['One bell, five moves','Shoot five moves from one fixed spot and cut on the swing.']}},
 dumb:{name:'Home workout',word:'No gym\nneeded',reel:'Dumbbell full body',hook:'One pair of dumbbells. Ten minutes. Full body.',help:'Do five moves for 40 seconds each, rest for 20, then go again.',story:'My gym closed for a month. This is the set that kept me going.',ask:'Which move would you swap out?',tags:['#homeworkout','#dumbbellworkout','#fullbody'],
  subs:['One pair of dumbbells','Forty seconds on','Twenty seconds off','Two rounds, done'],
  trends:{yt:['Follow along with me','Film a full 10-minute set in real time with a countdown on screen.'],fb:['Living room gym','Show how you clear the floor and train in a two-metre space.'],tt:['Hotel room set','Do four moves between the bed and the door in one take.'],ig:['Workout in one frame','Lock the camera, stack four moves, and add the reps as text.']}},
 shoe:{name:'Running',word:'Run\neasy',reel:'Easy pace test',hook:'Your easy run is too fast.',help:'Run slow enough to say a full sentence out loud. If you can\u2019t, back off.',story:'I raced every training run for a year and never got faster.',ask:'What is your honest easy pace?',tags:['#running','#easyrun','#runtok'],
  subs:['Your easy run is too fast','Say a full sentence','Out of breath? Slow down','Easy days build speed'],
  trends:{yt:['Couch to 5K, week by week','Film ten seconds of every run and cut the weeks together.'],fb:['Run club mornings','Show the meeting point, the slowest group and the coffee after.'],tt:['Pace guess','Run past the camera and let viewers guess the pace before you show it.'],ig:['One route, four seasons','Return to the same corner and match the frame each time.']}},
 watch:{name:'Track speed',word:'Beat\nthe clock',reel:'400m repeat session',hook:'Six laps that will change your 5K.',help:'Run 400 metres at 5K effort, jog 200, and repeat six times. Keep every lap even.',story:'I always blew up on lap three. Starting slower fixed it.',ask:'Which lap hurts you the most?',tags:['#trackworkout','#speedwork','#5ktraining'],
  subs:['Six laps, one rule','Keep every lap even','Jog two hundred','Finish as you started'],
  trends:{yt:['Session breakdown','Put every lap split on screen and explain where it got hard.'],fb:['Back on the track','Film your first speed session in years, slow laps included.'],tt:['Last 100 metres','One continuous shot of the final straight, clock running.'],ig:['Drill, then sprint','Pair one warm-up drill with the stride it improves.']}}};
const DAYS=Array.from({length:14},(_,i)=>10+i);
const VIEWS={yt:[2.1,2.3,2.2,2.8,3.4,3.1,2.9,3.3,4.2,4.8,4.4,4.1,4.6,5.2],fb:[1.1,1,1.2,1.3,1.2,1.5,1.4,1.3,1.6,1.7,1.5,1.6,1.8,1.7],tt:[3.2,3.6,5.1,7.8,6.2,4.9,4.4,4.8,6.9,9.4,8.1,6.6,6.1,7.2],ig:[2.6,2.8,3.1,3.9,4.4,4.1,3.6,3.9,5,6.1,5.7,5.1,5.4,6.3]};
for(const k in VIEWS)VIEWS[k]=VIEWS[k].map(v=>Math.round(v*1000));
const SHARE={yt:{bell:.27,dumb:.41,shoe:.2,watch:.12},fb:{bell:.38,dumb:.36,shoe:.11,watch:.15},tt:{bell:.21,dumb:.17,shoe:.49,watch:.13},ig:{bell:.37,dumb:.23,shoe:.26,watch:.14}};
const ENG={yt:.052,fb:.031,tt:.088,ig:.071},FOLLOW={yt:412,fb:86,tt:934,ig:655};
const MONTHS=['Jul','Aug','Sep','Oct','Nov','Dec'];
const REV={yt:[148,171,196,214,262,318],fb:[52,49,61,66,72,81],tt:[38,64,71,96,104,127],ig:[24,31,28,42,55,63]};
const TONES={trendy:'Trendy',help:'Helpful',story:'Story'};
const sum=a=>a.reduce((x,y)=>x+y,0),nf=n=>n.toLocaleString('en-US'),kf=n=>n>=1000?(n/1000).toFixed(n>=99950?0:1).replace('.0','')+'K':''+n;

/* ---------- State ---------- */
const S={cat:'shoe',on:new Set(Object.keys(PLATS)),cap:'ig',tone:'trendy',edits:{},subs:{},trend:'shoe',saved:null,stat:'all',url:null,posted:false};
// Real photographs, in platform order: YouTube, Facebook, TikTok, Instagram. The first is the sample reel. See photos/SOURCES.md.
const photo=(c,p,small)=>{const n=Math.max(0,Object.keys(PLATS).indexOf(p));return `photos/${c}-${n}${small&&!n?'-s.jpg':'.webp'}`};
const icon=(n,c='')=>`<svg class="${c}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const logo=k=>icon(k,'logo');
const dot=k=>`<span class="dot" style="--c:var(--${k})"></span>`;
const picture=(c,p,small=true)=>`<img src="${photo(c,p,small)}" alt="" decoding="async">`;
const safe=s=>{const d=document.createElement('i');d.textContent=s;return d.innerHTML};
// What the reel looks like inside a feed: actions on the side, name and caption below.
const feedUI=(p,text,n)=>`<span class="rail">${icon('heart')}<small>${n}</small>${icon('text')}${icon('send')}</span><span class="by">${logo(p)}<b>yourhandle</b></span><span class="line">${safe(text)}</span>`;
const LIKES={bell:'12K',dumb:'8K',shoe:'21K',watch:'6K'};
const put=(el,html)=>{if(el.was!==html){el.was=html;el.innerHTML=html}};
let toastT;function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('show');clearTimeout(toastT);toastT=setTimeout(()=>e.classList.remove('show'),3200)}
function group(el,opts,isOn,pick){
 if(!el.children.length){el.innerHTML=Object.entries(opts).map(([k,v])=>`<button type="button" data-k="${k}">${PLATS[k]?logo(k):''}<span>${v}</span></button>`).join('');el.onclick=e=>{const b=e.target.closest('button');if(b)pick(b.dataset.k)}}
 $$('button',el).forEach(b=>b.setAttribute('aria-pressed',isOn(b.dataset.k)));
}
const catNames=Object.fromEntries(Object.entries(CATS).map(([k,v])=>[k,v.name]));

/* ---------- Media ---------- */
function media(){S.url?Reel.video(S.url):Reel.photo(photo(S.cat,'yt'));playActive()}
function playActive(){Reel.play(['home','upload','captions','post'].includes(reels[active].id)&&!calm.matches)}
const cover=(c,p)=>S.thumb?`<img src="${S.thumb}" alt="">`:picture(c,p);
function useFile(f){
 if(!f)return;
 if(!f.type.startsWith('video/')){$('#fileNote').textContent='That file is not a video. Choose an MP4, MOV or WebM.';return}
 if(S.url)URL.revokeObjectURL(S.url);
 S.url=URL.createObjectURL(f);S.file=f;S.thumb=null;S.posted=false;window.YT?.newFile();
 $('#fileName').textContent=f.name;$('#fileNote').textContent='Ready. It stays on this device until you post it.';
 media();renderPost();
 Reel.ready(t=>{S.thumb=t;renderPost()},()=>{S.url=null;S.file=null;S.thumb=null;$('#fileName').textContent='Choose a video or drop it here';$('#fileNote').textContent='This browser can\u2019t play that video. Try an MP4.';media();renderPost()});
}

/* ---------- Captions ---------- */
function caption(c,p,t){
 const d=CATS[c],lead={trendy:d.hook,help:d.help,story:d.story}[t],more=t==='help'?d.ask:d.help,tags=d.tags;
 return {ig:`${lead}\n\n${more}\n\nSave this for your next session.\n${tags.join(' ')}`,
  tt:`${lead} ${t==='story'?'Here is the fix.':'Try it today.'}\n${tags.slice(0,2).join(' ')} #fyp`,
  yt:`${d.reel}${{trendy:': do this instead',help:': step by step',story:': what I got wrong'}[t]}\n\n${lead}\n${more}\n\n#shorts ${tags[0]}`,
  fb:`${lead}\n\n${more}${t==='help'?'':'\n\n'+d.ask}`}[p];
}
const LIMIT={ig:2200,tt:2200,yt:5000,fb:63206};
function preview(){const t=$('#cap').value,n=[...t].length;$('#capCount').textContent=`${nf(n)} of ${nf(LIMIT[S.cap])} characters`;$('#capCount').classList.toggle('err',n>LIMIT[S.cap]);put($('#ui'),feedUI(S.cap,t.split('\n')[0],LIKES[S.cat]))}
const capKey=()=>`${S.cat}-${S.cap}-${S.tone}`;
function renderCaps(){
 group($('#capPlats'),PLATS,k=>k===S.cap,k=>{S.cap=k;renderCaps()});
 group($('#tones'),TONES,k=>k===S.tone,k=>{S.tone=k;renderCaps();renderPost()});
 $('#cap').value=S.edits[capKey()]??caption(S.cat,S.cap,S.tone);
 $('#resetCap').disabled=!(capKey() in S.edits);preview();
}
$('#cap').oninput=e=>{S.edits[capKey()]=e.target.value;$('#resetCap').disabled=false;preview();renderPost()};
$('#resetCap').onclick=()=>{delete S.edits[capKey()];renderCaps();renderPost()};
$('#copyCap').onclick=async()=>{try{await navigator.clipboard.writeText($('#cap').value);toast('Caption copied')}catch{$('#cap').select();toast('Press Ctrl or Cmd + C to copy')}};
const subs=()=>S.subs[S.cat]??=[...CATS[S.cat].subs];
let subI=0;
function showSub(){$('#sub').innerHTML='';if($('#subsOn').checked){const i=document.createElement('i');i.textContent=subs()[subI%4];if(i.textContent)$('#sub').append(i)}}
function renderLines(){$('#lines').innerHTML='';subs().forEach((t,n)=>{const i=document.createElement('input');i.value=t;i.setAttribute('aria-label','Subtitle '+(n+1));i.oninput=()=>{subs()[n]=i.value;subI=n;showSub()};$('#lines').append(i)});showSub()}
$('#subsOn').onchange=showSub;
setInterval(()=>{if(reels[active].id==='captions'&&!calm.matches&&!$('#lines').contains(document.activeElement)){subI++;showSub()}},1900);

/* ---------- Trends ---------- */
function renderTrends(){
 group($('#trendCats'),catNames,k=>k===S.trend,k=>{S.trend=k;renderTrends();const r=$('#trends');r.classList.remove('on');void r.offsetWidth;r.classList.add('on')});
 const t=CATS[S.trend].trends;
 put($('#deck'),Object.keys(PLATS).map((p,n)=>{const on=S.saved?.cat===S.trend&&S.saved.plat===p;
  return `<article class="trend" style="--n:${n}"><div class="shot">${picture(S.trend,p)}</div><div class="who">${logo(p)}${PLATS[p]}</div><h3>${t[p][0]}</h3><p>${t[p][1]}</p><button type="button" data-p="${p}" aria-pressed="${on}">${on?icon('check')+'Saved':'Save idea'}</button></article>`}).join(''));
}
$('#deck').onclick=e=>{const b=e.target.closest('button');if(!b)return;const p=b.dataset.p,on=b.getAttribute('aria-pressed')==='true';
 S.saved=on?null:{cat:S.trend,plat:p};
 $$('button',$('#deck')).forEach(x=>{const y=!on&&x===b;x.setAttribute('aria-pressed',y);x.innerHTML=y?icon('check')+'Saved':'Save idea'});
 renderNext()};

/* ---------- Post ---------- */
const plural=n=>n===1?'1 feed':n+' feeds';
const YT_ON=()=>!!window.YT?.on&&S.on.has('yt');
function renderPost(){
 if(window.YT?.busy)S.posted=true;
 const on=Object.keys(PLATS).filter(k=>S.on.has(k)),cols=slimMq.matches&&on.length>1?2:on.length||1,rows=Math.ceil(on.length/cols);
 $('#launch').style.setProperty('--cols',slimMq.matches?2:4);$('#fly').style.gridTemplateColumns=`repeat(${cols},var(--w))`;
 put($('#fly'),on.map((p,n)=>{const last=on.length%cols&&n===on.length-1&&cols===2,dx=last?0:(cols-1)/2-n%cols,dy=(rows-1)/2-Math.floor(n/cols),text=(S.edits[`${S.cat}-${p}-${S.tone}`]??caption(S.cat,p,S.tone)).split('\n')[0];
  return `<div class="fly${last?' last':''}" style="--n:${n};--x:${dx};--y:${dy}"><div class="frame solid">${cover(S.cat,'yt')}</div><div class="meta"><div class="who">${logo(p)}${PLATS[p]}</div><p>${safe(text)}</p><span class="state">${p==='yt'&&YT_ON()?YT.badge():icon('check')+(YT_ON()?'Demo only':'Posted')}</span></div></div>`}).join(''));
 const was=$('#launch').classList.contains('gone');
 $('#launch').classList.toggle('gone',S.posted);if(was!==S.posted){shown=[-1,-1,-1];frame()}
 $('#fly').setAttribute('aria-hidden',!S.posted);
 $('#postTitle span').textContent=S.posted?'Posted':'Ready to post';
 const b=$('#postBtn');b.textContent=S.posted?'See results':on.length?`Post to ${plural(on.length)}`:'Choose platforms';
 $('#postNote').textContent=S.posted?'Demo only: nothing was really posted.':on.length?'Each feed gets its own caption.':'No platforms are selected yet.';
 if(YT_ON())YT.post();
}
$('#postBtn').onclick=()=>{if(S.posted)return go('stats');if(!S.on.size)return go('upload');if(YT_ON())return YT.ask();launch()};
function launch(){S.posted=true;renderPost();$('#launch').classList.remove('gone');void $('#launch').offsetWidth;$('#launch').classList.add('gone')}

/* ---------- Stats ---------- */
const tip=$('#tip');
function showTip(t,x,y){tip.textContent=t;tip.style.opacity=1;const w=tip.offsetWidth,h=tip.offsetHeight;tip.style.transform=`translate(${Math.max(8,Math.min(innerWidth-w-8,x-w/2))}px,${Math.max(8,y-h-14)}px)`}
const hideTip=()=>tip.style.opacity=0;
const keys=()=>S.stat==='all'?Object.keys(PLATS):[S.stat];
const daily=()=>DAYS.map((_,i)=>sum(keys().map(k=>VIEWS[k][i])));
const reelViews=ks=>Object.keys(CATS).map(c=>[c,Math.round(sum(ks.map(k=>sum(VIEWS[k])*SHARE[k][c])))]).sort((a,b)=>b[1]-a[1]);
function niceMax(m){if(!(m>0))return 1;const p=10**Math.floor(Math.log10(m));return [1,1.5,2,2.5,3,4,5,6,8,10].find(x=>x*p>=m)*p}
// Monotone curve: smooth, but never bends past the real values.
function curve(p){const n=p.length,s=[],m=[];for(let i=0;i<n-1;i++)s[i]=(p[i+1][1]-p[i][1])/(p[i+1][0]-p[i][0]);
 m[0]=s[0];m[n-1]=s[n-2];for(let i=1;i<n-1;i++)m[i]=s[i-1]*s[i]<=0?0:2*s[i-1]*s[i]/(s[i-1]+s[i]);
 return 'M'+p[0]+p.slice(1).map((q,i)=>{const a=p[i],h=(q[0]-a[0])/3;return `C${a[0]+h} ${a[1]+h*m[i]} ${q[0]-h} ${q[1]-h*m[i+1]} ${q[0]} ${q[1]}`}).join('')}
function renderStats(){
 const live=window.YT?.on;
 group($('#statPlats'),live?{...PLATS}:{all:'All',...PLATS},k=>k===S.stat,k=>{S.stat=k;renderStats()});
 if(live&&S.stat==='yt')return YT.stats();
 $('#stats .panel').classList.remove('empty');$('#statNote').textContent='Sample numbers, 10 to 23 December.';$('#barsTitle').textContent='Your reels by views';
 const d=daily(),total=sum(d),ks=keys(),eng=sum(ks.map(k=>sum(VIEWS[k])*ENG[k]))/total,rv=reelViews(ks),color=S.stat==='all'?'var(--ink)':`var(--${S.stat})`;
 $('#nums').innerHTML=`<div><dt>Views</dt><dd>${kf(total)}</dd></div><div><dt>Engagement</dt><dd>${(eng*100).toFixed(1)}%</dd></div><div><dt>New followers</dt><dd>${nf(sum(ks.map(k=>FOLLOW[k])))}</dd></div>`;
 $('#statSay').textContent=`${CATS[rv[0][0]].reel} is your top reel${S.stat==='all'?'':' on '+PLATS[S.stat]}, with ${Math.round(rv[0][1]/total*100)}% of all views.`;
 $('#bars').innerHTML=rv.map(([c,v],n)=>`<div class="hb pic">${picture(c,'yt')}<span>${CATS[c].reel}</span><span><i style="width:${v/rv[0][1]*100}%;--n:${n};--c:${color}"></i></span><span>${kf(v)}</span></div>`).join('');
 drawLine(d,DAYS.map(x=>x+' Dec'),color);
}
function drawLine(d,names,color){
 const last=d.length-1,ticks=[...new Set([0,Math.round(last/3),Math.round(last*2/3),last])];
 const box=$('#line'),W=box.clientWidth||560,H=Math.max(150,Math.min(300,innerHeight*.3)),l=40,b=22,t=14,max=niceMax(Math.max(...d)),X=i=>l+10+i*(W-l-24)/last,Y=v=>H-b-(v/max)*(H-b-t);
 $('#lineTable').innerHTML=`<table><thead><tr><th>Day</th><th>Views</th></tr></thead><tbody>${d.map((v,i)=>`<tr><th>${names[i]}</th><td>${nf(v)}</td></tr>`).join('')}</tbody></table>`;
 const path=curve(d.map((v,i)=>[X(i),Y(v)])),best=d.indexOf(Math.max(...d));
 box.innerHTML=`<svg viewBox="0 0 ${W} ${H}" role="img" tabindex="0" aria-label="Views per day. Peak ${nf(d[best])} on ${names[best]}. Use arrow keys to read each day.">
 ${[0,.5,1].map(f=>`<line x1="${l}" x2="${W}" y1="${Y(max*f)}" y2="${Y(max*f)}" stroke="var(--line)"/><text x="${l-8}" y="${Y(max*f)+4}" text-anchor="end">${kf(max*f)}</text>`).join('')}
 ${ticks.map(i=>`<text x="${X(i)}" y="${H-4}" text-anchor="middle">${names[i]}</text>`).join('')}
 <defs><linearGradient id="fade" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${color}" stop-opacity=".12"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></linearGradient></defs><g class="wipe"><path d="${path}L${X(last)} ${Y(0)}L${X(0)} ${Y(0)}Z" fill="url(#fade)"/><path d="${path}" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></g>
 <line class="cross" y1="${t}" y2="${Y(0)}" stroke="var(--soft)" opacity="0"/><circle class="pt" r="5" cx="${X(best)}" cy="${Y(d[best])}" fill="${color}" stroke="var(--bg)" stroke-width="2"/></svg>`;
 const svg=$('svg',box),cross=$('.cross',svg),pt=$('.pt',svg);let cur=best;
 const at=i=>{cur=i;const r=svg.getBoundingClientRect(),s=r.width/W;cross.setAttribute('x1',X(i));cross.setAttribute('x2',X(i));cross.setAttribute('opacity',.6);pt.setAttribute('cx',X(i));pt.setAttribute('cy',Y(d[i]));showTip(`${names[i]}\n${nf(d[i])} views`,r.left+X(i)*s,r.top+Y(d[i])*s)};
 const off=()=>{hideTip();cross.setAttribute('opacity',0);pt.setAttribute('cx',X(best));pt.setAttribute('cy',Y(d[best]))};
 svg.onpointermove=svg.onpointerdown=e=>{const r=svg.getBoundingClientRect();at(Math.max(0,Math.min(last,Math.round(((e.clientX-r.left)*W/r.width-l-10)/((W-l-24)/last)))))};
 svg.onpointerleave=svg.onblur=off;
 svg.onkeydown=e=>{const s={ArrowLeft:-1,ArrowRight:1}[e.key];if(s){e.preventDefault();at(Math.max(0,Math.min(last,cur+s)))}};
}

/* ---------- Revenue ---------- */
const rpm=k=>REV[k][5]/(sum(VIEWS[k])*23/14)*1000;
function renderRev(){
 if(window.YT?.on)return YT.revenue();
 $('#revenue .panel').classList.remove('empty');$('#revNote').textContent='Sample estimates. Each platform shares different earnings data, so some may need adding by hand.';
 const ks=Object.keys(PLATS),tot=MONTHS.map((_,i)=>sum(ks.map(k=>REV[k][i]))),up=Math.round((tot[5]/tot[4]-1)*100),best=[...ks].sort((a,b)=>REV[b][5]-REV[a][5])[0];
 $('#revSay').textContent=`You've earned an estimated $${nf(tot[5])} so far in December, up ${up}% on November. ${PLATS[best]} brings in ${Math.round(REV[best][5]/tot[5]*100)}% of it.`;
 $('#legend').innerHTML=ks.map(k=>`<li>${dot(k)}${PLATS[k]}</li>`).join('');
 $('#revTable').innerHTML=`<table><thead><tr><th>December</th><th>Ad revenue</th><th>Per 1,000 views</th></tr></thead><tbody>${ks.map(k=>`<tr><th>${dot(k)}${PLATS[k]}</th><td>$${REV[k][5]}</td><td>$${rpm(k).toFixed(2)}</td></tr>`).join('')}</tbody></table>`;
 drawCols(ks,MONTHS,REV,tot);
}
const usd=n=>'$'+(n>=100||n===0?nf(Math.round(n)):n.toFixed(2));
function drawCols(ks,months,rev,tot){
 const box=$('#cols'),end=months.length-1,W=box.clientWidth||560,H=Math.max(170,Math.min(340,innerHeight*.36)),l=42,b=22,t=20,max=niceMax(Math.max(...tot)),bw=24,step=(W-l)/months.length,Y=v=>H-b-(v/max)*(H-b-t);
 box.innerHTML=`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Monthly ad revenue: ${months.map((m,i)=>m+' '+usd(tot[i])).join(', ')}">
 ${[0,.5,1].map(f=>`<line x1="${l}" x2="${W}" y1="${Y(max*f)}" y2="${Y(max*f)}" stroke="var(--line)"/><text x="${l-8}" y="${Y(max*f)+4}" text-anchor="end">${usd(max*f)}</text>`).join('')}
 ${months.map((m,i)=>{let a=0;const x=l+step*(i+.5)-bw/2;return `<g class="col" style="--n:${i};--y0:${Y(0)}px">`+ks.map((k,n)=>{const y1=Y(a),y0=Y(a+=rev[k][i]),h=Math.max(1,y1-y0-(n?2:0)),c=Math.min(4,h),top=n===ks.length-1;return top?`<path d="M${x} ${y0+h}V${y0+c}q0-${c} 4-${c}h${bw-8}q4 0 4 ${c}V${y0+h}z" fill="var(--${k})"/>`:`<rect x="${x}" y="${y0}" width="${bw}" height="${h}" fill="var(--${k})"/>`}).join('')+`</g><text x="${x+bw/2}" y="${H-4}" text-anchor="middle">${m}</text>${i===end?`<text class="strong" x="${x+bw/2}" y="${Y(tot[i])-7}" text-anchor="middle">${usd(tot[i])}</text>`:''}<rect data-i="${i}" x="${l+step*i}" y="0" width="${step}" height="${H}" fill="transparent"/>`}).join('')}</svg>`;
 $$('[data-i]',box).forEach(r=>{const i=+r.dataset.i;r.onpointermove=r.onpointerdown=()=>{const q=r.getBoundingClientRect();showTip(`${months[i]}: ${usd(tot[i])}\n`+ks.map(k=>`${PLATS[k]} ${usd(rev[k][i])}`).join('\n'),q.left+q.width/2,q.top+Y(tot[i])*q.height/H)};r.onpointerleave=hideTip});
}

/* ---------- Next reel ---------- */
function nextPlan(){
 const cat=S.saved?.cat??reelViews(Object.keys(PLATS))[0][0];
 const plat=S.saved?.plat??Object.keys(PLATS).map(k=>[k,sum(VIEWS[k])*SHARE[k][cat]]).sort((a,b)=>b[1]-a[1])[0][0];
 return {cat,plat,t:CATS[cat].trends[plat]};
}
function renderNext(){
 const {cat,plat,t}=nextPlan(),pay=Object.keys(PLATS).sort((a,b)=>rpm(b)-rpm(a))[0];
 $('#nextIdea').textContent=t[1];
 $('#plan').innerHTML=`<dt>Trend</dt><dd>${t[0]}</dd><dt>Lead with</dt><dd>${PLATS[plat]}</dd>${window.YT?.on?'':`<dt>Pays best</dt><dd>${PLATS[pay]}, $${rpm(pay).toFixed(2)} per 1,000 views</dd>`}<dt>Why</dt><dd>${S.saved?'You saved this idea':CATS[cat].name+' gets your most views'+(window.YT?.on?' in the sample results':'')}</dd>`;
 put($('#nextPost'),picture(cat,plat)+`<div class="ui">${feedUI(plat,t[0],LIKES[cat])}</div>`);
}
$('#startNext').onclick=()=>{setCat(nextPlan().cat);go('upload');toast(`${CATS[S.cat].name} is set. Add your video.`)};

/* ---------- Upload ---------- */
function setCat(k){S.cat=k;S.trend=k;S.posted=false;subI=0;renderAll()}
function renderUpload(){
 group($('#cats'),catNames,k=>k===S.cat,setCat);
 group($('#plats'),PLATS,k=>S.on.has(k),k=>{S.on.has(k)?S.on.delete(k):S.on.add(k);S.posted=false;renderUpload();renderPost()});
}
function renderAll(){renderUpload();media();renderCaps();renderLines();renderTrends();renderPost();renderStats();renderRev();renderNext()}
$('#file').onchange=e=>useFile(e.target.files[0]);
const drop=$('#drop');
drop.ondragover=e=>{e.preventDefault();drop.classList.add('over')};drop.ondragleave=()=>drop.classList.remove('over');
drop.ondrop=e=>{e.preventDefault();drop.classList.remove('over');useFile(e.dataTransfer.files[0])};

/* ---------- Reel scroll ---------- */
const feed=$('#feed'),reels=$$('.reel');let active=0;
const header=$('header'),pill=$('.pill'),links=$$('nav a'),slimMq=matchMedia('(max-width: 860px)');
// Screen positions are measured when the layout changes, never while scrolling.
let slots=[],vh=0,tops=[],ends=[],shown=[-1,-1,-1],leap=false;
function measure(){vh=feed.clientHeight;tops=reels.map(r=>r.offsetTop);ends=reels.map((r,i)=>tops[i]+r.offsetHeight-vh);
 const f=feed.getBoundingClientRect(),st=feed.scrollTop;slots=reels.map((r,i)=>{if(!i)return {x:f.left,y:0,w:f.width,h:vh,r:0,full:true};const s=$('[data-slot]',r);if(!s)return null;const b=s.getBoundingClientRect();return {x:b.left,y:b.top+st,w:b.width,h:b.height,r:14}});shown=[-1,-1,-1]}
// The one reel is fixed on screen. It travels between the places each screen leaves for it.
function place(i,st){const s=slots[i];if(!s||(reels[i].id==='post'&&S.posted))return null;return s.full?s:{...s,y:s.y-(leap?tops[i]:Math.max(tops[i],Math.min(ends[i],st)))}}
function backdrop(a,b,m){
 const st=feed.scrollTop;
 if(shown[0]===a&&shown[1]===b&&shown[2]===m&&shown[3]===st)return;
 shown=[a,b,m,st];
 let p=place(a,st),q=a===b?p:place(b,st);const d=b>a?vh:-vh;
 if(!p&&q)p={...q,y:q.y+d};if(!q&&p)q={...p,y:p.y-d};
 Reel.draw(p,q,m);
 // While the opening photo shrinks, the words on either side of it take turns.
 const near=!leap&&a===0&&b===1;copyA.style.opacity=near?Math.max(0,1-m*2.4):1;copyB.style.opacity=near?Math.max(0,(m-.6)/.4):1;
}
const copyA=$('#home .copy'),copyB=$('#upload .copy');
function movePill(){const a=links.find(x=>x.hasAttribute('aria-current'));pill.style.opacity=a?1:0;if(a){pill.style.height=a.offsetHeight+'px';pill.style.transform=`translateY(${a.offsetTop}px)`}}
function setActive(now){
 if(now===active&&reels[now].classList.contains('on'))return;
 reels[active].classList.remove('on');active=now;reels[now].classList.add('on');hideTip();playActive();
 const id=reels[now].id;links.forEach(x=>x.hash==='#'+id?x.setAttribute('aria-current','true'):x.removeAttribute('aria-current'));movePill();
 $('[data-step="-1"]').disabled=!now;$('[data-step="1"]').disabled=now===7;
 clearTimeout(setActive.t);setActive.t=setTimeout(()=>history.replaceState(null,'','#'+id),250);
}
function frame(){
 ticking=false;const st=feed.scrollTop;let i=0;while(i<7&&st>=tops[i+1]-1)i++;
 const gap=i<7?tops[i+1]-ends[i]:1,m=i<7?Math.max(0,Math.min(1,(st-ends[i])/gap)):0,k=m<.002?0:m>.998?1:m;
 if(slimMq.matches)header.classList.toggle('over',st>tops[i]+8&&st<=ends[i]+1);
 if(leap)return;
 k===1?backdrop(i+1,i+1,0):k?backdrop(i,i+1,k):backdrop(i,i,0);
 setActive(k>.5?i+1:i);
}
let ticking=false;
const tick=()=>{if(!ticking){ticking=true;requestAnimationFrame(frame)}};
feed.addEventListener('scroll',tick,{passive:true});

// A spring moves the feed. A new push mid-move carries on from the current speed instead of being ignored.
let aim=null,pos=0,vel=0,stamp=0,raf=0,queued=null;
function rest(){cancelAnimationFrame(raf);raf=0;vel=0;aim=null;feed.style.scrollSnapType=''}
function step(now){
 const dt=Math.min(.034,Math.max(.001,(now-stamp)/1000));stamp=now;
 const to=tops[aim.i],w=12.5,d=pos-to,c=vel+w*d,x=Math.exp(-w*dt);
 pos=to+(d+c*dt)*x;vel=(vel-w*c*dt)*x;
 if(Math.abs(pos-to)<.6&&Math.abs(vel)<20){feed.scrollTop=to;frame();return rest()}
 feed.scrollTop=pos;frame();raf=requestAnimationFrame(step);
}
function spring(i){aim={i};if(raf)return;pos=feed.scrollTop;stamp=performance.now();feed.style.scrollSnapType='none';raf=requestAnimationFrame(step)}
function go(x,now){
 const i=typeof x==='number'?Math.max(0,Math.min(7,x)):reels.findIndex(r=>r.id===x);if(i<0)return;
 if(leap){queued=i;return}
 measure();
 if(now||calm.matches){rest();feed.scrollTop=tops[i];return frame()}
 const from=aim?aim.i:active;
 if(Math.abs(i-from)>1&&i!==active)return jump(i);
 spring(i);
}
// Far away screens: cross-fade straight there rather than rushing past everything in between.
async function jump(i){
 rest();leap=true;const from=active,dir=i>from?1:-1,t0=performance.now(),D=620;
 const run=n=>{const t=Math.min(1,(n-t0)/D);t<1?backdrop(from,i,t):0;if(t<1)return requestAnimationFrame(run);
  leap=false;frame();if(queued!==null){const q=queued;queued=null;if(q!==i)go(q)}};
 requestAnimationFrame(run);
 const out=feed.animate([{opacity:1,transform:'none'},{opacity:0,transform:`translateY(${-dir*40}px)`}],{duration:170,easing:'ease-in',fill:'forwards'});
 await out.finished.catch(()=>{});
 feed.style.scrollSnapType='none';feed.scrollTop=tops[i];feed.style.scrollSnapType='';setActive(i);
 feed.animate([{opacity:0,transform:`translateY(${dir*70}px)`},{opacity:1,transform:'none'}],{duration:450,easing:'cubic-bezier(.16,1,.3,1)'});out.cancel();
}
feed.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&raf)rest()},{passive:true});
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(a){e.preventDefault();go(a.hash.slice(1));if(a.className==='skip')$('#file').focus({preventScroll:true})}});
const next=d=>go((aim?aim.i:active)+d);
$$('[data-step]').forEach(b=>b.onclick=()=>next(+b.dataset.step));
// Mouse and trackpad: one push moves one reel. Tall reels scroll inside first.
let wheelLock=0,wheelAt=0,wheelAbs=0;
feed.addEventListener('wheel',e=>{
 if(e.ctrlKey||Math.abs(e.deltaX)>Math.abs(e.deltaY)||!e.deltaY)return;
 const down=e.deltaY>0;
 for(let n=e.target;n&&n!==feed;n=n.parentElement)if(n.scrollHeight>n.clientHeight+2&&/auto|scroll/.test(getComputedStyle(n).overflowY)&&(down?n.scrollTop+n.clientHeight<n.scrollHeight-1:n.scrollTop>1))return;
 const top=tops[active],end=ends[active],now=performance.now();
 if(!raf&&!leap&&now>wheelLock&&end>top+2&&(down?feed.scrollTop<end-2:feed.scrollTop>top+2))return;
 e.preventDefault();
 const abs=Math.abs(e.deltaY),fresh=now-wheelAt>140||abs>wheelAbs*1.6+4||(abs>=100&&now>wheelLock);wheelAt=now;wheelAbs=abs;
 if(now<wheelLock||!fresh)return;wheelLock=now+260;next(down?1:-1);
},{passive:false});
addEventListener('keydown',e=>{if(e.defaultPrevented||e.metaKey||e.ctrlKey||e.altKey||/^(INPUT|TEXTAREA)$/.test(e.target.tagName))return;
 const s={ArrowDown:1,PageDown:1,ArrowUp:-1,PageUp:-1}[e.key];if(s){const r=reels[active],tall=r.offsetHeight-feed.clientHeight>4;if(tall&&(s>0?feed.scrollTop<r.offsetTop+r.offsetHeight-feed.clientHeight-4:feed.scrollTop>r.offsetTop+4)){e.preventDefault();feed.scrollBy({top:s*feed.clientHeight*.6,behavior:'smooth'})}else{e.preventDefault();next(s)}}});

/* ---------- Theme ---------- */
const themeBtn=$('#theme');
function theme(t){root.dataset.theme=t;themeBtn.setAttribute('aria-pressed',t==='dark');$('meta[name=theme-color]').content=t==='dark'?'#131517':'#F6F7F7';}
themeBtn.onclick=()=>{const t=root.dataset.theme==='dark'?'light':'dark';store.set('theme',t);theme(t)};

const startAt=location.hash.slice(1);
renderAll();theme(root.dataset.theme);
measure();frame();if(startAt)go(startAt,true);
new ResizeObserver(()=>{const i=aim?-1:active,off=feed.scrollTop-(tops[i]??0);measure();if(i>=0&&!leap&&Math.abs(off)<4)feed.scrollTop=tops[i];frame()}).observe(feed);
reels.forEach(r=>new ResizeObserver(()=>{measure();tick()}).observe(r));
document.fonts?.ready.then(movePill);
let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{renderStats();renderRev();renderPost();measure();frame();movePill()},120)});
