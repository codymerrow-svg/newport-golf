// Run after npm test
import {createRequire} from "node:module"
import assert from "node:assert/strict"
const require=createRequire(import.meta.url)
const E=require('../build-test/src/engine/engine.js')
const B=require('../build-test/src/bonus28.js')
const C=require('../build-test/src/career.js')
E.initEngine(require('../public/course.json'))
const before=JSON.stringify(E.dayGeos().map(g=>g.hole))
const pars=E.dayGeos().map(g=>g.hole.par)
const layouts=new Set()
for(let i=0;i<3;i++){
 E.setCourseMode(i)
 const geos=E.getGeos()
 assert.equal(geos.length,18)
 let moved=0
 for(const [j,g] of geos.entries()){
   assert.ok(E.pinLegal(g,g.hole.pins[0].slice(1)), 'pin '+(j+1))
   for(let t=0;t<3;t++){
     const p=E.teeSpot(g,t)
     if(g.hole.yd[t]!==E.dayGeos()[j].hole.yd[t]){
       assert.equal(E.lieAt(g,p),'tee')
       moved++
     }
     assert.ok(E.defaultAim(g,p,'tee',E.DEFAULT_CLUBS,g.center).every(Number.isFinite))
   }
 }
 console.log(B.routes[i].name,moved,'markers moved', [0,1,2].map(t=>geos.reduce((s,g)=>s+g.hole.yd[t],0)))
 assert.ok(moved>0)
 layouts.add(JSON.stringify(geos.map(g=>g.hole.pins)))
}
assert.equal(layouts.size,3)
E.setCourseMode(false)
assert.equal(JSON.stringify(E.getGeos().map(g=>g.hole)),before)
const holes=pars.map(score=>({score}))
for(let i=0;i<8;i++){
 const bag=B.schoolBag(E.DEFAULT_CLUBS,i)
 assert.ok(bag.some((c,j)=>c.carry!==E.DEFAULT_CLUBS[j].carry || c.disp<E.DEFAULT_CLUBS[j].disp || E.dispMult("sand",c)<E.dispMult("sand",E.DEFAULT_CLUBS[j])))
 const rows=B.standings(42,i,holes,pars)
 assert.deepEqual(rows,B.standings(42,i,holes,pars))
 const me=rows.find(r=>r.i===i)
 assert.deepEqual(me.cards.map(s=>s[0]),pars.slice(0,9))
 for(const row of rows)assert.equal(row.total,row.cards.reduce((n,s,h)=>n+s.slice().sort((a,b)=>a-b).slice(0,2).reduce((a,b)=>a+b)-2*pars[h],0))
}
assert.equal(B.schoolBag(E.DEFAULT_CLUBS,0)[0].carry,253)
assert.equal(E.DEFAULT_CLUBS[0].carry,230)
for(const id of ['nwp28-0-a','nwp28-1-b','nwp28-2-c','sugar-7-d']){
 const r={id,holes:holes.slice(0,id.startsWith('sugar')?9:18),tee:1,date:'2026-12-20'}
 assert.equal(C.fullRounds([r]).length,0)
 assert.equal(C.completedRounds([r]).length,1)
}
console.log('PASS routes, schools, scoring, isolation, history')

const A=require('../build-test/src/arcade.js')
assert.deepEqual(A.challengeBag(E.DEFAULT_CLUBS,0).map(c=>c.id),['5W','8i','P'])
for(const [i,a] of A.arcade.entries()){
 const layout=a.holes.map(n=>pars[n-1])
 const card=layout.map(par=>({score:par-1,gir:true}))
 assert.match(A.progress(i,card,layout),/won/)
 assert.match(A.progress(i,card.map(()=>({score:10,gir:false})),layout),/Try again/)
 assert.equal(C.completedRounds([{id:'arcade-'+i+'-a',holes:card,tee:1,date:'2026-12-20'}]).length,1)
}
console.log('PASS all four challenge goals and career layouts')
