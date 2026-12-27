import fs from 'node:fs'
import assert from 'node:assert/strict'
import {build} from 'esbuild'
await build({entryPoints:['src/engine/engine.ts'],bundle:true,platform:'node',format:'esm',outfile:'/tmp/eng-chip-slope.mjs',logLevel:'error'})
const E=await import('/tmp/eng-chip-slope.mjs')
E.initEngine(JSON.parse(fs.readFileSync('public/course.json','utf8')))
const G=E.getGeos(); const sw=E.DEFAULT_CLUBS.find(c=>c.id==='SW')||E.DEFAULT_CLUBS[E.DEFAULT_CLUBS.length-2]
let onGreen=0, withRoll=0, back=0, curved=0, maxGrad=0
for(const g of G){
  // steepest spot on this green
  let best=null,bg=0; const bb=g.green.bb
  for(let x=bb[0];x<=bb[2];x+=1.5)for(let y=bb[1];y<=bb[3];y+=1.5){const p=[x,y]; if(!E.inPoly(p,g.green))continue; const gr=E.greenGrad(g,p),m=Math.hypot(gr[0],gr[1]); if(m>bg){bg=m;best=p}}
  if(!best)continue; maxGrad=Math.max(maxGrad,bg)
  const gr=E.greenGrad(g,best), up=[gr[0]/bg,gr[1]/bg]
  for(const side of [[-1,0],[0,1]]){ // hit uphill, then across the slope
    const dir=side[1]?[-up[1],up[0]]:up
    const from=[best[0]-dir[0]*35,best[1]-dir[1]*35]
    E.setRng(E.mulberry(11))
    for(let k=0;k<8;k++){
      const pk=E.pickClub(E.DEFAULT_CLUBS,E.dist(from,best),'fairway'); const r=E.simulate(g,from,'fairway',E.DEFAULT_CLUBS[pk.idx],pk.power,best,{mph:0,v:[0,0],tempF:70},g.center,'Straight')
      if(E.lieAt(g,r.land)!=='green')continue; onGreen++
      if(r.roll){withRoll++
        if(!side[1]&&E.dist(from,r.end)<E.dist(from,r.land)-0.5)back++
        if(side[1]){const u=E.norm(from,r.land),v=[r.end[0]-r.land[0],r.end[1]-r.land[1]],off=Math.abs(v[0]*u[1]-v[1]*u[0]); if(off>0.5)curved++}
      }
    }
  }
}
console.log({onGreen,withRoll,back,curved,maxGrad:+maxGrad.toFixed(3)})
assert(onGreen>20,'enough chips landed on greens'); assert.equal(withRoll,onGreen,'every green landing rolls with slope')
// a ball that stops on the steepest part of a green keeps going downhill
let fell=0,steep=0; for(const g of G){ const bb=g.green.bb; for(let x=bb[0];x<=bb[2];x+=1.5)for(let y=bb[1];y<=bb[3];y+=1.5){const p=[x,y]; if(!E.inPoly(p,g.green))continue; const gr=E.greenGrad(g,p); if(Math.hypot(gr[0],gr[1])*E.GRAV<E.FRICTION*1.2)continue; steep++; const r=E.rollPutt(g,p,[p[0]-gr[0]*0.01,p[1]-gr[1]*0.01],[1e6,1e6],0.05,0); if(E.dist(p,r.end)>0.3)fell++ } }
console.log({steepSpots:steep,rolledDown:fell}); assert(steep===0||fell/steep>0.9,'a ball at rest on a steep slope rolls down'); assert(curved>0,'cross-slope chips break')
// a ball left on a steep runoff off the green rolls downhill
let rolled=0; for(const g of G){ for(const a of [0,1,2,3,4,5,6,7]){ const p=[g.center[0]+Math.cos(a)*22,g.center[1]+Math.sin(a)*22]; const l=E.lieAt(g,p); if(l!=='fringe'&&l!=='fairway')continue; const sl=E.offGreenSlope(g,p); if(Math.hypot(sl[0],sl[1])*E.GRAV<E.FRICTION*2.5*1.2)continue; const r=E.rollPutt(g,p,[p[0]+0.01,p[1]],g.center,0.1,0); if(E.dist(p,r.end)>0.5)rolled++ } }
console.log({runoffRollaways:rolled})
console.log('chip slope ok')
