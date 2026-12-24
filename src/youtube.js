// Real YouTube connection. The local server holds the keys; this file only asks and keeps track.
import {useCallback,useEffect,useRef,useState} from 'react';
async function call(url,opt={}){
 let r;try{r=await fetch(url,{...opt,headers:{'X-Socials-Handler':'1',...opt.headers}})}catch{throw Object.assign(new Error('The site’s local server is not running. Start it, then try again.'),{code:'offline'})}
 const j=await r.json().catch(()=>null);
 if(!r.ok||!j)throw Object.assign(new Error(j?.message||'Something went wrong. Try again.'),{code:j?.code||'unknown'});
 return j;
}
const SAY={connected:'YouTube connected',revenue:'Ad revenue access added',cancelled:'YouTube was not connected.',expired:'That sign-in timed out. Try again.',permission:'YouTube needs all the ticked permissions. Try again.',no_channel:'This Google account has no YouTube channel.',api_off:'Turn on both YouTube APIs in Google Cloud, then try again.',setup:'YouTube keys are missing. Follow SETUP-YOUTUBE.md first.',failed:'Google did not accept the sign-in. Try again.'};
const pause=ms=>new Promise(r=>setTimeout(r,ms));

export function useYouTube({toast,go}){
 const [state,setState]=useState(null),[live,setLive]=useState({}),[job,setJob]=useState(null),[busy,setBusy]=useState(false);
 const wait=useRef({}),use=useRef();use.current={toast,go};
 const refresh=useCallback(async()=>{let s=null;try{s=await call('/api/youtube/status')}catch{}wait.current={};setLive({});setState(s);return s},[]);
 // Numbers load the first time a screen needs them. An answer that arrives after a refresh is dropped.
 const load=useCallback(kind=>{
  if(wait.current[kind])return;const mine=wait.current[kind]={};
  call('/api/youtube/'+kind).then(d=>({d}),e=>({e})).then(r=>{
   if(wait.current[kind]!==mine)return;
   if(r.e?.code==='sign_in'){use.current.toast(r.e.message);return refresh()}
   setLive(l=>({...l,[kind]:r}))});
 },[refresh]);
 const retry=kind=>{delete wait.current[kind];setLive(l=>({...l,[kind]:undefined}));load(kind)};
 const connect=money=>{
  if(!state)return toast('The YouTube connection needs the site’s own server. Run npm start.');
  if(!state.configured)return toast('YouTube keys are missing. Follow SETUP-YOUTUBE.md first.');
  const url='/auth/youtube'+(money?'?revenue':'');
  // A separate window keeps the chosen video and edits safe.
  if(!window.open(url,'youtube','width=560,height=720'))location.href=url;
 };
 const disconnect=async()=>{
  try{const r=await call('/api/youtube/disconnect',{method:'POST'});await refresh();toast(r.revoked?'YouTube disconnected':'Signed out here. Also remove access in your Google account.')}catch(e){toast(e.message)}
 };
 async function upload(file,details){
  setBusy(true);setJob({pct:0});
  try{
   const u=await call('/api/youtube/uploads',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...details,size:file.size,type:file.type})});
   let from=0,fails=0,check=false;
   for(;;){
    try{
     // After a hiccup, ask YouTube what arrived before sending more.
     const r=await call(`/api/youtube/uploads/${u.id}?from=${from}`,{method:'PUT',body:check?new Blob([]):file.slice(from,from+u.chunk)});
     if(r.videoId){setJob({pct:100,done:r});break}
     if(!check&&r.next<=from)throw Object.assign(new Error('The upload is not moving. Try again.'),{code:'retry'});
     if(r.next>from)fails=0;
     from=r.next;check=false;setJob({pct:Math.min(99,Math.floor(from/file.size*100))});
    }catch(e){if(!['offline','retry','busy'].includes(e.code)||++fails>5)throw e;check=true;await pause(600*2**fails)}
   }
   wait.current={};setLive({});toast('Your video is on YouTube');
  }catch(e){setJob({error:e.message})}
  setBusy(false);
 }
 useEffect(()=>{if(!busy)return;const stay=e=>e.preventDefault();addEventListener('beforeunload',stay);return()=>removeEventListener('beforeunload',stay)},[busy]);
 useEffect(()=>{
  const line=new BroadcastChannel('socials-youtube'),result=new URLSearchParams(location.search).get('youtube');let heard=false,t;
  const finish=async r=>{await refresh();use.current.toast(SAY[r]||SAY.failed);if(r==='connected')use.current.go('stats',true);if(r==='revenue')use.current.go('revenue',true)};
  line.onmessage=e=>{if(e.data?.got)heard=true;if(e.data?.result){line.postMessage({got:true});finish(e.data.result)}};
  if(result){history.replaceState(null,'',location.pathname+location.hash);line.postMessage({result});t=setTimeout(()=>{if(heard)window.close();finish(result)},500)}else refresh();
  return()=>{line.close();clearTimeout(t)};
 },[refresh]);
 return {on:!!state?.connected,channel:state?.channel?.title,can:state?.can||{},live,load,retry,job,busy,connect,disconnect,upload,forget:()=>{if(!busy)setJob(null)}};
}
