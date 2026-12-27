import fs from 'node:fs'
import assert from 'node:assert/strict'
import {build} from 'esbuild'
await build({entryPoints:['src/engine/engine.ts'],bundle:true,platform:'node',format:'esm',outfile:'/tmp/eng-night.mjs',logLevel:'error'})
const E=await import('/tmp/eng-night.mjs')
E.initEngine(JSON.parse(fs.readFileSync('public/course.json','utf8')))
E.setCourseMode(true)
const G=E.getGeos(); assert.equal(G.length,9)
let par=0
for (const g of G) {
  const tee=E.teePos(g,g.hole.yd[1]); const cup=[g.hole.pins[0][1],g.hole.pins[0][2]]
  const lie=E.lieAt(g,tee), z=E.greenZ(g,cup), gr=E.greenGrad(g,cup)
  const inGreen=E.inPoly(cup,g.green)
  par+=g.hole.par
  let trees=0; for(let k=2;k<g.hole.len-10;k+=3){ const t=k/g.hole.len; if(t>0.33&&t<0.67) continue; if(E.treeAt(g,[0,k])) trees++ }
  E.setRng(E.mulberry(7)); const r=E.simulate(g,tee,'tee',E.DEFAULT_CLUBS[g.hole.len>260?0:6],100,cup,{mph:0,v:[0,0],tempF:70},cup,'Straight')
  console.log(`N${g.hole.n} ${E.NIGHT_ROUTE[g.hole.n-1].name.padEnd(14)} par ${g.hole.par} ${String(g.hole.len).padStart(3)}y tee:${lie.padEnd(7)} cupOnGreen:${inGreen} z:${z.toFixed(1)} grad:${gr.map(v=>v.toFixed(3))} treeSamples:${trees} shot:${Math.round(r.total)}y ${r.lie}`)
  assert(Number.isFinite(z)&&inGreen)
}
E.setCourseMode(false); assert.equal(E.getGeos().length,18)
console.log('Night Nine par',par,'ok')
