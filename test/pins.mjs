import fs from 'node:fs'
import assert from 'node:assert/strict'
import * as E from '../src/engine/engine.ts'
E.initEngine(JSON.parse(fs.readFileSync('public/course.json','utf8')))
let n=0,bad=0,steep=0
for(const g of E.dayGeos()) for(const p of g.hole.pins){n++; const q=[p[1],p[2]]; if(!E.pinLegal(g,q)){bad++; if(E.distRing(q,g.green.rings[0],true)>=E.PIN_EDGE_YD) steep++}}
for(const g of E.nightGeos()) for(const p of g.hole.pins){ assert(E.lieAt(g,[p[1],p[2]])==='green') }
console.log('pins',n,'moved',E.PIN_MOVES,'not fully legal',bad,'(edge ok, slope over 3%:',steep+')')
assert.equal(bad-steep,0,'every pin at least 4 yd from the green edge')
console.log('pins ok')
