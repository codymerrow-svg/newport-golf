// The PGA Tour field and the big name list: no repeats, a fresh field every event, anyone can contend, and a reload changes nothing.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {build} from 'esbuild'
import {createRequire} from 'node:module'
await build({stdin:{contents:"export * from './src/tourfield';export * from './src/tournames';export {fieldNames,newTag,majorBoard} from './src/major';export {PROS} from './src/tour';export {GUESTS} from './src/invitational';export * from './src/engine/engine'",resolveDir:'.'},bundle:true,platform:'node',format:'cjs',outfile:'/tmp/tf.cjs',logLevel:'error'})
globalThis.localStorage={getItem:()=>null,setItem(){},removeItem(){}}
const F=createRequire(import.meta.url)('/tmp/tf.cjs');F.initEngine(JSON.parse(fs.readFileSync('public/course.json','utf8')));F.addAway(JSON.parse(fs.readFileSync('public/away/rosinwood.json','utf8')))
assert(F.TOUR_NAMES.length>=500);assert.equal(new Set(F.TOUR_NAMES).size,F.TOUR_NAMES.length);for(const n of F.TOUR_NAMES)assert(/^[A-Z][\w.'-]*( [A-Za-z][\w.'-]*)+$/.test(n)&&n.length<=24,n)
for(const p of F.PROS)assert(!F.TOUR_NAMES.includes(p.name));assert.equal(F.surname('Davis Lovett III'),'Lovett')
F.setCourseMode('tiger');const pars=F.getGeos().map(g=>g.hole.par),none=pars.map(()=>({score:null})),play=(f,n=18)=>pars.map((p,i)=>({score:i<n?p+f(i):null}))
const winners=new Map(),seen=new Set(),low=[[],[],[],[]],mean=[0,0,0,0];const N=400
for(let e=0;e<N;e++)for(let d=0;d<4;d++){const id=`tour-${e%4}-${(e*7919+13).toString(36)}`,b=F.tourBoard(id,e%4,d,play(()=>0),pars);assert.equal(b.rows.length,40);assert.equal(new Set(b.rows.map(r=>r.name)).size,40);assert(b.over&&b.rows.filter(r=>r.you).length===1);assert(!b.rows.some(r=>r.name===F.PROS[e%4].name))
 for(let i=1;i<b.rows.length;i++)assert(b.rows[i].toPar>=b.rows[i-1].toPar);const o=b.rows.filter(r=>!r.you);low[d].push(o[0].toPar);mean[d]+=o.reduce((t,r)=>t+r.toPar,0)/39/N;if(d===1){winners.set(o[0].name,(winners.get(o[0].name)??0)+1);o.forEach(r=>seen.add(r.name))}
 assert.deepEqual(F.tourBoard(id,e%4,d,play(()=>0,7),pars),F.tourBoard(id,e%4,d,play(()=>0,7),pars))}
const avg=a=>a.reduce((x,y)=>x+y,0)/a.length;console.log('field average',mean.map(x=>x.toFixed(1)).join(' '),'· winning score',low.map(a=>avg(a).toFixed(1)).join(' '),'· different winners in',N,'events',winners.size,'· names seen',seen.size)
assert(winners.size>150&&seen.size>590);for(let d=1;d<4;d++)assert(avg(low[d])>avg(low[d-1])+.8);const top=[...winners].filter(([n])=>!F.PROS.some(p=>p.name===n)).sort((a,b)=>b[1]-a[1])[0];assert(top[1]<12,'one name wins too often '+top)
assert.equal(F.tourBoard('tour-1-abc',1,1,none,pars).thru,0);assert(/won|share/.test(F.tourLine(F.tourBoard('tour-1-abc',1,1,play(()=>-1),pars))))
const champs=new Set();for(let e=0;e<120;e++){const tag=F.newTag(1,1,e*99991+7),card=F.awayGeos('rosinwood').map(g=>g.hole.par+(g.hole.n%3?0:1));const b=F.majorBoard({tag,cards:[card,card,card,card]});if(b.champion)champs.add(b.champion.name);else champs.add(b.rows[0].name)}
console.log('Rosinwood: different leaders in 120 tournaments',champs.size);assert(champs.size>45);console.log('tour field ok')
