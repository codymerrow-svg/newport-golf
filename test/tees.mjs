import fs from 'node:fs'
import assert from 'node:assert/strict'
import {build} from 'esbuild'
await build({entryPoints:['src/engine/engine.ts'],bundle:true,platform:'node',format:'esm',outfile:'/tmp/eng-tees.mjs',logLevel:'error'})
const E=await import('/tmp/eng-tees.mjs')
E.initEngine(JSON.parse(fs.readFileSync('public/course.json','utf8')))
const G=E.getGeos(); let bad=0
for(const g of G) for(const t of [0,1,2]){
  const tee=E.teeSpot(g,t), pin=g.center, lie=E.lieAt(g,tee)
  let early=0; E.setRng(E.mulberry(5))
  for(let k=0;k<20;k++){ const aim=E.defaultAim(g,tee,'tee',E.DEFAULT_CLUBS,pin); const pk=E.pickClub(E.DEFAULT_CLUBS,E.dist(tee,aim),'tee'); const r=E.simulate(g,tee,'tee',E.DEFAULT_CLUBS[pk.idx],pk.power,aim,{mph:0,v:[0,0],tempF:70},pin,'Straight'); if(r.carry<15) early++ }
  if(lie==='trees'||early>10){ bad++; console.log(`H${g.hole.n} ${['Blue','White','Gold'][t]} ${g.hole.yd[t]}y lie:${lie} shortShots:${early}/20`) }
}
console.log('Hole 3 tees',G[2].hole.yd.join('/'),' Hole 8',G[7].hole.yd.join('/'),' 10',G[9].hole.yd.join('/'),' 13',G[12].hole.yd.join('/'),' 16',G[15].hole.yd.join('/'),' 2',G[1].hole.yd.join('/'))
assert.equal(bad,0,'tees still blocked'); console.log('all 54 tees clear')
