// Sample content and the caption writer. YouTube numbers come from youtube.js and are never mixed with these.
export const PLATS={yt:'YouTube',fb:'Facebook',tt:'TikTok',ig:'Instagram'};
export const CATS={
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
export const DAYS=Array.from({length:14},(_,i)=>10+i);
export const VIEWS={yt:[2.1,2.3,2.2,2.8,3.4,3.1,2.9,3.3,4.2,4.8,4.4,4.1,4.6,5.2],fb:[1.1,1,1.2,1.3,1.2,1.5,1.4,1.3,1.6,1.7,1.5,1.6,1.8,1.7],tt:[3.2,3.6,5.1,7.8,6.2,4.9,4.4,4.8,6.9,9.4,8.1,6.6,6.1,7.2],ig:[2.6,2.8,3.1,3.9,4.4,4.1,3.6,3.9,5,6.1,5.7,5.1,5.4,6.3]};
for(const k in VIEWS)VIEWS[k]=VIEWS[k].map(v=>Math.round(v*1000));
export const SHARE={yt:{bell:.27,dumb:.41,shoe:.2,watch:.12},fb:{bell:.38,dumb:.36,shoe:.11,watch:.15},tt:{bell:.21,dumb:.17,shoe:.49,watch:.13},ig:{bell:.37,dumb:.23,shoe:.26,watch:.14}};
export const ENG={yt:.052,fb:.031,tt:.088,ig:.071},FOLLOW={yt:412,fb:86,tt:934,ig:655};
export const MONTHS=['Jul','Aug','Sep','Oct','Nov','Dec'];
export const REV={yt:[148,171,196,214,262,318],fb:[52,49,61,66,72,81],tt:[38,64,71,96,104,127],ig:[24,31,28,42,55,63]};
export const TONES={trendy:'Trendy',help:'Helpful',story:'Story'};
export const sum=a=>a.reduce((x,y)=>x+y,0),nf=n=>n.toLocaleString('en-US'),kf=n=>n>=1000?(n/1000).toFixed(n>=99950?0:1).replace('.0','')+'K':''+n;

// Real photographs, in platform order: YouTube, Facebook, TikTok, Instagram. The first is the sample reel. See photos/SOURCES.md.
export const photo=(c,p,small)=>{const n=Math.max(0,Object.keys(PLATS).indexOf(p));return `/photos/${c}-${n}${small&&!n?'-s.jpg':'.webp'}`};
// Where the athlete is in each photo, as left, top, right, bottom shares of its size.
export const SUBJECT={'shoe-0':[.29,.403,.52,.857],'shoe-1':[.445,.207,.725,.823],'shoe-2':[.18,.313,.59,.817],'shoe-3':[.065,.253,.615,.95],'watch-0':[.23,.057,.84,.9],'watch-1':[.405,.434,.51,.61],'watch-2':[.18,0,.92,.71],'watch-3':[.32,0,.84,.977],'bell-0':[0,0,1,1],'bell-1':[.095,.197,.835,.8],'bell-2':[.055,0,.69,.96],'bell-3':[.32,.31,.855,.807],'dumb-0':[.3,.108,.66,.956],'dumb-1':[.205,.087,.86,.843],'dumb-2':[.29,.447,1,.993],'dumb-3':[.325,.192,.8,.94]};
export const LIKES={bell:'12K',dumb:'8K',shoe:'21K',watch:'6K'};
export function caption(c,p,t){
 const d=CATS[c],lead={trendy:d.hook,help:d.help,story:d.story}[t],more=t==='help'?d.ask:d.help,tags=d.tags;
 return {ig:`${lead}\n\n${more}\n\nSave this for your next session.\n${tags.join(' ')}`,
  tt:`${lead} ${t==='story'?'Here is the fix.':'Try it today.'}\n${tags.slice(0,2).join(' ')} #fyp`,
  yt:`${d.reel}${{trendy:': do this instead',help:': step by step',story:': what I got wrong'}[t]}\n\n${lead}\n${more}\n\n#shorts ${tags[0]}`,
  fb:`${lead}\n\n${more}${t==='help'?'':'\n\n'+d.ask}`}[p];
}
export const LIMIT={ig:2200,tt:2200,yt:5000,fb:63206};
export const reelViews=ks=>Object.keys(CATS).map(c=>[c,Math.round(sum(ks.map(k=>sum(VIEWS[k])*SHARE[k][c])))]).sort((a,b)=>b[1]-a[1]);
export const rpm=k=>REV[k][5]/(sum(VIEWS[k])*23/14)*1000;
export const usd=n=>'$'+(n>=100||n===0?nf(Math.round(n)):n.toFixed(2));
