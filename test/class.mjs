// The Class: your place among the seniors, what it gets you at Q-School, and careers that were already past it.
import assert from 'node:assert/strict';import {build} from 'esbuild';import {createRequire} from 'node:module'
await build({stdin:{contents:"export * from './src/road/rules';export * from './src/road/senior';export * from './src/road/colleges'",resolveDir:'.'},bundle:true,platform:'node',format:'cjs',outfile:'/tmp/class.cjs',logLevel:'error'})
const F=createRequire(import.meta.url)('/tmp/class.cjs'),json=x=>JSON.parse(JSON.stringify(x)),P=Array(18).fill(4),card=n=>P.map((p,i)=>({score:p+(i<n?-1:0),putts:2,fir:true,gir:true}))
const upTo=(k,place,stop=99)=>{let r=F.newRoad('Sam Whitcomb',k%8,k*7919+3);r={...r,college:'',results:F.HIGH_SCHOOL.map(e=>({ev:e.id,toPar:3,place:5,of:e.field,team:1,pts:2,date:'2026-12-27'}))};r=F.sign(r,F.offers(r)[0].key);for(const e of F.COLLEGE)r.results.push({ev:e.id,toPar:0,place:typeof place==='function'?place(e):place,of:40,team:1,pts:1,date:'2026-12-27'});return{...r,picked:F.picks(r)}}
// The list itself
for(let k=0;k<22;k++){const r=upTo(k,3),xs=F.classAt(r);assert.equal(xs.length,44);assert.deepEqual(xs.map(x=>x.place),xs.map((_,i)=>i+1));assert.equal(xs.filter(x=>x.you).length,1);assert(xs.every((x,i)=>!i||x.pts<=xs[i-1].pts));assert.deepEqual(F.classAt(json(r)),xs,'a reload never changes it')
 assert(new Set(xs.map(x=>x.name)).size===44);assert.equal(xs.find(x=>x.you).school,F.COLLEGES.findIndex(c=>c.key===r.college))}
// Better golf, better place
const avg=p=>Array.from({length:60},(_,k)=>F.classPlace(upTo(k,p))).reduce((a,b)=>a+b)/60,got=[1,4,10,22,35].map(avg);console.log('average place for finishing 1st, 4th, 10th, 22nd, 35th every time:',got.map(x=>x.toFixed(1)).join(', '));assert(got.every((x,i)=>!i||x>got[i-1]));assert(got[0]<2&&got[1]>1.5&&got[1]<8&&got[4]>25)
// What it gets you
const go=(r,cls)=>{const t={...r,path:'pro',...(cls===undefined?{}:{cls})};t.results=[...r.results,...F.AMATEUR.map(e=>({ev:e.id,toPar:0,place:9,of:40,team:0,pts:1,date:'2026-12-27'}))];return{...t,picked:F.picks(t)}}
for(const [cls,next,long,cut] of [[1,'t1',0,20],[2,'q3',1,12],[5,'q3',1,12],[6,'q2',2,16],[10,'q2',2,16],[11,'q1',3,22],[25,'q1',3,22],[26,'q1',3,20],[undefined,'q1',3,20]]){const r=go(upTo(4,3),cls);assert.equal(F.spotOf(r).next,next,'class '+cls);assert.equal(F.longOf(r),r.results.length+long);const back=F.cleanRoad(json(r));assert.deepEqual(back,r,'saves and loads '+cls);if(next[0]==='q')assert.equal(F.nextEvent(r).cut,cut);else assert(F.spotOf(r).setup)
 // a missed cut plays a comeback and tries the same stage again
 if(next[0]==='q'){const m={...r,results:[...r.results,{ev:next,toPar:9,place:cut+1,of:40,team:0,pts:1,date:'2026-12-27'}]};assert.equal(F.spotOf(m).next,'b1');const g={...r,results:[...r.results,{ev:next,toPar:0,place:cut,of:40,team:0,pts:1,date:'2026-12-27'}]};assert.equal(F.spotOf(g).next,next==='q3'?'t1':'q'+(+next[1]+1))}}
// Turning pro locks it in, a fifth year plays for it again
{const r=upTo(7,2);assert(F.crossroads(r));const p=F.turnPro(r);assert.equal(p.cls,F.classPlace(r));assert.deepEqual(F.cleanRoad(json(p)),p);let f=F.fifthYear(r,F.COLLEGES.find(c=>c.key!==r.college).key);assert.equal(f.cls,0);assert.equal(F.classYear(f),4)
 for(const id of ['f1','f2','f3','n5']){const ev=F.nextEvent(f);assert.equal(ev.id,id);const n=ev.layout==='front'?9:18;f=F.finish(f,ev,card(n).slice(0,n),P.slice(0,n),'2026-12-27');const x=f.results.at(-1);assert(x.cp.length>=14&&x.cp.length<=32);assert.equal(F.classYear(f),5);const c=F.classAt(f);assert.equal(c.find(y=>y.you).school,F.COLLEGES.findIndex(z=>z.key===f.college));f={...f,picked:F.picks(f)};assert.deepEqual(F.cleanRoad(json(f)),f)}
 while(F.natNow(f)){const e=F.nextEvent(f),L=e.nat===3?27:18;f=F.finish(f,e,Array.from({length:L},()=>({score:3,putts:1,fir:true,gir:true})),Array(L).fill(4),'2026-12-27')}assert(f.cls>=1);assert.equal(f.cls,F.classPlace(f));console.log('shot -9 and -18 all fifth year: place',f.cls,'next',F.spotOf(f).next)}
// The people on the leaderboard are the people on the list
{let r=upTo(3,6);r={...r,results:r.results.slice(0,18)};const ev=F.nextEvent(r);assert.equal(ev.id,'c11');const b=F.roadBoard(r,ev,card(4),P);r=F.finish(r,ev,card(4),P,'2026-12-27');const top=b.rows.filter(x=>!x.you&&x.slot<2)[0],names=F.classAt(r).map(x=>x.name);assert(names.includes(top.name),top.name);assert(F.classAt(r).find(x=>x.name===top.name).up>=-1)}
// Careers that were already past it keep the old path
{const old=go(upTo(9,12),undefined);delete old.cls;assert.equal(F.spotOf(F.cleanRoad(json(old))).next,'q1');assert(!('cls' in F.cleanRoad(json(old))))}
for(const bad of [-1,1.5,'1',null,1000])assert(!('cls' in F.cleanRoad({...json(go(upTo(2,3),undefined)),cls:bad})));console.log('the class ok')
