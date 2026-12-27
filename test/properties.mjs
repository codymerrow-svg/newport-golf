import fc from 'fast-check'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {build} from 'esbuild'
await build({entryPoints:['src/engine/engine.ts'],bundle:true,platform:'node',format:'esm',outfile:'/tmp/eng-properties.mjs',logLevel:'error'})
const E=await import('/tmp/eng-properties.mjs')
import {registerHooks} from 'node:module'
registerHooks({resolve(s,c,next){return next(s==='./engine/engine'?s+'.ts':s,c)}})
const {readGreen}=await import('../src/greenRead.ts')
E.initEngine(JSON.parse(fs.readFileSync('public/course.json','utf8')))
const holes=E.getGeos()
assert.equal(holes.length,18)
for(const g of holes){
 const read=readGreen(g)
 assert.equal(read,readGreen(g))
 assert(read.lines.length && read.lines.flat(2).every(Number.isFinite))
 for(const [p,a] of read.arrows){
 const [x,y]=E.greenGrad(g,p)
 assert(x*Math.cos(a)-y*Math.sin(a)<0)
 }
}
const n=max=>fc.integer({min:0,max})
const counts={shots:0,putts:0,penalties:0}
fc.assert(fc.property(n(17),n(100),n(4),n(29),n(359),fc.integer(),(i,p,k,m,angle,seed)=>{
 const g=holes[i],cup=g.hole.gc,t=angle*Math.PI/180
 const from=E.teePos(g,g.hole.yd[1]),club=E.DEFAULT_CLUBS[Math.abs(seed)%(E.DEFAULT_CLUBS.length-1)]
 const run=()=>{E.setRng(E.mulberry(seed));return E.simulate(g,from,'tee',club,10+p,cup,{mph:m,v:[m*Math.cos(t),m*Math.sin(t)],tempF:70},cup,E.SHAPES[k])}
 const r=run()
 assert.deepEqual(run(),r)
 assert([...r.end,...r.final,...r.land,r.total,r.carry].every(Number.isFinite))
 assert(r.total>=0&&r.carry>=0&&[0,1].includes(r.penalty))
 counts.shots++;counts.penalties+=r.penalty
 const d=1+p*.06,start=[cup[0]+d*Math.sin(t),cup[1]+d*Math.cos(t)]
 const putt=E.rollPutt(g,start,cup,cup,.6+m/30,0,Object.values(E.PUTT_CAP)[k%4])
 assert(putt.path.length>0&&putt.path.every(q=>q.every(Number.isFinite))&&putt.end.every(Number.isFinite))
 counts.putts++
}),{seed:12345,numRuns:12500})
console.log('18 greens checked',counts)

