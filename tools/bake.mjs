// Redraw the gear pictures: node tools/bake.mjs, then open http://localhost:5190
import http from 'node:http';import {readFile,writeFile} from 'node:fs/promises';import path from 'node:path';
const D=import.meta.dirname,PAGES={'/':['bake.html','text/html'],'/gear-models.js':['gear-models.js','text/javascript']};
http.createServer(async(q,s)=>{const m=/^\/save\/([a-z]+(-spin)?\.webp)$/.exec(q.url);
 if(m&&q.method==='POST'&&q.headers.origin==='http://localhost:5190'){const c=[];for await(const x of q)c.push(x);await writeFile(path.join(D,'../gear',m[1]),Buffer.concat(c));return s.end('ok')}
 const p=PAGES[q.url];if(!p){s.writeHead(404);return s.end()}s.writeHead(200,{'Content-Type':p[1]});s.end(await readFile(path.join(D,p[0])))}).listen(5190,'127.0.0.1');
