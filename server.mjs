// Local server: serves the site and talks to YouTube, so keys and tokens never reach the page.
import http from 'node:http';
import {readdir,readFile,writeFile,mkdir,rm,chmod,rename} from 'node:fs/promises';
import {randomBytes,createHash} from 'node:crypto';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const HERE=path.dirname(fileURLToPath(import.meta.url)),env=process.env;
const PORT=+(env.PORT||5178),ORIGIN=`http://localhost:${PORT}`,REDIRECT=ORIGIN+'/auth/youtube/callback';
const ID=env.GOOGLE_CLIENT_ID?.trim(),SECRET=env.GOOGLE_CLIENT_SECRET?.trim();
// Tests point these at a stand-in for Google.
const AUTH=env.TEST_GOOGLE||'https://accounts.google.com',TOKEN=env.TEST_GOOGLE||'https://oauth2.googleapis.com',
 API=env.TEST_GOOGLE||'https://www.googleapis.com',STATS=env.TEST_GOOGLE||'https://youtubeanalytics.googleapis.com';
const DATA=env.DATA_DIR||path.join(HERE,'.data'),STORE=path.join(DATA,'youtube.json');
const S='https://www.googleapis.com/auth/';
const SCOPE={upload:S+'youtube.upload',read:S+'youtube.readonly',stats:S+'yt-analytics.readonly',money:S+'yt-analytics-monetary.readonly'};
// Only files the build produced can be served.
const DIST=path.join(HERE,'dist'),TYPES={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.webp':'image/webp','.jpg':'image/jpeg','.woff2':'font/woff2','.svg':'image/svg+xml'};
let FILES={};
// Read again on every page load, so a new build shows up without a restart.
async function findFiles(){
 const f={};
 for(const n of await readdir(DIST,{recursive:true}).catch(()=>[])){const type=TYPES[path.extname(n)];if(type)f['/'+n.split(path.sep).join('/')]=[n,type]}
 if(f['/index.html'])f['/']=f['/index.html'];FILES=f;
}
await findFiles();
if(!FILES['/'])console.log('The site has not been built yet. Run npm install, then npm start.');
const CHUNK=8*1024*1024;

class Oops extends Error{constructor(status,code,message){super(message);this.status=status;this.code=code}}

/* ---------- Saved sign-in ---------- */
let saved=null;try{saved=JSON.parse(await readFile(STORE,'utf8'))}catch{}
async function save(next){
 saved=next;
 if(!next)return rm(STORE,{force:true});
 await mkdir(DATA,{recursive:true,mode:0o700});await writeFile(STORE+'.tmp',JSON.stringify(next),{mode:0o600});await chmod(STORE+'.tmp',0o600);await rename(STORE+'.tmp',STORE);
}
const need=(k,m)=>{if(!saved)throw new Oops(401,'sign_in','Connect YouTube first.');if(!can(k))throw new Oops(403,'permission',m)};
const can=k=>!!saved?.scope?.split(' ').includes(SCOPE[k]);
async function tokenCall(params){
 const r=await fetch(TOKEN+'/token',{method:'POST',body:new URLSearchParams({client_id:ID,client_secret:SECRET,...params})});
 const j=await r.json().catch(()=>({}));
 if(!r.ok)throw Object.assign(new Oops(401,'sign_in','Google did not accept the sign-in. Connect YouTube again.'),{google:j.error});
 return j;
}
let refreshing=null;
async function access(){
 if(!saved)throw new Oops(401,'sign_in','Connect YouTube first.');
 if(saved.access_token&&saved.expires>Date.now()+60_000)return saved.access_token;
 refreshing??=(async()=>{
  const had=saved;
  try{const t=await tokenCall({grant_type:'refresh_token',refresh_token:had.refresh_token});
   if(saved!==had)throw new Oops(401,'sign_in','Connect YouTube first.');
   await save({...had,access_token:t.access_token,expires:Date.now()+t.expires_in*1000,scope:t.scope||had.scope,refresh_token:t.refresh_token||had.refresh_token})}
  catch(e){if(e.google==='invalid_grant'){if(saved===had)await save(null);throw new Oops(401,'sign_in','Your YouTube sign-in expired. Connect it again.')}throw e}
 })().finally(()=>refreshing=null);
 await refreshing;return saved.access_token;
}

/* ---------- YouTube calls ---------- */
function explain(status,j){
 const why=j?.error?.errors?.[0]?.reason||j?.error?.status||'';
 if(status===401)return new Oops(401,'sign_in','YouTube signed you out. Connect it again.');
 if(/quota|rateLimit|uploadLimitExceeded/i.test(why))return new Oops(429,'limit',why==='uploadLimitExceeded'?'This channel has reached YouTube\u2019s upload limit. Try again tomorrow.':'YouTube\u2019s daily limit is used up. Try again tomorrow.');
 if(why==='youtubeSignupRequired')return new Oops(403,'no_channel','This Google account has no YouTube channel. Create one, then connect again.');
 if(why==='accessNotConfigured'||why==='SERVICE_DISABLED')return new Oops(403,'api_off','Turn on both YouTube APIs in Google Cloud, wait a few minutes, then try again.');
 if(status===403)return new Oops(403,'forbidden','YouTube refused this request. Your account may not have access to it.');
 return new Oops(502,'youtube',j?.error?.message?`YouTube said: ${j.error.message}`:'YouTube did not respond properly. Try again.');
}
async function yt(url,opt={}){
 const r=await fetch(url,{...opt,headers:{...opt.headers,Authorization:'Bearer '+await access()}});
 const j=await r.json().catch(()=>null);if(!r.ok)throw explain(r.status,j);return j;
}
const q=o=>new URLSearchParams(o).toString();
async function report(o){
 const j=await yt(`${STATS}/v2/reports?${q({ids:'channel==MINE',...o})}`),cols=(j.columnHeaders||[]).map(c=>c.name);
 return (j.rows||[]).map(r=>Object.fromEntries(r.map((v,i)=>[cols[i],v])));
}
const ymd=d=>d.toISOString().slice(0,10),ago=n=>ymd(new Date(Date.now()-n*864e5));
async function channel(){
 const j=await yt(`${API}/youtube/v3/channels?${q({part:'snippet',mine:'true'})}`),c=j.items?.[0];
 if(!c)throw new Oops(403,'no_channel','This Google account has no YouTube channel. Create one, then connect again.');
 return {id:c.id,title:c.snippet.title};
}
async function stats(){
 need('stats','Connect again and allow access to YouTube Analytics.');
 const range={startDate:ago(28),endDate:ago(0)};
 const [days,totals,top]=await Promise.all([
  report({...range,metrics:'views',dimensions:'day',sort:'day'}),
  report({...range,metrics:'views,averageViewPercentage,subscribersGained,likes'}),
  report({...range,metrics:'views',dimensions:'video',sort:'-views',maxResults:'5'})]);
 let names={};
 if(top.length){const v=await yt(`${API}/youtube/v3/videos?${q({part:'snippet',id:top.map(t=>t.video).join(',')})}`);names=Object.fromEntries((v.items||[]).map(i=>[i.id,i.snippet.title]))}
 return {days,totals:totals[0]||null,top:top.map(t=>({id:t.video,views:t.views,title:names[t.video]||'Deleted or hidden video'}))};
}
async function revenue(){
 need('money','Allow access to your ad revenue first.');
 const n=new Date(),first=k=>ymd(new Date(Date.UTC(n.getUTCFullYear(),n.getUTCMonth()-k,1))),metrics='estimatedAdRevenue,estimatedRevenue,playbackBasedCpm';
 try{
  // Monthly reports must start and end on the first of a month.
  const months=await report({startDate:first(5),endDate:first(0),dimensions:'month',metrics,sort:'month',currency:'USD'}),now=first(0).slice(0,7);
  if(!months.some(m=>m.month===now)){const [m]=await report({startDate:first(0),endDate:ymd(n),metrics,currency:'USD'});if(m)months.push({month:now,...m})}
  return {months};
 }catch(e){if(e.code==='forbidden')throw new Oops(403,'not_monetized','YouTube has no revenue data for this channel. It appears once the channel joins the YouTube Partner Program.');throw e}
}

/* ---------- Upload, in resumable pieces ---------- */
const uploads=new Map();
async function startUpload(b){
 need('upload','Connect again and allow uploads.');
 const title=String(b.title??'').trim(),description=String(b.description??'').trim(),bad=m=>{throw new Oops(400,'details',m)};
 if(!title)bad('Add a title.');if([...title].length>100)bad('Shorten the title to 100 characters.');
 if(Buffer.byteLength(description)>5000)bad('Shorten the description.');
 if(/[<>]/.test(title+description))bad('YouTube does not allow < or > in the title or description.');
 if(!['private','unlisted','public'].includes(b.privacy))bad('Choose who can see the video.');
 if(typeof b.madeForKids!=='boolean')bad('Say whether the video is made for kids.');
 if(!Number.isSafeInteger(b.size)||b.size<1||!/^video\/[\w.+-]+$/.test(b.type))bad('Choose a video file.');
 const r=await fetch(`${API}/upload/youtube/v3/videos?${q({uploadType:'resumable',part:'snippet,status'})}`,{method:'POST',
  headers:{Authorization:'Bearer '+await access(),'Content-Type':'application/json; charset=UTF-8','X-Upload-Content-Length':String(b.size),'X-Upload-Content-Type':b.type},
  body:JSON.stringify({snippet:{title,description,categoryId:'17'},status:{privacyStatus:b.privacy,selfDeclaredMadeForKids:b.madeForKids}})});
 if(!r.ok)throw explain(r.status,await r.json().catch(()=>null));
 const url=r.headers.get('location');if(!url)throw new Oops(502,'youtube','YouTube did not start the upload. Try again.');
 for(const [k,u] of uploads)if(Date.now()-u.at>864e5)uploads.delete(k);
 const id=randomBytes(16).toString('hex');uploads.set(id,{url,size:b.size,type:b.type,at:Date.now()});return {id,chunk:CHUNK};
}
async function sendPiece(id,from,body){
 const u=uploads.get(id);if(!u)throw new Oops(404,'gone','That upload is no longer active. Start it again.');
 if(u.done)return u.done;
 if(u.busy)throw new Oops(409,'busy','That upload is already sending.');
 u.busy=true;
 try{
  // An empty piece asks YouTube how much has arrived.
  if(body.length&&(!Number.isSafeInteger(from)||from<0||from+body.length>u.size))throw new Oops(400,'range','That piece does not fit the file.');
  const r=await fetch(u.url,{method:'PUT',redirect:'manual',body,headers:{Authorization:'Bearer '+await access(),'Content-Type':u.type,'Content-Range':body.length?`bytes ${from}-${from+body.length-1}/${u.size}`:`bytes */${u.size}`}});
  if(r.status===308){await r.arrayBuffer();const m=/bytes=0-(\d+)/.exec(r.headers.get('range')||'');return {next:m?+m[1]+1:0}}
  const j=await r.json().catch(()=>null);
  if(r.status===404||r.status===410){uploads.delete(id);throw new Oops(410,'gone','YouTube closed this upload. Start it again.')}
  if(r.status>=500)throw new Oops(503,'retry','YouTube is busy. Trying again.');
  if(!r.ok){uploads.delete(id);throw explain(r.status,j)}
  if(!j?.id)throw new Oops(503,'retry','YouTube did not confirm the upload yet.');
  return u.done={videoId:j.id,privacy:j.status?.privacyStatus||null};
 }finally{u.busy=false}
}

/* ---------- Sign in ---------- */
const pending=new Map();
function signIn(money){
 const state=randomBytes(24).toString('base64url'),verifier=randomBytes(48).toString('base64url');
 for(const [k,p] of pending)if(Date.now()-p.at>6e5)pending.delete(k);
 pending.set(state,{verifier,money,at:Date.now()});
 const scope=[SCOPE.upload,SCOPE.read,SCOPE.stats,...(money||can('money')?[SCOPE.money]:[])].join(' ');
 return {state,url:`${AUTH}/o/oauth2/v2/auth?${q({client_id:ID,redirect_uri:REDIRECT,response_type:'code',scope,state,access_type:'offline',include_granted_scopes:'true',prompt:'consent',code_challenge:createHash('sha256').update(verifier).digest('base64url'),code_challenge_method:'S256'})}`};
}
async function callback(p,cookie){
 const state=p.get('state')||'',job=pending.get(state);pending.delete(state);
 if(!job||Date.now()-job.at>6e5||!cookie.split(/;\s*/).includes('yt_state='+state))return 'expired';
 if(p.get('error'))return 'cancelled';
 const before=saved;
 try{
  const t=await tokenCall({grant_type:'authorization_code',code:p.get('code')||'',redirect_uri:REDIRECT,code_verifier:job.verifier});
  if(!t.refresh_token)return 'failed';
  saved={access_token:t.access_token,refresh_token:t.refresh_token,expires:Date.now()+t.expires_in*1000,scope:t.scope||''};
  if(!can('read')){saved=before;return 'permission'}
  await save({...saved,channel:await channel()});return job.money?'revenue':'connected';
 }catch(e){saved=before;console.error('Sign-in failed:',e.google||e.code||e.message);return e.code==='no_channel'?'no_channel':e.code==='api_off'?'api_off':'failed'}
}
async function disconnect(){
 const t=saved?.refresh_token;await save(null);uploads.clear();
 let revoked=!t;if(t)try{revoked=(await fetch(TOKEN+'/revoke',{method:'POST',body:new URLSearchParams({token:t})})).ok}catch{}
 return {connected:false,revoked};
}
const status=()=>({configured:!!(ID&&SECRET),connected:!!saved,channel:saved?.channel||null,can:{upload:can('upload'),stats:can('stats'),revenue:can('money')}});

/* ---------- Requests ---------- */
async function read(req,max){const a=[];let n=0;for await(const c of req){n+=c.length;if(n>max)throw new Oops(413,'too_big','That request is too large.');a.push(c)}return Buffer.concat(a)}
const server=http.createServer(async(req,res)=>{
 const send=(code,body,h={})=>{res.writeHead(code,{'Content-Type':'application/json','Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...h});res.end(typeof body==='string'||Buffer.isBuffer(body)?body:JSON.stringify(body))};
 try{
  // Only this Mac's own page may use the server.
  if(![`localhost:${PORT}`,`127.0.0.1:${PORT}`].includes(req.headers.host))throw new Oops(403,'host','Open the site at '+ORIGIN);
  const url=new URL(req.url,ORIGIN),at=url.pathname,m=req.method;
  if(m==='GET'&&req.headers.host.startsWith('127.'))return send(302,'',{Location:ORIGIN+req.url});
  if(m==='GET'&&at==='/')await findFiles();
  if(m==='GET'&&FILES[at])return send(200,await readFile(path.join(DIST,FILES[at][0])),{'Content-Type':FILES[at][1],...(at.startsWith('/assets/')?{'Cache-Control':'max-age=31536000, immutable'}:at.startsWith('/photos/')?{'Cache-Control':'max-age=86400'}:{}),'X-Frame-Options':'DENY','Referrer-Policy':'strict-origin-when-cross-origin'});
  if(at.startsWith('/api/')&&req.headers['x-socials-handler']!=='1')throw new Oops(403,'origin','Use the site to do this.');
  if(m!=='GET'&&req.headers.origin!==ORIGIN)throw new Oops(403,'origin','Use the site to do this.');
  if(m==='GET'&&at==='/api/youtube/status')return send(200,status());
  if(m==='GET'&&at==='/auth/youtube'){
   if(!ID||!SECRET)return send(302,'',{Location:'/?youtube=setup'});
   const go=signIn(url.searchParams.has('revenue'));return send(302,'',{Location:go.url,'Set-Cookie':`yt_state=${go.state}; HttpOnly; SameSite=Lax; Path=/auth/youtube; Max-Age=600`});
  }
  if(m==='GET'&&at==='/auth/youtube/callback')return send(302,'',{Location:'/?youtube='+await callback(url.searchParams,req.headers.cookie||''),'Set-Cookie':'yt_state=; HttpOnly; SameSite=Lax; Path=/auth/youtube; Max-Age=0'});
  if(m==='POST'&&at==='/api/youtube/disconnect')return send(200,await disconnect());
  if(m==='GET'&&at==='/api/youtube/stats')return send(200,await stats());
  if(m==='GET'&&at==='/api/youtube/revenue')return send(200,await revenue());
  if(m==='POST'&&at==='/api/youtube/uploads'){let b;try{b=JSON.parse(await read(req,65536))}catch(e){if(e instanceof Oops)throw e;throw new Oops(400,'details','The video details could not be read.')}return send(200,await startUpload(b||{}))}
  const up=/^\/api\/youtube\/uploads\/([0-9a-f]{32})$/.exec(at);
  if(m==='PUT'&&up)return send(200,await sendPiece(up[1],+url.searchParams.get('from'),await read(req,CHUNK)));
  throw new Oops(404,'not_found','Not found.');
 }catch(e){
  if(!(e instanceof Oops))console.error(e.name+': '+e.message);
  if(res.headersSent)return res.end();
  const o=e instanceof Oops?e:new Oops(503,'offline','Could not reach YouTube. Check your internet connection.');
  send(o.status,{code:o.code,message:o.message});
 }
});
server.listen(PORT,'127.0.0.1',()=>console.log(`Socials Handler is running at ${ORIGIN}${ID&&SECRET?'':' (YouTube keys not set up yet)'}`));
