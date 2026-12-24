// Stand-in for Google, for tests only. Checks requests the way Google's docs describe.
import http from 'node:http';
import {createHash} from 'node:crypto';
export function fakeGoogle({port=0,monetized=true}={}){
 const log={revoked:[],uploads:[],refreshes:0,meta:null},codes=new Map(),live=new Map();let n=0,dropped=false;
 const g={log,expireRefresh:false,monetized,port};
 const s=http.createServer(async(req,res)=>{
  const u=new URL(req.url,'http://x'),p=u.searchParams,chunks=[];for await(const c of req)chunks.push(c);
  const body=Buffer.concat(chunks),json=(c,o,h={})=>{res.writeHead(c,{'Content-Type':'application/json',...h});res.end(JSON.stringify(o))};
  const err=(c,reason,message=reason)=>json(c,{error:{message,errors:[{reason}]}});
  if(u.pathname==='/o/oauth2/v2/auth'){
   if(p.get('code_challenge_method')!=='S256'||!p.get('state')||p.get('access_type')!=='offline')return json(400,{error:'invalid_request'});
   const code='code'+ ++n;codes.set(code,{challenge:p.get('code_challenge'),scope:p.get('scope'),redirect:p.get('redirect_uri')});
   res.writeHead(302,{Location:`${p.get('redirect_uri')}?${new URLSearchParams({state:p.get('state'),code})}`});return res.end();
  }
  if(u.pathname==='/token'){
   const f=new URLSearchParams(body.toString());if(f.get('client_id')!=='test-id'||f.get('client_secret')!=='test-secret')return json(401,{error:'invalid_client'});
   let scope;
   if(f.get('grant_type')==='authorization_code'){const c=codes.get(f.get('code'));codes.delete(f.get('code'));
    if(!c||c.redirect!==f.get('redirect_uri')||createHash('sha256').update(f.get('code_verifier')||'').digest('base64url')!==c.challenge)return json(400,{error:'invalid_grant'});scope=c.scope}
   else{log.refreshes++;if(g.expireRefresh)return json(400,{error:'invalid_grant'});scope=g.scope}
   g.scope=scope;const t='access'+ ++n;live.set(t,scope);
   return json(200,{access_token:t,expires_in:g.expiresIn??3600,scope,token_type:'Bearer',...(f.get('grant_type')==='authorization_code'?{refresh_token:'refresh'+n}:{})});
  }
  if(u.pathname==='/revoke'){log.revoked.push(new URLSearchParams(body.toString()).get('token'));return json(200,{})}
  const scope=live.get((req.headers.authorization||'').replace('Bearer ',''));if(!scope)return err(401,'authError');
  if(u.pathname==='/youtube/v3/channels')return json(200,{items:[{id:'UC1',snippet:{title:'Test Run Club'}}]});
  if(u.pathname==='/youtube/v3/videos')return json(200,{items:p.get('id').split(',').map((id,i)=>({id,snippet:{title:['Easy pace test','<img src=x onerror=alert(1)> "tempo" run','First month at the gym'][i]}}))});
  if(u.pathname==='/v2/reports'){
   const m=p.get('metrics').split(','),dim=p.get('dimensions');
   if(m.some(x=>/revenue|cpm/i.test(x))&&(!scope.includes('monetary')||!g.monetized))return err(403,'forbidden');
   if(dim==='month'&&(!p.get('startDate').endsWith('-01')||!p.get('endDate').endsWith('-01')))return err(400,'badRequest');
   if(dim==='video'&&(!p.get('sort')||+p.get('maxResults')>200))return err(400,'badRequest');
   const val={views:1200,averageViewPercentage:61.4,subscribersGained:87,likes:310,estimatedAdRevenue:42.5,estimatedRevenue:51.2,playbackBasedCpm:6.1};
   const cols=[...(dim?[dim]:[]),...m].map(name=>({name}));let keys=[null];
   if(dim==='day'){keys=[];for(let d=new Date(p.get('startDate'));d<=new Date(p.get('endDate'))&&keys.length<26;d.setUTCDate(d.getUTCDate()+1))keys.push(d.toISOString().slice(0,10))}
   if(dim==='video')keys=['v1','v2','v3'];
   if(dim==='month'){keys=[];for(let d=new Date(p.get('startDate'));d<new Date(p.get('endDate'));d.setUTCMonth(d.getUTCMonth()+1))keys.push(d.toISOString().slice(0,7))}
   return json(200,{columnHeaders:cols,rows:keys.map((k,i)=>[...(dim?[k]:[]),...m.map(x=>dim==='video'?9000-i*2500:dim?Math.round(val[x]*(1+.5*Math.sin(i))*100)/100:val[x])])});
  }
  if(u.pathname==='/upload/youtube/v3/videos'&&req.method==='POST'){
   if(!scope.includes('youtube.upload'))return err(403,'insufficientPermissions');
   log.meta=JSON.parse(body);g.up={size:+req.headers['x-upload-content-length'],got:Buffer.alloc(0)};dropped=false;
   res.writeHead(200,{Location:`http://127.0.0.1:${s.address().port}/session`});return res.end();
  }
  if(u.pathname==='/session'){
   const r=req.headers['content-range'],m=/bytes (\d+)-(\d+)\/(\d+)/.exec(r);await new Promise(q=>setTimeout(q,g.slow||0));
   if(m){
    if(+m[1]!==g.up.got.length||+m[2]-+m[1]+1!==body.length)return err(400,'badRange');
    if(body.length%262144&&+m[2]+1!==+m[3])return err(400,'chunkSize');
    // Lose the second half of one piece, then fail.
    if(+m[1]>0&&!dropped){dropped=true;g.up.got=Buffer.concat([g.up.got,body.subarray(0,262144)]);res.writeHead(503);return res.end()}
    g.up.got=Buffer.concat([g.up.got,body]);
   }
   if(g.up.got.length===g.up.size){log.uploads.push(createHash('sha256').update(g.up.got).digest('hex'));return json(201,{id:'vid123',status:{privacyStatus:log.meta.status.privacyStatus}})}
   res.writeHead(308,g.up.got.length?{Range:'bytes=0-'+(g.up.got.length-1)}:{});return res.end();
  }
  json(404,{});
 });
 return new Promise(ok=>s.listen(port,'127.0.0.1',()=>ok(Object.assign(g,{url:'http://127.0.0.1:'+s.address().port,close:()=>{s.closeAllConnections();s.close()}}))));
}
if(process.argv[1]===import.meta.filename){const g=await fakeGoogle({port:+(process.env.FAKE_PORT||5999)});g.slow=700;console.log('Fake Google at '+g.url)}
