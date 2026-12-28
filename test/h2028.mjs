// Horizon 2027 and 2028: every new bunker sits clear of other sand, greens, water, tees and cart paths, tees and pins are legal, and the real course is untouched.
import {build} from 'esbuild'
import fs from 'node:fs'
import assert from 'node:assert/strict'
await build({stdin:{contents:"export * from './src/engine/engine';export {WORK27,WORK28} from './src/engine/h2028';export {bonus} from './src/bonus28'",resolveDir:'.'},bundle:true,platform:'node',format:'esm',outfile:'/tmp/h28t.mjs',logLevel:'error'});globalThis.localStorage={getItem:()=>null,setItem(){},removeItem(){}}
const E=await import('/tmp/h28t.mjs?'+Date.now());E.initEngine(JSON.parse(fs.readFileSync('public/course.json','utf8')));if(!E.land(E.dayGeos()[0].w)){console.log('h2028 skipped: made-up test course');process.exit(0)}
const D=E.dayGeos(),snap=()=>JSON.stringify(D.map(g=>[g.hole.yd,g.hole.tf,g.hole.pins,g.polys.map(q=>q.k).join('')])),before=snap(),trees=[...E.landTrees().r].reduce((a,b)=>a+b)
assert.equal(Object.keys(E.WORK28).length,11);assert.equal(Object.values(E.WORK27).reduce((t,p)=>t+(p.tee?.length??0),0),7)
for(const [name,G] of [['2027',E.build2027()],['2028',E.build2028(0)],['2028',E.build2028(1)],['2028',E.build2028(2)],['2030',E.build2030()]])for(const g of G){const n=g.hole.n,d=D[n-1],near=q=>q.bb[2]>g.xmin-50&&q.bb[0]<g.xmax+50&&q.bb[3]>-20&&q.bb[1]<g.ymax+40,sand=g.polys.filter(q=>q.k==='b'&&near(q)),old=q=>d.polys.some(x=>x.k==='b'&&Math.abs(x.bb[0]-q.bb[0])+Math.abs(x.bb[1]-q.bb[1])<.01),carts=E.land(g.w).cart.map(c=>c.map(p=>E.toFrame(g,p)))
 assert.ok((name==='2028'&&n===11||g.hole.yd[0]>g.hole.yd[1])&&g.hole.yd[1]>g.hole.yd[2],`${name} yards ${n}`);for(const q of g.hole.pins)assert.ok(E.pinLegal(g,[q[1],q[2]]),`${name} pin ${n}`)
 for(const [t] of E.WORK27[n]?.tee??[]){const s=E.teeSpot(g,t);assert.equal(E.lieAt(g,s),'tee',`${name} tee ${n}`);assert.ok(!E.treeAt(g,s))}
 for(const q of sand){if(old(q))continue;const at=`${name} hole ${n} sand ${q.bb.map(Math.round)}`;for(const p of q.rings[0]){for(const o of sand)if(o!==q)assert.ok(!E.inPoly(p,o)&&E.distRing(p,o.rings[0],true)>1.2,at+' touches sand');for(const r of g.polys)if(r.k==='g'&&near(r))assert.ok(!E.inPoly(p,r)&&E.distRing(p,r.rings[0],true)>.4,at+' on a green');assert.ok(!['water','tee','green','ob'].includes(E.lieAt(d,p)),at+' '+E.lieAt(d,p));for(const c of carts)assert.ok(E.distRing(p,c,false)>1.9,at+' on the cart path')}}}
const g30=E.build2030()[9];assert.equal(E.lieAt(g30,[14.4,214]),'sand','2030 keeps the church pews');const g10=E.build2028(1)[9];assert.equal(E.lieAt(g10,[14.4,214]),'sand');assert.notEqual(E.lieAt(g10,[14.4,218.5]),'sand','the church pews are grass')
assert.equal(snap(),before,'the real course is untouched');assert.equal([...E.landTrees().r].reduce((a,b)=>a+b),trees);assert.deepEqual(E.bonus('hz27-0-abc'),{route:4,school:-1,title:'Horizon Golf 2027'});assert.equal(E.bonus('trial27-abc').title,'')
console.log('h2028 ok')
