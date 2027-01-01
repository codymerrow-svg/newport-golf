// Careers saved before updates 40 and 41 (3 amateur events, 8-event seasons, the same 12 events every season) load with every finished event kept.
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {createRequire} from 'node:module'
await build({stdin:{contents:"export * from './src/road/rules';export * from './src/road/colleges'",resolveDir:'.'},bundle:true,platform:'node',format:'cjs',outfile:'/tmp/road-migrate.cjs',logLevel:'error'})
const F=createRequire(import.meta.url)('/tmp/road-migrate.cjs'),ORD='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabc'
const res=(ev,place=3)=>({ev,toPar:-2,place,of:40,team:2,pts:place<=5?2:1,date:'2026-12-27',...(ev[0]==='t'?{ord:ORD}:{})})
for(const old of [false,true]){
const school=[...F.HIGH_SCHOOL,...F.COLLEGE.filter(e=>!old||e.id[0]!=='n')].map(e=>res(e.id))
const load=(ids,seed=7)=>{const raw={v:1,name:'Old',school:0,seed,ranks:[1,1,0,0],gear:{},owned:[],picked:0,college:F.COLLEGES[0].key,results:[...school,...ids.map(i=>res(i))]},a=F.cleanRoad(JSON.parse(JSON.stringify(raw)));assert.deepEqual(F.cleanRoad(JSON.parse(JSON.stringify(a))),a);assert.deepEqual(a.results.slice(school.length).map(x=>x.ev),ids,'kept every event');return a}
const Q=['q1','q2','q3'],T39=['t1','t2','t3','t4','t5','t6','t7','t8'],T40=F.TOUR.map(e=>e.id),A40=F.AMATEUR.map(e=>e.id),next=r=>F.spotOf(r)
for(const all of [['a1','a2','a3',...Q,...T39],[...A40,...Q,...T40],[...A40,...Q,...T40,...T40],['a1','a2','a3',...Q,...T39,...T40]])for(let seed=1;seed<30;seed++)for(let k=0;k<=all.length;k++){const r=load(all.slice(0,k),seed),s=next(r);assert(s.list.includes(s.next)&&s.list[s.n]===s.next);if(!s.setup){const ev=F.nextEvent(r);assert.equal(ev.id,s.next);assert(F.canPlay(r,ev))}
  if(s.setup){const n=F.newSeason(r,1);assert.equal(F.spotOf(n).setup,false);assert.equal(F.spotOf(n).season,s.season);if(s.season>1){assert.equal(n.past.seasons,s.season-1);assert(n.past.log[0].place<=40&&n.past.log[0].pts>0);assert.equal(F.earnings(n),F.earnings(r));assert.equal(F.earned(n),F.earned(r));assert.equal(n.results.length,k>=14+0&&all[1]==='a2'?school.length+3:school.length+6)}assert.deepEqual(F.cleanRoad(JSON.parse(JSON.stringify(n))),n)}}
assert.equal(next(load(['a1','a2'])).next,'a3');assert.equal(F.longOf(load(['a1','a2'])),school.length+6);let s=next(load(['a1','a2','a3',...Q,'t1','t2','t3']));assert.equal(s.next,'t4');assert.equal(s.of,8);assert.equal(next(load(['a1'])).next,'a4')
// a hole-by-hole round that was under way when the update landed still counts
{const r=load([...A40,...Q]);assert(F.spotOf(r).setup);const ev=F.nextEvent(r),h=Array.from({length:18},()=>({score:4,putts:2,fir:true,gir:true}));assert.equal(F.finish(r,ev,h,Array(18).fill(4),'2026-12-27').results.length,r.results.length+1)}
// Gator Basin joined the calendar in update 124: seasons before its spot get it, seasons past it carry on as they were, and a Rosinwood round under way still counts
{const start=load([...F.AMATEUR.map(e=>e.id),'q1','q2','q3']),n0=start.results.length,T=F.TOUR.map(e=>e.id);for(let k=0;k<=T.length;k++){const r=load([...start.results.map(x=>x.ev).slice(school.length),...T.slice(0,k)]),s=F.spotOf(r);assert.equal(r.results.length,n0+k);if(k<=4)assert.equal(s.list.length,13);if(k===4)assert.equal(s.next,'t21');if(k>4&&k<12){assert.equal(s.next,T[k]);assert.equal(s.list.length,12)}
  if(k===4){const ev=F.byId('t4'),q=F.finish({...r,tour:{n:1,lvl:1}},ev,Array.from({length:18},()=>({score:4,putts:2,fir:true,gir:true})),Array(18).fill(4),'2027-01-01');assert.equal(q.results.at(-1).ev,'t4');assert.equal(F.spotOf(q).next,'t10');assert.equal(F.cleanRoad(JSON.parse(JSON.stringify(q))).results.length,q.results.length)}}
 for(let seed=1;seed<30;seed++)for(let n=2;n<6;n++){const now=F.schedule(seed,n).map(e=>e.id);assert.equal(now[3],'t21');assert.equal(now[4],'t4')}
 for(let seed=1;seed<20;seed++){const was=F.schedule(seed,2).map(e=>e.id).filter(i=>i!=='t21');for(let m=1;m<was.length;m++){const ids=[...start.results.map(x=>x.ev).slice(school.length),...T,...was.slice(0,m)],r=load(ids,seed),s=F.spotOf(r);assert.equal(r.results.length,n0+12+m);assert.equal(s.season,2);assert.equal(s.next,m<3?was[m]:m===3?'t21':was[m])}}}
}
// Careers caught in the middle of college by update 80: years already finished stay finished, and nothing played is lost
{const H=F.HIGH_SCHOOL.map(e=>e.id),C=F.COLLEGE.map(e=>e.id).filter(i=>i[0]!=='n'),want={3:'n1',4:'c5',6:'n2',7:'c8',10:'n3',12:'c13',14:'a1'};for(let k=0;k<=14;k++){const ids=[...H,...C.slice(0,k)],r=F.cleanRoad(JSON.parse(JSON.stringify({v:1,name:'Mid',school:0,seed:3,ranks:[0,0,0,0],gear:{},owned:[],picked:0,college:F.COLLEGES[1].key,results:ids.map(i=>res(i))})));assert.deepEqual(r.results.map(x=>x.ev),ids);if(want[k])assert.equal(F.spotOf(r).next,want[k],'after '+k)
  let q=r;while(F.byId(F.spotOf(q).next).year){q={...q,results:[...q.results,res(F.spotOf(q).next)]};assert.deepEqual(F.cleanRoad(JSON.parse(JSON.stringify(q))),q)}assert.equal(q.results.at(-1).ev,'c14');assert(F.crossroads(q))}}
console.log('road-migrate ok')
