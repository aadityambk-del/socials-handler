// Real YouTube connection. The local server holds the keys; this file only draws and asks.
window.YT={on:false,busy:false,state:null,job:null,data:{},wait:{}};
{
const call=async(url,opt={})=>{
 let r;try{r=await fetch(url,{...opt,headers:{'X-Socials-Handler':'1',...opt.headers}})}catch{throw Object.assign(new Error('The site\u2019s local server is not running. Start it, then try again.'),{code:'offline'})}
 const j=await r.json().catch(()=>null);
 if(!r.ok||!j)throw Object.assign(new Error(j?.message||'Something went wrong. Try again.'),{code:j?.code||'unknown'});
 return j};
const el=(tag,text,o={})=>Object.assign(document.createElement(tag),{textContent:text,...o});
const btn=(text,onclick)=>el('button',text,{type:'button',className:'link',onclick});
const day=s=>{const d=new Date(s+'T00:00Z');return d.getUTCDate()+' '+d.toLocaleString('en-GB',{month:'short',timeZone:'UTC'})};
const month=(s,m='short')=>new Date(s+'-01T00:00Z').toLocaleString('en-GB',{month:m,timeZone:'UTC'});
const esc=s=>{const d=document.createElement('i');d.textContent=s;return d.innerHTML};

/* ---------- Connect ---------- */
function connect(money){
 if(!YT.state)return toast('The YouTube connection needs the site\u2019s own server. Run npm start.');
 if(!YT.state.configured)return toast('YouTube keys are missing. Follow SETUP-YOUTUBE.md first.');
 const url='/auth/youtube'+(money?'?revenue':'');
 // A separate window keeps the chosen video and edits safe.
 if(!window.open(url,'youtube','width=560,height=720'))location.href=url;
}
async function disconnect(){
 if(!confirm('Disconnect YouTube? This removes the saved sign-in from this computer. Your videos stay on YouTube.'))return;
 try{const r=await call('/api/youtube/disconnect',{method:'POST'});await refresh();toast(r.revoked?'YouTube disconnected':'Signed out here. Also remove access in your Google account.')}catch(e){toast(e.message)}
}
function bars(){
 $$('[data-yt]').forEach(b=>{b.replaceChildren();
  if(!YT.on)return b.append(btn(b.dataset.yt?'Connect YouTube for real earnings':'Connect YouTube',()=>connect(false)));
  if(b.dataset.yt&&!YT.state.can.revenue)return b.append(btn('Allow access to my ad revenue',()=>connect(true)));
  const who=el('span','YouTube: ');who.append(el('b',YT.state.channel?.title||'connected'));
  b.append(who,btn('Disconnect',disconnect))});
}
async function refresh(){
 const was=YT.on;try{YT.state=await call('/api/youtube/status')}catch{YT.state=null}
 YT.on=!!YT.state?.connected;YT.data={};YT.wait={};
 if(YT.on!==was){$('#statPlats').innerHTML='';S.stat=YT.on?'yt':'all'}
 bars();renderPost();renderStats();renderRev();renderNext();
}
const SAY={connected:'YouTube connected',revenue:'Ad revenue access added',cancelled:'YouTube was not connected.',expired:'That sign-in timed out. Try again.',permission:'YouTube needs all the ticked permissions. Try again.',no_channel:'This Google account has no YouTube channel.',api_off:'Turn on both YouTube APIs in Google Cloud, then try again.',setup:'YouTube keys are missing. Follow SETUP-YOUTUBE.md first.',failed:'Google did not accept the sign-in. Try again.'};
async function finish(result){await refresh();toast(SAY[result]||SAY.failed);if(result==='connected')go('stats',true);if(result==='revenue')go('revenue',true)}

/* ---------- Live numbers ---------- */
function load(kind,draw){
 if(YT.data[kind])return YT.data[kind];
 if(!YT.wait[kind]){const mine=YT.wait[kind]={};
  call('/api/youtube/'+kind).then(d=>({d}),e=>({e})).then(async r=>{
   if(YT.wait[kind]!==mine)return;YT.data[kind]=r;delete YT.wait[kind];
   if(r.e?.code==='sign_in'){toast(r.e.message);return refresh()}
   draw()})}
 return null;
}
function hold(id,say,text,retry){$(`#${id} .panel`).classList.add('empty');const s=$(say);s.textContent=text;if(retry)s.append(' ',btn('Try again',()=>{delete YT.data[id];id==='stats'?renderStats():renderRev()}))}
YT.stats=()=>{
 $('#statNote').textContent='From YouTube Analytics, last 28 days. The newest days take time to appear.';
 const r=load('stats',renderStats);
 if(!r)return hold('stats','#statSay','Loading your YouTube numbers\u2026');
 if(r.e)return hold('stats','#statSay',r.e.message,true);
 const {days,totals:t,top}=r.d;
 if(!t||!days.length)return hold('stats','#statSay','No views in the last 28 days yet. Post a video and check back in a couple of days.');
 $('#stats .panel').classList.remove('empty');
 $('#statSay').textContent=top[0]?`\u201C${top[0].title}\u201D is your most viewed video.`:'Your channel over the last 28 days.';
 $('#nums').innerHTML=`<div><dt>Views</dt><dd>${kf(t.views)}</dd></div><div><dt>Average watched</dt><dd>${Math.round(t.averageViewPercentage)}%</dd></div><div><dt>Subscribers gained</dt><dd>${nf(t.subscribersGained)}</dd></div>`;
 $('#barsTitle').textContent='Top videos by views';
 $('#bars').innerHTML=top.map(v=>`<div class="hb"><span title="${esc(v.title).replace(/"/g,'&quot;')}">${esc(v.title)}</span><span><i style="width:${top[0].views?v.views/top[0].views*100:0}%;--c:var(--yt)"></i></span><span>${kf(v.views)}</span></div>`).join('');
 if(days.length>1)drawLine(days.map(d=>d.views),days.map(d=>day(d.day)),'var(--yt)');else $('#line').textContent=`${day(days[0].day)}: ${nf(days[0].views)} views`;
};
YT.revenue=()=>{
 $('#revNote').textContent='YouTube only, in US dollars. These are estimates, and YouTube adjusts them after each month ends.';
 if(!YT.state.can.revenue)return hold('revenue','#revSay','YouTube is connected. Your ad revenue needs its own permission.');
 const r=load('revenue',renderRev);
 if(!r)return hold('revenue','#revSay','Loading your YouTube earnings\u2026');
 if(r.e)return hold('revenue','#revSay',r.e.message,r.e.code!=='not_monetized');
 const m=r.d.months;if(!m.length)return hold('revenue','#revSay','YouTube has no revenue to show for the last six months.');
 const last=m.at(-1),ad=m.map(x=>x.estimatedAdRevenue||0);
 $('#revenue .panel').classList.remove('empty');
 $('#revSay').textContent=`YouTube estimates ${usd(last.estimatedAdRevenue||0)} in ad revenue for ${month(last.month,'long')}.`;
 $('#legend').innerHTML='';
 drawCols(['yt'],m.map(x=>month(x.month)),{yt:ad},ad);
 $('#revTable').innerHTML=`<table><thead><tr><th>Month</th><th>Ad revenue</th><th>All revenue</th><th>Playback CPM</th></tr></thead><tbody>${[...m].reverse().map(x=>`<tr><th>${month(x.month,'long')}</th><td>${usd(x.estimatedAdRevenue||0)}</td><td>${usd(x.estimatedRevenue||0)}</td><td>${usd(x.playbackBasedCpm||0)}</td></tr>`).join('')}</tbody></table>`;
};

/* ---------- Post ---------- */
YT.newFile=()=>{if(!YT.busy)YT.job=null};
YT.badge=()=>{const j=YT.job;return !j?'YouTube':j.error?'Not posted':j.done?icon('check')+'On YouTube':`Uploading ${j.pct}%`};
YT.post=()=>{
 const j=YT.job,b=$('#postBtn'),n=$('#postNote');b.disabled=YT.busy;
 if(!S.posted){b.textContent=S.file?'Post to YouTube':'Choose a video';n.textContent=S.file?'YouTube is live. Other platforms are still a demo.':'YouTube is connected. Add a real video to post it.';return}
 if(!j)return;
 if(j.error){$('#postTitle span').textContent='Not posted yet.';b.textContent='Try again';n.textContent=j.error;return}
 if(!j.done){$('#postTitle span').textContent='On its way.';b.textContent=`Uploading ${j.pct}%`;n.textContent='Keep this page open until the upload finishes.';return}
 $('#postTitle span').textContent='It\u2019s on YouTube.';b.textContent='See how reels perform';
 n.replaceChildren(el('a','Open your video',{href:'https://www.youtube.com/watch?v='+encodeURIComponent(j.done.videoId),target:'_blank',rel:'noopener'}),` ${{private:'Only you can see it.',unlisted:'Anyone with the link can see it.',public:'Everyone can see it.'}[j.done.privacy]||''} YouTube may take a few minutes to process it.`);
};
const form=$('#ytForm');
YT.ask=()=>{
 if(YT.busy)return;
 if(!S.file){go('upload');return toast('Choose the video you want to post')}
 if(!YT.state.can.upload)return toast('Connect YouTube again and allow uploads.');
 const [title,...rest]=(S.edits[`${S.cat}-yt-${S.tone}`]??caption(S.cat,'yt',S.tone)).split('\n');
 if(form.dataset.for!==S.cat+S.tone+title){form.dataset.for=S.cat+S.tone+title;$('#ytTitle').value=[...title].slice(0,100).join('');$('#ytDesc').value=rest.join('\n').trim()}
 $$('[name=kids]').forEach(r=>r.checked=false);$('[name=privacy][value=private]').checked=true;
 $('#ytWho').textContent=`${S.file.name} will go to ${YT.state.channel?.title||'your channel'}.`;$('#ytErr').textContent='';label();form.showModal();
};
const label=()=>$('#ytSend').textContent={private:'Post privately',unlisted:'Post as unlisted',public:'Post publicly'}[$('[name=privacy]:checked').value];
$$('[name=privacy]').forEach(r=>r.onchange=label);
$('#ytCancel').onclick=()=>form.close();
$('form',form).onsubmit=e=>{
 e.preventDefault();const title=$('#ytTitle').value.trim(),description=$('#ytDesc').value.trim(),kids=$('[name=kids]:checked')?.value;
 const bad=!title?['Add a title.','#ytTitle']:/[<>]/.test(title+description)?['Remove < and > from the title and description.','#ytTitle']:new Blob([description]).size>5000?['Shorten the description.','#ytDesc']:!kids?['Say whether the video is made for kids.','[name=kids]']:null;
 if(bad){$('#ytErr').textContent=bad[0];return $(bad[1]).focus()}
 form.close();send(S.file,{title,description,privacy:$('[name=privacy]:checked').value,madeForKids:kids==='yes'});
};
const pause=ms=>new Promise(r=>setTimeout(r,ms));
async function send(file,details){
 YT.busy=true;YT.job={pct:0};launch();
 try{
  const u=await call('/api/youtube/uploads',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...details,size:file.size,type:file.type})});
  let from=0,fails=0,check=false;
  while(!YT.job.done){
   try{
    // After a hiccup, ask YouTube what arrived before sending more.
    const r=await call(`/api/youtube/uploads/${u.id}?from=${from}`,{method:'PUT',body:check?new Blob([]):file.slice(from,from+u.chunk)});
    if(r.videoId){YT.job={pct:100,done:r};break}
    if(!check&&r.next<=from)throw Object.assign(new Error('The upload is not moving. Try again.'),{code:'retry'});
    if(r.next>from)fails=0;
    from=r.next;check=false;YT.job.pct=Math.min(99,Math.floor(from/file.size*100));
   }catch(e){if(!['offline','retry','busy'].includes(e.code)||++fails>5)throw e;check=true;await pause(calm.matches?800:600*2**fails)}
   renderPost();
  }
 }catch(e){YT.job={error:e.message};S.posted=true}
 YT.busy=false;$('#postBtn').disabled=false;renderPost();
 if(YT.job.done){YT.data={};toast('Your video is on YouTube')}
}
const click=$('#postBtn').onclick;
$('#postBtn').onclick=e=>{if(YT.on&&YT.job?.error&&S.on.has('yt')){S.posted=false;return YT.ask()}click(e)};
form.addEventListener('close',()=>renderPost());
addEventListener('beforeunload',e=>{if(YT.busy)e.preventDefault()});

/* ---------- Start ---------- */
const line=new BroadcastChannel('socials-youtube'),result=new URLSearchParams(location.search).get('youtube');
line.onmessage=e=>{if(e.data?.result){line.postMessage({got:true});finish(e.data.result)}};
if(result){
 history.replaceState(null,'',location.pathname+location.hash);
 let heard=false;const mine=line.onmessage;line.onmessage=e=>{if(e.data?.got)heard=true};
 line.postMessage({result});
 setTimeout(()=>{line.onmessage=mine;if(heard)window.close();finish(result)},500);
}else refresh();
}
