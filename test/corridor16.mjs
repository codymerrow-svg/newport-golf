import fs from 'node:fs'
import assert from 'node:assert/strict'
import {build} from 'esbuild'
await build({entryPoints:['src/engine/engine.ts'],bundle:true,platform:'node',format:'esm',outfile:'/tmp/eng-corridor16.mjs',logLevel:'error'})
const E=await import('/tmp/eng-corridor16.mjs')
E.initEngine(JSON.parse(fs.readFileSync('public/course.json','utf8')))
const g=E.dayGeos()[15]
for(const t of [0,1,2]){const a=E.teeSpot(g,t),b=g.center,L=E.dist(a,b);let hits=0
 for(let k=0;k<=L;k+=0.5){const u=k/L,p=[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u];for(const off of [-10/3,-2,0,2,10/3]){const n=[(b[1]-a[1])/L,-(b[0]-a[0])/L];if(E.treeAt(g,[p[0]+n[0]*off,p[1]+n[1]*off]))hits++}}
 assert.equal(hits,0,'tee '+t)}
console.log('hole 16 corridor clear (10 ft each side, all tees)')
