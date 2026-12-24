import test,{before,after} from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdtemp,readFile,stat,rm} from 'node:fs/promises';
import {createHash,randomBytes} from 'node:crypto';
import http from 'node:http';
import os from 'node:os';import path from 'node:path';
import {fakeGoogle} from './fake-google.mjs';
const PORT=5391,B=`http://localhost:${PORT}`,H={'X-Socials-Handler':'1',Origin:B};let g,srv,dir;
const start=()=>new Promise((ok,no)=>{srv=spawn(process.execPath,['server.mjs'],{cwd:path.join(import.meta.dirname,'..'),env:{PATH:process.env.PATH,PORT,DATA_DIR:dir,TEST_GOOGLE:g.url,GOOGLE_CLIENT_ID:'test-id',GOOGLE_CLIENT_SECRET:'test-secret'},stdio:['ignore','pipe','inherit']});srv.stdout.once('data',ok);srv.once('exit',no)});
const stop=()=>new Promise(r=>{srv.removeAllListeners('exit');srv.once('exit',r);srv.kill()});
before(async()=>{dir=await mkdtemp(path.join(os.tmpdir(),'sh-'));g=await fakeGoogle();await start()});
after(async()=>{await stop();g.close();await rm(dir,{recursive:true})});
const api=async(p,o={})=>{const r=await fetch(B+p,{...o,headers:{...H,...o.headers}});return {status:r.status,...await r.json()}};
async function signIn(q=''){
 const a=await fetch(B+'/auth/youtube'+q,{redirect:'manual'}),cookie=a.headers.get('set-cookie').split(';')[0];
 const back=(await fetch(a.headers.get('location'),{redirect:'manual'})).headers.get('location');
 return {back,cookie,ask:new URL(a.headers.get('location')),finish:async(c=cookie)=>(await fetch(back,{redirect:'manual',headers:{Cookie:c}})).headers.get('location')};
}
const good={title:'Easy run',description:'Say a sentence',privacy:'private',madeForKids:false,size:10,type:'video/mp4'};

test('secrets and project files are never served',async()=>{for(const p of ['/.env','/.data/youtube.json','/server.mjs','/%2e%2e/.env','/package.json','/src/main.jsx','/assets/../../server.mjs','/node_modules/react/package.json'])assert.equal((await fetch(B+p)).status,404)});
test('the built page and every file it names are served',async()=>{const r=await fetch(B+'/'),h=await r.text();assert.equal(r.status,200);assert.equal(r.headers.get('x-frame-options'),'DENY');
 const files=[...h.matchAll(/(?:src|href)="(\/[^"]+)"/g)].map(x=>x[1]);assert.ok(files.some(f=>f.endsWith('.js'))&&files.some(f=>f.endsWith('.css')));for(const f of files)assert.equal((await fetch(B+f)).status,200,f)});
test('other websites cannot use the server',async()=>{
 assert.equal((await fetch(B+'/api/youtube/status')).status,403);
 assert.equal((await api('/api/youtube/disconnect',{method:'POST',headers:{Origin:'https://evil.example'}})).status,403);
 const code=await new Promise(r=>http.get({port:PORT,host:'127.0.0.1',headers:{Host:'evil.example'}},x=>{x.resume();r(x.statusCode)}));assert.equal(code,403)});
test('stats need a sign-in',async()=>assert.equal((await api('/api/youtube/stats')).code,'sign_in'));
test('a sign-in started elsewhere is refused',async()=>{const s=await signIn();assert.match(await s.finish('yt_state=wrong'),/expired/);assert.equal((await api('/api/youtube/status')).connected,false)});
test('sign-in works once, is stored privately and leaves out revenue',async()=>{
 const s=await signIn();assert.doesNotMatch(s.ask.searchParams.get('scope'),/monetary/);
 assert.match(await s.finish(),/connected/);assert.match(await s.finish(),/expired/);
 const st=await api('/api/youtube/status');assert.equal(st.channel.title,'Test Run Club');assert.deepEqual(st.can,{upload:true,stats:true,revenue:false});
 assert.doesNotMatch(JSON.stringify(st),/access|refresh/);
 assert.equal((await stat(path.join(dir,'youtube.json'))).mode&0o777,0o600)});
test('stats load',async()=>{const s=await api('/api/youtube/stats');assert.equal(s.totals.views,1200);assert.equal(s.top.length,3);assert.ok(s.days.length>20)});
test('revenue needs its own permission, then loads this month too',async()=>{
 assert.equal((await api('/api/youtube/revenue')).code,'permission');
 const s=await signIn('?revenue');assert.match(await s.finish(),/revenue/);
 const r=await api('/api/youtube/revenue');assert.equal(r.months.length,6);assert.equal(r.months.at(-1).month,new Date().toISOString().slice(0,7));
 g.monetized=false;assert.equal((await api('/api/youtube/revenue')).code,'not_monetized');g.monetized=true});
test('bad video details are refused',async()=>{
 for(const x of [{title:''},{title:'x'.repeat(101)},{title:'a<b'},{privacy:undefined},{madeForKids:undefined},{description:'é'.repeat(2501)},{type:'text/plain'},{size:0}])
  assert.equal((await api('/api/youtube/uploads',{method:'POST',body:JSON.stringify({...good,...x})})).code,'details',JSON.stringify(x).slice(0,60))});
test('an interrupted upload resumes and arrives intact',async()=>{
 const file=randomBytes(20*1024*1024+123),u=await api('/api/youtube/uploads',{method:'POST',body:JSON.stringify({...good,size:file.length})});
 let from=0,check=false,hiccups=0,r;
 for(let i=0;i<12;i++){r=await api(`/api/youtube/uploads/${u.id}?from=${from}`,{method:'PUT',body:check?Buffer.alloc(0):file.subarray(from,from+u.chunk)});
  if(r.videoId)break;if(r.code==='retry'){hiccups++;check=true;continue}from=r.next;check=false}
 assert.equal(r.videoId,'vid123');assert.equal(hiccups,1);assert.equal(g.log.uploads[0],createHash('sha256').update(file).digest('hex'));
 assert.deepEqual(g.log.meta.status,{privacyStatus:'private',selfDeclaredMadeForKids:false});
 const again=await api(`/api/youtube/uploads/${u.id}?from=0`,{method:'PUT',body:Buffer.alloc(0)});assert.equal(again.videoId,'vid123');assert.equal(g.log.uploads.length,1)});
test('sign-in survives a restart and refreshes once',async()=>{
 g.expiresIn=1;await (await signIn()).finish();g.expiresIn=3600;const n=g.log.refreshes;await stop();await start();
 const r=await api('/api/youtube/stats');assert.equal(r.status,200);assert.equal(g.log.refreshes,n+1)});
test('disconnect revokes access and deletes the sign-in',async()=>{
 const token=JSON.parse(await readFile(path.join(dir,'youtube.json'))).refresh_token,r=await api('/api/youtube/disconnect',{method:'POST'});
 assert.equal(r.revoked,true);assert.ok(g.log.revoked.includes(token));await assert.rejects(stat(path.join(dir,'youtube.json')))});
test('an expired sign-in asks to connect again',async()=>{g.expiresIn=1;await (await signIn()).finish();g.expireRefresh=true;assert.equal((await api('/api/youtube/stats')).code,'sign_in');assert.equal((await api('/api/youtube/status')).connected,false)});
