import fs from 'node:fs'
import assert from 'node:assert/strict'
import {build} from 'esbuild'
await build({entryPoints:['src/engine/engine.ts'],bundle:true,platform:'node',format:'esm',outfile:'/tmp/rules-eng.mjs',logLevel:'error'})
const E=await import('/tmp/rules-eng.mjs')
E.initEngine(JSON.parse(fs.readFileSync('public/course.json','utf8')))
const G=E.getGeos(); const W={mph:8,v:[0.6,0.8],tempF:70}
let water=0,ob=0,drops=0,bad=[]
const rnd=E.mulberry(99); E.setRng(E.mulberry(7)) // fixed seeds: a failure always repeats
for(const g of G){ const tee=E.teeSpot(g,1)
  for(let k=0;k<3000;k++){
    const aim=[g.center[0]+(E.gauss()*45),g.center[1]-(rnd()*120)]
    const ci=Math.floor(rnd()*13); const r=E.simulate(g,tee,'tee',E.DEFAULT_CLUBS[ci],60+rnd()*40,aim,W,g.center,['Straight','Draw','Fade','Hook','Slice'][k%5]||'Straight')
    const lf=E.lieAt(g,r.final)
    if(r.note.includes('water')){ water++
      if(r.penalty!==1) bad.push(`H${g.hole.n} water penalty ${r.penalty}`)
      if(lf==='water') bad.push(`H${g.hole.n} water drop lands in water`)
      { const u=E.norm(r.end,tee); let m=r.end; for(let j=0;j<600&&E.lieAt(g,m)==='water';j++) m=E.add(r.end,u,j) // where it crossed the edge
        if(E.dist(r.final,g.center)<E.dist(m,g.center)-0.01) bad.push(`H${g.hole.n} water drop nearer the hole than where it crossed`) } }
    if(r.note.includes('Out of bounds')||r.note.includes('out of bounds')){ ob++
      if(r.penalty!==1||E.dist(r.final,tee)>0.01) bad.push(`H${g.hole.n} OB not stroke-and-distance`) }
  }
  // penalty drop from rough/trees/sand near the fairway
  const cup=g.center
  for(let x=g.xmin;x<=g.xmax;x+=9)for(let y=g.ymin??0;y<=g.ymax;y+=15){const p=[x,y];const l=E.lieAt(g,p);if(!['rough','trees','sand'].includes(l))continue
    const q=E.fairwayDrop(g,p,cup); if(!q)continue; drops++; const nb={pos:q,lie:E.lieAt(g,q)}
    if(!['fairway','fringe'].includes(nb.lie)) bad.push(`H${g.hole.n} drop lie ${nb.lie}`)
    if(E.dist(nb.pos,cup)+0.6<E.dist(p,cup)) bad.push(`H${g.hole.n} drop nearer the hole`)
    if(E.treeAt(g,nb.pos)) bad.push(`H${g.hole.n} drop in trees`)
  }
}
console.log({water,ob,drops,problems:bad.length}); if(bad.length)console.log(bad.slice(0,10))
assert(drops>100); assert.equal(bad.length,0); console.log('rules ok')
// after a bad tee shot the first aim is on dry ground whenever there is some within reach: these spots used to point into the river and ponds
for(const [n,p] of [[5,[95,302]],[13,[-2,16]],[13,[4,51]],[15,[-40,104]],[17,[24,-2]]]){const g=G[n-1];for(const k of [190,250]){const cl=E.DEFAULT_CLUBS.map(c=>({...c,carry:c.carry*k/230})),a=E.defaultAim(g,p,'rough',cl,g.center);assert(!['water','ob'].includes(E.lieAt(g,a)),`H${n} from ${p}, ${k} yd driver, aims into ${E.lieAt(g,a)}`)}}
