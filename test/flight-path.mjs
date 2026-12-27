import {build} from 'esbuild'
await build({entryPoints:['src/engine/engine.ts'],bundle:true,platform:'node',format:'esm',outfile:'/tmp/eng-flight-path.mjs',logLevel:'error'})
const {airPoint,inFlight}=await import('/tmp/eng-flight-path.mjs')
import assert from 'node:assert/strict'
for(const [a,b] of [[[0,0],[0,200]],[[9,12],[220,4]],[[100,40],[-70,-90]]]){
 for(const bend of [-10,0,12]){
 const dx=b[0]-a[0],dy=b[1]-a[1],p=airPoint(a,b,bend,.5)
 assert(Math.abs(((p[0]-a[0])*dy-(p[1]-a[1])*dx)/Math.hypot(dx,dy)-bend)<1e-6)
 const shot={from:a,land:b,apex:30,bulge:bend}
 assert.deepEqual(inFlight(shot,0),[a,0])
 assert.deepEqual(inFlight(shot,1),[b,0])
 assert.deepEqual(inFlight(shot,.5),[p,30])
 const hit={...shot,impact:{target:b,fraction:.5},land:[10,30]}
 assert.deepEqual(inFlight(hit,.82),[p,30])
 assert.deepEqual(inFlight(hit,1),[hit.land,0])
 }}
console.log('Curve direction, apex, endpoints and tree impacts passed')
