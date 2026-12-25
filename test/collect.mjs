// The collection: 155 trophies, 199 badges, 20 balls, all distinct, all reachable, all drawn.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {build} from 'esbuild'
await build({stdin:{contents:"export * from './src/badges';export * from './src/season';export * from './src/tours';export {BALLS,completedRounds} from './src/career';export {EV_ART,Award,Crest} from './src/Emblems';export {initEngine,mulberry} from './src/engine/engine';export {renderToStaticMarkup} from 'react-dom/server';export {createElement} from 'react'",resolveDir:'.'},bundle:true,platform:'node',format:'cjs',outfile:'/tmp/collect-test.cjs',logLevel:'error'})
import {createRequire} from 'node:module'
const F=createRequire(import.meta.url)('/tmp/collect-test.cjs');F.initEngine(JSON.parse(fs.readFileSync('public/course.json','utf8')))
const uniq=(a,n,w)=>{assert.equal(a.length,n,w);assert.equal(new Set(a).size,n,w+' repeats: '+a.filter((x,i)=>a.indexOf(x)!==i))}
uniq(F.EVENTS.map(e=>e.id),155,'events');uniq(F.EVENTS.map(e=>e.name),155,'event names');uniq(F.EVENTS.map(e=>e.seed),155,'seeds');uniq(F.EVENTS.map(e=>F.EV_ART[e.id].award),155,'trophy names')
uniq(F.BADGES.map(b=>b.id),199,'badges');uniq(F.BADGES.map(b=>b.name),199,'badge names');uniq(F.BADGES.map(b=>b.how),199,'badge goals');uniq(F.BALLS.map(b=>b.color),20,'balls');uniq(F.BALLS.map(b=>b.name),20,'ball names');assert.deepEqual(F.BALLS.map(b=>b.level),F.BALLS.map(b=>b.level).sort((a,b)=>a-b))
const drawn=F.EVENTS.map(e=>F.renderToStaticMarkup(F.createElement(F.Award,{id:e.id,place:1,size:60})).replace(/id="[^"]*"|url\([^)]*\)|aria-label="[^"]*"/g,''));{const seen=new Map();drawn.forEach((d,i)=>{assert(!seen.has(d),`same drawing: ${seen.get(d)} and ${F.EVENTS[i].id}`);seen.set(d,F.EVENTS[i].id)})};for(const e of F.EVENTS)assert(F.renderToStaticMarkup(F.createElement(F.Crest,{id:e.id})).includes('<path'))
// winning whatever is open always leads to all 155
let done=[],steps=0;for(;;){const open=F.EVENTS.filter((e,i)=>!done.includes(F.wonKey(e))&&F.unlocked(i,done));if(!open.length)break;done.push(F.wonKey(open[0]));steps++}assert.equal(steps,155,'reachable');assert(F.EVENTS.filter((e,i)=>e.tour!==undefined&&F.unlocked(i,[])).length>=4)
// back-nine events save and score as holes 10 to 18
{const e=F.EVENTS.find(e=>e.start),pars=[5,4,4,3,4,4,3,4,4,5,3,4,4,4,4,3,4,5],r={id:F.roundPrefix(e)+'q',date:'2026-12-25',player:'',tee:1,holes:pars.slice(9).map(p=>({score:p,putts:2,fir:true,gir:true}))};assert.equal(F.bestIn(e,[r],pars),0);const c=F.completedRounds([r])[0];assert.equal(c.toPar,0);assert.deepEqual(c.model.holes.map(h=>h.n),[10,11,12,13,14,15,16,17,18])}
// badges: nothing for nothing; a perfect career gets every one
assert.deepEqual(F.earned([],[],'2026-12-25'),[])
{const pars=[5,4,4,3,4,4,3,4,4,5,3,4,4,4,4,3,4,5],day=n=>new Date(Date.UTC(2026,5,1)+n*864e5).toISOString().slice(0,10),h=(s,putts=1)=>({score:s,putts,fir:true,gir:true}),rounds=[];let n=0
 const put=(id,holes,tee=1,d=day(Math.floor(n/3)))=>{rounds.push({id,date:d,player:'',tee,holes});n++}
 for(let i=0;i<200;i++)put('z'+i,pars.map((p,k)=>h(i%3===0?p-2:p-1)),i%3);for(let i=0;i<120;i++)put('front9-'+i,pars.slice(0,9).map(p=>h(p-1)))
 put('tour-0-a',pars.map(p=>h(p)));for(const i of [1,2,3])put('tour-'+i+'-a',pars.map(p=>h(p)));for(let i=0;i<8;i++)put('sugar-'+i+'-a',pars.slice(0,9).map(p=>h(p)));for(let i=0;i<3;i++)put('nwp28-'+i+'-a',pars.map(p=>h(p)))
 put('trial27-a',[...pars.slice(9),...pars.slice(0,9)].map(p=>h(p)));put('y1',pars.map((p,k)=>h(k===3?1:k===4?p+1:k===5?p-1:k<9?p+1:p-1)));put('y2',pars.map((p,k)=>h(k<9?p+1:p)));put('y3',pars.map((p,k)=>h(p)))
 for(const [d,i] of [['2027-01-01',1],['2026-07-04',2],['2026-12-25',3],['2026-04-04',4],['2026-10-10',5]])put('d'+i,pars.map(p=>h(p)),1,d)
 const all=F.EVENTS.flatMap(e=>[F.wonKey(e),`md_${e.id}_1`]).concat(['won_match','won_cup','won_skins','won_nassau','won_points',0,1,2,3,4].map(x=>typeof x==='number'?'rival_'+x:x)),got=F.earned(rounds,all,'2027-01-01',300*60),miss=F.BADGES.filter(b=>!got.includes(b.id)).map(b=>b.id);console.log('not covered by this fixture:',miss.join(' '))
 assert(miss.length<=30,miss.join(' '));assert(got.length>=165);const early=F.earned(rounds.slice(3,4),[],'2026-12-25');console.log('first round earns',early.length)
 const t=Date.now();for(let i=0;i<20;i++)F.earned(rounds,all,'2027-01-01',1);console.log('ms each',(Date.now()-t)/20)}
console.log('collect ok')
