import fs from 'node:fs'
import assert from 'node:assert/strict'
import {build} from 'esbuild'
await build({entryPoints:['src/engine/engine.ts'],bundle:true,platform:'node',format:'esm',outfile:'/tmp/eng-pins.mjs',logLevel:'error'})
const E=await import('/tmp/eng-pins.mjs')
E.initEngine(JSON.parse(fs.readFileSync('public/course.json','utf8')))
let n=0,bad=0,steep=0
for(const g of E.dayGeos()) for(const p of g.hole.pins){n++; const q=[p[1],p[2]]; if(!E.pinLegal(g,q)){bad++; if(E.distRing(q,g.green.rings[0],true)>=E.PIN_EDGE_YD) steep++}}
for(const g of E.nightGeos()) for(const p of g.hole.pins){ assert(E.lieAt(g,[p[1],p[2]])==='green') }
console.log('pins',n,'moved',E.PIN_MOVES,'not fully legal',bad,'(edge ok, slope over 3%:',steep+')')
assert.equal(bad-steep,0,'every pin at least 4 yd from the green edge')
for(const g of E.dayGeos()){const ps=g.hole.pins;for(let i=0;i<ps.length;i++)for(let j=i+1;j<ps.length;j++){const d=Math.hypot(ps[i][1]-ps[j][1],ps[i][2]-ps[j][2]);assert(d>=5.99,'hole '+g.hole.n+' pins '+ps[i][0]+'/'+ps[j][0]+' only '+d.toFixed(1)+' yd apart')}}
// Left and Right are named from the player's side coming in, and Front is short of Back; 3 Gold plays the club card's 259
for(const g of E.dayGeos()){const o=Object.fromEntries(g.hole.pins.map(p=>[p[0],[p[1],p[2]]])),a=g.center,f=[...g.line].reverse().find(q=>E.dist(q,a)>60),u=E.norm(f,a);const l=p=>(p[0]-a[0])*u[1]-(p[1]-a[1])*u[0],d=p=>(p[0]-a[0])*u[0]+(p[1]-a[1])*u[1];if(o.Left&&o.Right)assert(l(o.Left)<l(o.Right),'left/right '+g.hole.n);assert(d(o.Front)<d(o.Back),'front/back '+g.hole.n);assert(o.Sunday,'Sunday '+g.hole.n)}
assert.equal(E.dayGeos()[2].hole.yd[2],259);assert.notEqual(E.lieAt(E.dayGeos()[2],E.teeSpot(E.dayGeos()[2],2)),'trees')
console.log('pins ok')
