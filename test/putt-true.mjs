// The aiming line tells the truth: it never bends to the cup, the read drops the ball over the middle, firm putts run by, and a rolling ball breaks 5/7 as much as a sliding one.
import fs from 'node:fs'; import assert from 'node:assert/strict'; import {build} from 'esbuild'
await build({stdin:{contents:"export * from './src/engine/engine';export {rollLine,aimLine} from './src/roll'",resolveDir:'.'},bundle:true,platform:'node',format:'esm',outfile:'/tmp/eng-true.mjs',logLevel:'error'})
const E=await import('/tmp/eng-true.mjs'); E.initEngine(JSON.parse(fs.readFileSync('public/course.json','utf8')))
let seed=5; const R=()=>(seed=(seed*16807)%2147483647)/2147483647, G=E.getGeos().filter(g=>!g.hole.ice), D=E.dist
let bend=0,n=0,in_=0,by=0,firm=0,slide=0
for(let k=0;k<160;k++){ const g=G[k%G.length],pin=g.hole.pins[k%g.hole.pins.length],cup=[pin[1],pin[2]],a=R()*6.283,L=1+R()*9,b=[cup[0]+L*Math.cos(a),cup[1]+L*Math.sin(a)]; if(!E.inPoly(b,g.green))continue
 const cap=[E.PUTT_CAP.Beginner,E.PUTT_CAP.Amateur,E.PUTT_CAP.Pro,E.PUTT_CAP.Tour][k%4],aim=E.readPutt(g,b,cup,cap); n++
 if(E.rollPutt(g,b,aim,cup,1,0,cap).holed)in_++
 for(let f=.6;f<=1.4;f+=.05){ const to=[b[0]+(aim[0]-b[0])*f,b[1]+(aim[1]-b[1])*f],r=E.rollPutt(g,b,to,cup,1,0,cap),free=E.rollPutt(g,b,to,cup,1,0,[0,0]).path; if(!r.holed)continue
  E.aimLine(r.path,true).forEach((q,i)=>{if(free[i])bend=Math.max(bend,D(q,free[i]))})
  const L2=E.rollLine(r.path,true); slide=Math.max(slide,D(r.path[r.path.length-2],cup)); assert(D(L2[L2.length-1],cup)<1e-6,'the drawn ball ends in the cup') }
 if(L>2){const to=[b[0]+(aim[0]-b[0])*2.6,b[1]+(aim[1]-b[1])*2.6]; firm++; if(!E.rollPutt(g,b,to,cup,1,0,cap).holed)by++} }
assert(n>100); assert(in_/n>.95,`the read holes ${in_} of ${n}`); assert(bend<.02,`line bent ${bend.toFixed(3)} yd off the real roll`); assert(slide<=.3,'slid '+slide); assert(by/firm>.85,`${by} of ${firm} much too firm putts run by`)
assert(Math.abs(E.GRAV-10.73*5/7)<1e-9)
console.log(`${n} putts: the read holes ${in_}, the line is never off the real roll (${(bend*36).toFixed(2)} in), ${by} of ${firm} far too firm run by`)
