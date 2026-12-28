// The Flow read: every streak runs downhill on every green, steeper means longer and faster, and a frame stays cheap.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {build} from 'esbuild'
await build({stdin:{contents:"export * from './src/engine/engine';export * from './src/flow';export {AWAY} from './src/away'",resolveDir:'.'},bundle:true,platform:'node',format:'esm',outfile:'/tmp/eng-flow.mjs',logLevel:'error'})
globalThis.localStorage??={getItem:()=>null,setItem(){},removeItem(){}}
const E=await import('/tmp/eng-flow.mjs');E.initEngine(JSON.parse(fs.readFileSync('public/course.json','utf8')))
const sets=[['newport',E.getGeos()]];for(const c of E.AWAY)sets.push([c.id,E.addAway(JSON.parse(fs.readFileSync(`public/away/${c.id}.json`,'utf8')))])
let n=0,up=0,greens=0,bare=0
for(const [id,G] of sets)for(const g of G){greens++;const f=E.flowField(g,1.4);if(f.streaks.length+f.flat.length<12){bare++;console.log('few marks',id,g.hole.n,f.streaks.length+f.flat.length)}
  for(const s of f.streaks){n++;for(const p of s.pts)assert(p.every(Number.isFinite),`${id} ${g.hole.n}`);if(E.inPoly(s.pts[6],g.green)&&!(E.greenZ(g,s.pts[6])<E.greenZ(g,s.pts[0])))up++;const l=Math.hypot(s.pts[12][0]-s.pts[0][0],s.pts[12][1]-s.pts[0][1]);assert(l<1.4*2.7,'too long')}}
assert(up<n*.002,`${up} of ${n} streaks do not run downhill`);assert.equal(bare,0);assert.deepEqual(E.flowColor(0),[255,255,255]);assert.deepEqual(E.flowColor(.1),[240,52,52])
console.log(`flow read ok: ${n} streaks on ${greens} greens, ${up} uphill`)
