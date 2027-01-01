// Transfer portal and the fifth year: offers after years 1 to 3, at most three moves, stay or go, both roads after senior year, and every step saves and loads.
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {createRequire} from 'node:module'
await build({stdin:{contents:"export * from './src/road/rules';export * from './src/road/colleges'",resolveDir:'.'},bundle:true,platform:'node',format:'cjs',outfile:'/tmp/portal.cjs',logLevel:'error'})
const F=createRequire(import.meta.url)('/tmp/portal.cjs'),trip=r=>assert.deepEqual(F.cleanRoad(JSON.parse(JSON.stringify(r))),r)
const res=(ev,place,of=40)=>({ev,toPar:place<4?-2:4,place,of,team:2,pts:place<=5?2:1,date:'2026-12-30'}),avg=[[],[],[]]
for(let k=0;k<300;k++){const lvl=k%3,place=()=>[2,16,34][lvl];let r={...F.newRoad('P',k%8,k*31+1),results:F.HIGH_SCHOOL.map(e=>res(e.id,2,e.field))};r=F.cleanRoad(r);r=F.sign(r,F.offers(r)[0].key);const been=new Set([r.college]);let moved=0,opens=0
 for(;;){const nx=F.byId(F.spotOf(r).next);if(!nx.year)break;assert(!F.portalOpen(r)||F.yearDone(r));r={...r,results:[...r.results,res(nx.id,place())]};trip(r)
  if(F.portalOpen(r)){opens++;const o=F.portalOffers(r),pts=F.earned(r);assert.match(r.results.at(-1).ev,/^n/);assert.equal(new Set(o.map(c=>c.key)).size,3);o.forEach(c=>assert(!been.has(c.key)));avg[lvl].push(o.reduce((t,c)=>t+c.stars,0)/3);assert.equal(F.transfer(r,r.college),r);assert.deepEqual(F.portalOffers(r),o,'a reload never rerolls')
   if((k>>2)%3){r=F.transfer(r,o[k%3].key);assert.equal(r.college,o[k%3].key);been.add(r.college);moved++}else r=F.stayPut(r);assert(!F.portalOpen(r));assert(F.earned(r)>=pts,'moving never takes points away');trip(r);const h=F.nextEvent(r);if(h.id==='c5'||h.id==='c4')assert(h.course)}}
 assert.equal(opens,3);assert(moved<=3);assert(F.crossroads(r));assert.equal(F.portalOffers(r).length,0);const p0=F.earned(r)
 if(k%2){const t=F.turnPro(r);assert.equal(F.earned(t),p0+F.PRO_POINTS);trip(t);assert.equal(F.turnPro(t),t);assert.equal(F.nextEvent(t).id,'a1');let q=t;for(const e of F.AMATEUR){q={...q,results:[...q.results,res(e.id,3)]};trip(q)}if(F.skips?.(q.cls)?0:!q.cls||q.cls>25)assert.equal(F.nextEvent(q).cut,20)}
 else{assert.equal(F.fifthYear(r,r.college),r);const to=F.COLLEGES.find(c=>c.key!==r.college&&!been.has(c.key));let f=F.fifthYear(r,to.key);assert.equal(f.college,to.key);trip(f);assert.equal(F.nextEvent(f).course,to.course);const teams=F.teamsAt(f,F.nextEvent(f));assert.equal(F.COLLEGES[teams[0]].key,to.key);for(const e of F.FIFTH){assert.equal(F.nextEvent(f).id,e.id);f={...f,results:[...f.results,res(e.id,3)]};trip(f)}
  const q=F.nextEvent(f);assert.equal(q.id,'q1');assert.equal(q.cut,24);const go={...f,results:[...f.results,res('q1',24)]};trip(go);assert.equal(F.nextEvent(go).id,'q2');assert.equal(F.nextEvent({...f,results:[...f.results,res('q1',25)]}).id,'b1')
  let s=go;for(const id of ['q2','q3'])s={...s,results:[...s.results,res(id,4)]};assert(F.spotOf(s).setup);s=F.newSeason(s,1);trip(s);assert.equal(F.spotOf(s).season,1)}}
const m=avg.map(a=>a.reduce((x,y)=>x+y)/a.length);console.log('average stars offered after a great, middling and rough year',m.map(x=>x.toFixed(2)));assert(m[0]>m[1]&&m[1]>m[2])
// Nobody can write themselves extra moves or both bonuses
{let r={...F.newRoad('C',0,5),college:F.COLLEGES[0].key,results:[...F.HIGH_SCHOOL,...F.COLLEGE].map(e=>res(e.id,3,e.field))};const c=F.cleanRoad({...r,path:'pro',moves:Array.from({length:14},(_,i)=>({at:F.HIGH_SCHOOL.length+1+i,from:F.COLLEGES[i+1].key}))});assert.deepEqual(c.moves.map(m=>m.at),r.results.flatMap((x,i)=>/^n[123]$/.test(x.ev)?[i+1]:[]).slice(0,c.moves.length),'only at the end of a year');assert.equal(c.path,'pro');assert.equal(F.cleanRoad({...r,results:r.results.slice(0,8),path:'pro'}).path,undefined)}
console.log('portal ok')
