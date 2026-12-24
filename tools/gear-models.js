// 3D models for the gear pictures in /gear. Not loaded by the site: open bake.html to redraw the pictures.
import * as T from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
const canvas=document.getElementById('gear');
const r=new T.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:true});
r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.15;
const scene=new T.Scene(),pm=new T.PMREMGenerator(r);
scene.environment=pm.fromScene(new RoomEnvironment(),.04).texture;scene.environmentIntensity=.75;
const sun=new T.DirectionalLight('#fff4e6',2.4);sun.position.set(-3,5,6);scene.add(sun);
const mat=(color,o={})=>new T.MeshPhysicalMaterial({color,roughness:.5,...o});
function grain(size,n){const c=document.createElement('canvas');c.width=c.height=size;const x=c.getContext('2d');x.fillStyle='#777';x.fillRect(0,0,size,size);for(let i=0;i<n;i++){x.fillStyle=`rgba(255,255,255,${Math.random()*.5})`;x.beginPath();x.arc(Math.random()*size,Math.random()*size,1.6,0,7);x.fill()}const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(4,2);return t}
const add=(g,geo,m,p=[0,0,0],rot=[0,0,0])=>{const o=new T.Mesh(geo,m);o.position.set(...p);o.rotation.set(...rot);g.add(o);return o};
const tube=(pts,rad,closed)=>new T.TubeGeometry(new T.CatmullRomCurve3(pts,closed),180,rad,14,closed);

const lerpKeys=(k,u)=>{for(let i=1;i<k.length;i++)if(u<=k[i][0]){const t=(u-k[i-1][0])/(k[i][0]-k[i-1][0]),e=t*t*(3-2*t);return k[i-1][1]+(k[i][1]-k[i-1][1])*e}return k.at(-1)[1]};
// Running shoe: toe at +x. A lofted knit upper on a thick, rockered foam sole.
function shoe(){const g=new T.Group(),half=[[0,.02],[.05,.25],[.2,.31],[.42,.27],[.7,.37],[.86,.33],[.96,.18],[1,.02]],lift=u=>.2*Math.max(0,(u-.62)/.38)**2+.05*Math.max(0,(.14-u)/.14)**2;
 const X=u=>-1.14+u*2.28;
 function loft(fn,nu,nv,m){const p=[],ix=[];for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++)p.push(...fn(i/nu,j/nv));for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const q=i*(nv+1)+j,w=q+nv+1;ix.push(q,q+1,w,w,q+1,w+1)}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setIndex(ix);geo.computeVertexNormals();m.side=T.DoubleSide;return add(g,geo,m)}
 const ring=(u,v,y0,y1,out)=>{const c=v*Math.PI*2,w=lerpKeys(half,u)+out,sy=Math.sin(c),cz=Math.cos(c),f=(n,e)=>Math.sign(n)*Math.abs(n)**e;return [X(u),lift(u)+(y0+y1)/2+f(sy,.55)*(y1-y0)/2*Math.min(1,w/.16),f(cz,.55)*w]};
 loft((u,v)=>ring(u,v,-.62,-.3,.045),90,40,mat('#FFFFFF',{roughness:.7}));
 loft((u,v)=>ring(u,v,-.68,-.58,.02),90,30,mat('#14233B',{roughness:.8}));
 loft((u,v)=>ring(u,v,-.44,-.37,.062),90,30,mat('#35CFA0',{roughness:.6}));
 const top=[[0,.12],[.05,.25],[.16,.13],[.32,.08],[.45,.14],[.6,-.03],[.8,-.17],[.92,-.25],[1,-.4]];
 const upper=mat('#F0602A',{roughness:.78,bumpMap:grain(256,5000),bumpScale:.8});
 const skin=(u,v,o=0)=>{const c=v*Math.PI,w=lerpKeys(half,u)*.97+o,h=lerpKeys(top,u)+lift(u)*.8+.36+o,n=u<.46?.42:.75;return [X(.015+u*.915),-.38+Math.sin(c)**n*h,Math.cos(c)*w*(1-.32*Math.sin(c)*(u<.46?1:.5))]};
 loft((u,v)=>skin(u,v),110,50,upper);
 // Opening, padded collar, tongue and laces
 const open=[];for(let i=0;i<48;i++){const t=i/48*Math.PI*2,u=.225+.18*Math.cos(t);open.push(new T.Vector3(X(u),lerpKeys(top,u)+.015,Math.sin(t)*.165))}
 add(g,tube(open,.052,true),mat('#14233B',{roughness:.9}));
 const hole=new T.Shape(open.map(p=>new T.Vector2(p.x,p.z)));const hg=new T.ShapeGeometry(hole);const hp=hg.attributes.position;for(let i=0;i<hp.count;i++){const x=hp.getX(i),z=hp.getY(i),u=(x+1.14)/2.28;hp.setXYZ(i,x,lerpKeys(top,u)+.02,z)}hg.computeVertexNormals();add(g,hg,mat('#0c1626',{roughness:1,side:T.DoubleSide}));
 const lace=mat('#fff',{roughness:.8});
 for(let i=0;i<5;i++){const u=.475+i*.05,p=[];for(let j=0;j<=10;j++)p.push(new T.Vector3(...skin(u+(j%2?0:0),.3+j*.04,.02)));add(g,tube(p,.021,false),lace)}
 // Side flashes on both sides
 for(const f of[0,1])for(let i=0;i<3;i++){const p=[];for(let j=0;j<=10;j++){const v=.1+j*.022;p.push(new T.Vector3(...skin(.4+i*.06+j*.009,f?1-v:v,.008)))}add(g,tube(p,.02,false),lace)}
 g.children.forEach(o=>{o.position.y+=.14});return g}
function watch(){const g=new T.Group(),shell=mat('#F4C22B',{roughness:.35,clearcoat:.8}),steel=mat('#dfe5ee',{metalness:1,roughness:.22}),R=Math.PI/2;
 const body=new T.Group();g.add(body);body.position.y=-.16;
 add(body,new T.CylinderGeometry(.84,.8,.3,72),shell,[0,0,0],[R,0,0]);add(body,new T.TorusGeometry(.8,.075,20,90),steel,[0,0,.15]);
 const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,512,512);x.translate(256,256);
 for(let i=0;i<60;i++){x.save();x.rotate(i*Math.PI/30);x.fillStyle='#14233B';x.fillRect(i%5?-2:-5,-236,i%5?4:10,i%5?18:36);x.restore()}
 x.fillStyle='#14233B';x.font='700 58px Onest,Arial,sans-serif';x.textAlign='center';x.textBaseline='middle';[60,15,30,45].forEach((n,i)=>{const t=i*R;x.fillText(n,Math.sin(t)*158,-Math.cos(t)*158)});
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;
 add(body,new T.CircleGeometry(.77,72),mat('#fff',{map:tex,roughness:.5}),[0,0,.156]);
 const hand=new T.Group();hand.position.z=.19;hand.rotation.z=-.85;body.add(hand);add(hand,new T.BoxGeometry(.045,.78,.02),mat('#E8421C'),[0,.24,0]);add(body,new T.CylinderGeometry(.065,.065,.05,24),steel,[0,0,.19],[R,0,0]);
 add(g,new T.CylinderGeometry(.1,.1,.2,24),steel,[0,.76,0]);add(g,new T.CylinderGeometry(.17,.17,.13,28),shell,[0,.9,0]);
 for(const s of[-1,1]){const k=new T.Group();k.position.y=-.16;k.rotation.z=s*.72;g.add(k);add(k,new T.CylinderGeometry(.06,.06,.16,18),steel,[0,.9,0]);add(k,new T.CylinderGeometry(.1,.1,.09,20),shell,[0,1,0])}
 return g}
function bell(){const g=new T.Group(),body=mat('#2C62C9',{roughness:.34,clearcoat:.7,clearcoatRoughness:.25});
 const s=add(g,new T.SphereGeometry(.78,64,48),body,[0,-.3,0]);s.scale.y=.95;
 add(g,new T.CylinderGeometry(.5,.47,.16,48),body,[0,-1,0]);
 const P=(x,y)=>new T.Vector3(x,y,0);
 add(g,tube([P(-.4,.2),P(-.56,.52),P(-.52,.84),P(-.3,1),P(0,1.02),P(.3,1),P(.52,.84),P(.56,.52),P(.4,.2)],.125,false),mat('#F47A3C',{roughness:.4,clearcoat:.5}));
 add(g,new T.CylinderGeometry(.34,.34,.03,48),mat('#fff',{roughness:.4}),[0,-.3,.765],[Math.PI/2,0,0]);
 add(g,new T.CylinderGeometry(.25,.25,.035,48),mat('#F47A3C',{roughness:.4}),[0,-.3,.782],[Math.PI/2,0,0]);
 return g}
function dumb(){const g=new T.Group(),head=mat('#19A585',{roughness:.42,clearcoat:.5,clearcoatRoughness:.3}),steel=mat('#dfe5ee',{metalness:1,roughness:.24});
 const sh=new T.Shape();for(let i=0;i<6;i++){const a=i*Math.PI/3+Math.PI/6;sh[i?'lineTo':'moveTo'](Math.cos(a)*.5,Math.sin(a)*.5)}sh.closePath();
 const geo=new T.ExtrudeGeometry(sh,{depth:.42,bevelEnabled:true,bevelSize:.07,bevelThickness:.07,bevelSegments:6});geo.center();
 for(const s of[-1,1]){add(g,geo,head,[s*.72,0,0],[0,Math.PI/2,0]);add(g,new T.CylinderGeometry(.2,.2,.04,40),steel,[s*1.01,0,0],[0,0,Math.PI/2])}
 add(g,new T.CylinderGeometry(.13,.13,1,32),steel,[0,0,0],[0,0,Math.PI/2]);return g}

const gear={shoe:shoe(),bell:bell(),dumb:dumb(),watch:watch()},rest={shoe:[.42,-.6,.24],bell:[.12,-.45,-.12],dumb:[.45,-.6,.5],watch:[-.1,-.42,.14]};
Object.values(gear).forEach(g=>scene.add(g));

// A still of each model, plus one full spin as a sheet of frames.
// Frames follow the same ease as the scroll, so the spin slows down as it lands.
export const FRAMES=40,COLS=8,CELL=360;
const cam=new T.OrthographicCamera(-1,1,1,-1,.1,20);cam.position.z=6;r.setPixelRatio(1);
const shoot=(px,half)=>{r.setSize(px,px,false);cam.left=cam.bottom=-half;cam.right=cam.top=half;cam.updateProjectionMatrix();r.render(scene,cam)};
const blob=c=>new Promise(ok=>c.toBlob(ok,'image/webp',.86));
export async function bake(save){let n=0;
 for(const k in gear){for(const j in gear)gear[j].visible=j===k;const g=gear[k],q=rest[k],dir=n++%2?-1:1;
  g.rotation.set(...q);shoot(800,1.18);await save(k+'.webp',await blob(canvas));
  const sheet=document.createElement('canvas');sheet.width=CELL*COLS;sheet.height=CELL*FRAMES/COLS;const x=sheet.getContext('2d');
  for(let i=0;i<FRAMES;i++){const m=i/FRAMES,e=m*m*(3-2*m),w=Math.sin(m*Math.PI);g.rotation.set(q[0]+w*.5,q[1]+e*Math.PI*2*dir,q[2]+w*.35);shoot(CELL*2,1.4);x.imageSmoothingQuality='high';x.drawImage(canvas,i%COLS*CELL,(i/COLS|0)*CELL,CELL,CELL)}
  await save(k+'-spin.webp',await blob(sheet))}}
