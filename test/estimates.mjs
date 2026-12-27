import assert from 'node:assert/strict'
import fs from 'node:fs'
import {build} from 'esbuild'
await build({entryPoints:['src/engine/engine.ts'],bundle:true,platform:'node',format:'esm',outfile:'/tmp/eng-estimates.mjs',logLevel:'error'})
const E=await import('/tmp/eng-estimates.mjs')
E.initEngine(JSON.parse(fs.readFileSync(process.argv[2] ?? 'public/course.json','utf8')))
const driver=E.DEFAULT_CLUBS.find(x=>x.id==='D'), calm={mph:0,v:[0,0],tempF:70}
for(const i of [0,2]){
 const g=E.getGeos()[i], cup=g.center, from=E.teePos(g,g.hole.yd[1])
 const aim=E.defaultAim(g,from,'tee',E.DEFAULT_CLUBS,cup)
 const d=E.dispersionInfo(g,from,aim,'tee',driver,100,calm,'Straight','Amateur',false)
 let x=0,y=0,n=0
 for(let seed=0;seed<400;seed++){
  E.setRng(E.mulberry(seed))
  const r=E.simulate(g,from,'tee',driver,100,aim,calm,cup,'Straight')
  assert.equal(r.carry,E.dist(from,r.land))
  if(!r.holed)assert(r.total+1e-9>=r.carry)
  const nominal=r.impact?.target??r.land; x+=nominal[0];y+=nominal[1];n++
 }
 assert(n>=350)
 const delta=E.dist(d.center,[x/n,y/n])
 console.log('Hole',i+1,'landing center gap',delta.toFixed(2),'yd, n',n)
 assert(delta<2)
}
const g=E.getGeos()[0],from=E.teePos(g,g.hole.yd[1]),aim=E.defaultAim(g,from,'tee',E.DEFAULT_CLUBS,g.center)
const w={mph:15,v:E.norm(from,aim).map(x=>-15*x),tempF:70}, iron=E.DEFAULT_CLUBS.find(x=>x.id==='7I')??E.DEFAULT_CLUBS.find(x=>x.label==='7i')??E.DEFAULT_CLUBS[5]
const apply=shape=>{const sh=E.shapeFx(shape,iron); return E.playsLikeBreakdown(g,from,aim,w,Math.max(6,iron.apex*sh.apex),sh.wind).pl}
const shift=apply('High')-apply('Punch')
console.log('Punch to High 15-mph headwind:',shift.toFixed(2),'yd difference')
assert(shift>5)
