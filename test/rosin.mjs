// The amateur way into Rosinwood, and nine-hole high school golf.
import assert from 'node:assert/strict';import {build} from 'esbuild';import {createRequire} from 'node:module'
await build({stdin:{contents:"export * from './src/road/rules';export * from './src/road/rosin';export * from './src/road/sunday';export * from './src/road/nationals';export {awayRound} from './src/away'",resolveDir:'.'},bundle:true,platform:'node',format:'cjs',outfile:'/tmp/rosin.cjs',logLevel:'error'})
const F=createRequire(import.meta.url)('/tmp/rosin.cjs'),len=e=>F.awayRound(F.roadId(e)+'x')?.order.length,P=n=>Array(n).fill(4)
for(const e of F.EVENTS.filter(e=>F.HIGH_SCHOOL.includes(e)))assert.equal(len(e),e.id==='hs5'?18:9,e.name)
const clean=r=>F.cleanRoad(JSON.parse(JSON.stringify(r))),same=r=>{const c=clean({...r,picked:0});assert.deepEqual(c.opens,r.opens);assert.equal(c.results.length,r.results.length);assert.equal(F.earned(c),F.earned(r))}
const play=(r,ev,d)=>{assert(F.canPlay(r,ev),'can play '+ev.id);const n=ev.course==='claremont'?9:len(ev)??18,h=Array.from({length:n},(_,i)=>({score:4+d(i),putts:2,fir:true,gir:true})),b=F.roadBoard(r,ev,h,P(n));const q=F.finish(r,ev,h,P(n),'2027-01-01');return [q,b]}
const good=()=>-2,bad=()=>3,start=(k,n)=>{let r=F.newRoad('Sam Whitcomb',k%8,k*7919+3);r.results=F.HIGH_SCHOOL.map(e=>({ev:e.id,toPar:3,place:3,of:e.field,team:1,pts:2,date:'2026-12-27'}));r=F.sign(r,F.offers(r)[0].key);for(const e of F.COLLEGE.slice(0,n))r.results.push({ev:e.id,toPar:-2,place:5,of:40,team:3,pts:1,date:'2026-12-27',gap:2});return r}
const at=id=>F.COLLEGE.findIndex(e=>e.id===id),push=(r,until)=>{let g=0;while(F.nextEvent(r).id!==until&&g++<12){const e=F.nextEvent(r);r={...r,results:[...r.results,{ev:e.id,toPar:-2,place:5,of:40,team:3,pts:1,date:'2026-12-27',gap:2}]}}return r}
let names=0;for(let k=0;k<8;k++)for(const [u,nat,before,rid] of [['u1','n1','c6','r2'],['u2','n2','c10','r3'],['u3','n3','c13','r4']]){
 let r=start(k,at(nat)+1);if(F.portalOpen(r)){assert.equal(F.openNow(r),null);r=F.stayPut(r)}const ev=F.openNow(r);assert.equal(ev?.id,u);assert.equal(F.holding(r),null);assert(F.opening(r,ev,'x').lines[1].includes('top two'))
 let [w,b]=play(r,ev,good);assert(w.opens[0].place<=2);assert.equal(F.openNow(w),null,'once only');assert.equal(F.holding(w).id,rid);same(w);assert.equal(F.nextEvent(w).id,F.nextEvent(r).id,'the calendar does not move')
 let [l]=play(r,ev,bad);assert.equal(F.holding(l),null);assert.equal(F.openNow(push(l,before)),null,'no invitation');same(l)
 w=push(w,before);const e=F.openNow(w);assert.equal(e.id,rid);assert(F.isMajor(e)&&e.course==='rosinwood'&&F.openNow(push(w,F.COLLEGE[at(before)+1]?.id??before))===null||rid==='r4')
 const [v,bb]=play(w,e,bad);assert.equal(bb.rows.length,40);assert.equal(bb.rows.filter(x=>x.am).length,6);assert(bb.you.am);assert.equal(new Set(bb.rows.map(x=>x.name)).size,40);assert.equal(v.opens.at(-1).low,undefined);same(v)
 const [x]=play(w,e,good);assert.equal(x.opens.at(-1).low,1);assert(F.totals(x).rosin>=F.totals(w).rosin);assert(F.earned(x)>F.earned(w));same(x);assert(F.milestones(x).find(m=>m.name.startsWith('Be the low')).now===1)
 const f=F.opening(w,e,'Rosinwood');assert(f.major&&/Six amateurs/.test(f.lines[1]));F.lastPage(w,e,P(18).map(()=>({score:4,putts:2})),P(18));assert(F.liveBoard(w,e,P(18).map((_,i)=>({score:i<5?4:null})),P(18),2).rows.some(q=>q.name.endsWith('(a)')))
 // made-up entries are dropped
 assert.equal(clean({...l,opens:[{...w.opens[0],ev:rid}]}).opens,undefined,'no invitation, no Rosinwood');assert.equal(clean({...w,opens:[{...w.opens[0],at:3}]}).opens,undefined);names++}
// A national champion is invited without the summer event
{let r=start(1,at('n1')+1);r.results.at(-1).place=1;assert.equal(F.holding(r).id,'r2');r=push(F.stayPut(r),'c6');assert.equal(F.openNow(r).id,'r2');assert(/Nationals/.test(F.invited(r,'r2')))}
// After college: the amateur circuit's own championship, then Rosinwood, then Q-School
for(const pl of [2,3]){let r=start(2,F.COLLEGE.length);while(F.natNow?.(r))break;r.results.at(-1).team=12;if(F.crossroads(r))r=F.turnPro(r);let g=0;while(F.nextEvent(r)?.stage==='am'&&g++<9){const e=F.nextEvent(r);r={...r,results:[...r.results,{ev:e.id,toPar:-2,place:e.id==='a3'?pl:9,of:40,team:0,pts:1,date:'2026-12-27',gap:2}]}}
 console.log('after college',F.nextEvent(r).id,r.path,F.openNow(r)?.id??'none');if(r.results.some(x=>x.ev==='a3')){assert.equal(F.openNow(r)?.id,pl===2?'r6':undefined);if(pl===2){const [v]=play(r,F.openNow(r),bad);same(v);const e=F.nextEvent(v);const [q]=play(v,e,bad);assert.equal(F.openNow(q),null);same(q)}}}
console.log('rosin ok',names)
