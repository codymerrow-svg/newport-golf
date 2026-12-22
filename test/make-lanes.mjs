// Works out TEE_LANES in src/engine/engine.ts: node test/make-lanes.mjs (only after the map, tees or aiming change)
import fs from 'node:fs'
const F='src/engine/engine.ts', course=JSON.parse(fs.readFileSync('public/course.json','utf8'))
fs.writeFileSync(F,fs.readFileSync(F,'utf8').replace(/export const TEE_LANES: number\[\]\[\] = .*;/,'export const TEE_LANES: number[][] = [];'))
const E=await import('../src/engine/engine.ts'); E.initEngine(course)
const R=x=>Math.round(x*10)/10, lanes=[], calm={mph:0,v:[0,0],tempF:70}
const lane=(g,a,b,far)=>{const l=[g.hole.n,R(a[0]),R(a[1]),R(b[0]),R(b[1]),far];lanes.push(l);E.clearLanes([l])}
const bag=c=>E.DEFAULT_CLUBS.map(x=>({...x,carry:x.carry*c/230}))
// the fairway spot leaving least to play, counting trees in the way as a cost
const target=(g,pos,carry)=>{const base=E.norm(pos,g.line[1]||g.center);let best=E.add(pos,base,carry*.9),bs=1e9
  for(let d=carry*.98;d>=90;d-=6)for(let deg=-30;deg<=30;deg+=3){const a=deg*Math.PI/180,u=[base[0]*Math.cos(a)-base[1]*Math.sin(a),base[0]*Math.sin(a)+base[1]*Math.cos(a)],p=E.add(pos,u,d)
    if(E.lieAt(g,p)!=='fairway'||E.cutsCorner(g,pos,p))continue;let n=0;for(let k=4;k<d;k+=4)if(E.treeAt(g,E.add(pos,u,k)))n++
    let e=0;const w=Math.max(6,d*.05);for(const q of [[u[1],-u[0]],[-u[1],u[0]],u,[-u[0],-u[1]]])if(E.lieAt(g,E.add(p,q,w))!=='fairway')e++
    for(const m of [1.07,1.13]){const q=E.add(pos,u,d*m);if(['trees','ob','water'].includes(E.lieAt(g,q))||E.treeAt(g,q))e+=2}const sc=E.toPlay(g,p)+n*8+e*7;if(sc<bs){bs=sc;best=p}}
  return best}
const rate=(g,tee,cl,seed)=>{E.setRng(E.mulberry(seed));const aim=E.defaultAim(g,tee,'tee',cl,g.center),pk=E.pickClub(cl,E.dist(tee,aim),'tee');let n=0;for(let i=0;i<200;i++)if(E.simulate(g,tee,'tee',cl[pk.idx],pk.power,aim,calm,g.center,'Straight').impact)n++;return {pct:n/2,aim}}
for(const g of E.dayGeos())for(const t of [0,1,2]){const tee=E.teeSpot(g,t)
  if(g.hole.par===3){lane(g,tee,g.center,11);continue}
  for(const c of [200,230,260,300])lane(g,tee,target(g,tee,c),10)}
// then widen only where a normal, well-aimed tee shot still finds trees too often
let todo=[];for(const g of E.dayGeos())for(const t of [0,1,2])for(const c of [185,200,215,230,245,260,280,300])todo.push([g,t,c])
for(let pass=0;pass<5;pass++){todo=todo.filter(([g,t,c])=>{const tee=E.teeSpot(g,t),{pct,aim}=rate(g,tee,bag(c),5+pass);if(pct>=4){lane(g,tee,aim,12+pass*3);return true}return false});console.log('pass',pass,todo.length)}
// the few tees where an everyday drive (up to 250) is still pinched get a wider landing area
for(let k=0;k<4;k++)for(const g of E.dayGeos())for(const t of [0,1,2])for(const c of [200,220,230,250]){const tee=E.teeSpot(g,t),{pct,aim}=rate(g,tee,bag(c),40+k);if(pct>=4.5)lane(g,tee,aim,27+k*4)}
fs.writeFileSync(F,fs.readFileSync(F,'utf8').replace('export const TEE_LANES: number[][] = [];',()=>'export const TEE_LANES: number[][] = '+JSON.stringify(lanes)+';'))
console.log(lanes.length,'lanes')
