// The spring major: field, cut, ties, saved state and round ids.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {build} from 'esbuild'
import {createRequire} from 'node:module'
await build({stdin:{contents:"export * from './src/major';export {awayRound,awayDone} from './src/away';export {versus} from './src/versus';export {springConditions} from './src/weather';export * from './src/engine/engine'",resolveDir:'.'},bundle:true,platform:'node',format:'cjs',outfile:'/tmp/major-test.cjs',logLevel:'error'})
const box=new Map();globalThis.localStorage={getItem:k=>box.get(k)??null,setItem:(k,v)=>box.set(k,String(v)),removeItem:k=>box.delete(k)}
const F=createRequire(import.meta.url)('/tmp/major-test.cjs');F.initEngine(JSON.parse(fs.readFileSync('public/course.json','utf8')));F.addAway(JSON.parse(fs.readFileSync('public/away/rosinwood.json','utf8')))
const pars=F.awayGeos('rosinwood').map(g=>g.hole.par);assert.equal(pars.reduce((a,b)=>a+b),72);assert.equal(new Set(F.fieldNames('11abc')).size,43);assert.equal(F.YOU,43);assert.deepEqual(F.fieldNames('11abc'),F.fieldNames('11abc'));assert.notDeepEqual(F.fieldNames('11abc').slice(4),F.fieldNames('11abd').slice(4))
const card=d=>pars.map((p,i)=>i<Math.abs(d)?p+Math.sign(d):p),live=(r,n)=>({round:r,holes:pars.map((p,i)=>({score:i<n?p:null,putts:2,fir:null,gir:null}))})
for(const [t,d] of [[1,1],[0,3],[2,0]]){const tag=F.newTag(t,d,123456789);assert.deepEqual(F.setupOf(tag),{tee:t,diff:d,seed:123456789});const id=F.majorId(tag,2)+'abc';assert.deepEqual(F.majorRound(id),{tag,round:2});assert.equal(F.awayRound(id).game,'major');assert.equal(F.versus(id),null)}
assert.equal(F.majorRound('away-rosinwood-stroke0-all-xyz'),null);assert.equal(F.majorRound('away-rosinwood-major9-all-11a-x'),null)
// a fixed draw: same tag, same board; and it moves hole by hole
{const s={tag:F.newTag(1,1,77),cards:[]};assert.deepEqual(F.majorBoard(s,live(0,9)),F.majorBoard(s,live(0,9)));const b=F.majorBoard(s,live(0,9));assert.equal(b.thru,9);assert.equal(b.rows.length,44);assert.equal(b.line,null);assert.equal(b.you.total,0)
 const full=F.majorBoard(s,live(0,18)),after=F.majorBoard({...s,cards:[card(0)]});for(const r of after.rows)assert.equal(r.total,full.rows.find(x=>x.i===r.i).total)}
// realistic scoring, a sane cut and one champion, over many tournaments
const show={};for(let d=0;d<4;d++)for(let t=0;t<3;t++){const win=[],cut=[];for(let n=0;n<120;n++){const tag=F.newTag(t,d,1000+n*7919),b=F.majorBoard({tag,cards:[card(-18),card(-18),card(-18),card(-18)]}),b2=F.majorBoard({tag,cards:[card(0),card(0)]});assert(b.champion.you&&b.over&&b.next===null);win.push(b.rows[1].total);cut.push(b2.line);const inn=b2.rows.filter(r=>!r.out);assert(inn.length>=22&&inn.length<=34,'made cut '+inn.length);assert(inn.every(r=>r.rounds[0]+r.rounds[1]<=b2.line));assert.equal(b2.missed,b2.line<0);assert.equal(b.rows.filter(r=>r.place===1).length,1)}
 win.sort((a,b)=>a-b);cut.sort((a,b)=>a-b);show[d+'/'+t]=[win[12],win[60],win[108],'cut',cut[60]].join(' ')}
console.log(show)
// missing the cut ends it; a full week files one result; stale or odd cards are refused
{const tag=F.newTag(1,1,5);F.keepMajor({tag,cards:[]});assert.equal(F.finishMajorRound(tag,1,card(0),'2026-12-25'),null);assert.equal(F.finishMajorRound('119',0,card(0),'2026-12-25'),null);assert.equal(F.finishMajorRound(tag,0,[4,4],'2026-12-25'),null);F.finishMajorRound(tag,0,card(18),'2026-12-25');assert.equal(F.finishMajorRound(tag,0,card(18),'2026-12-25'),null);const r=F.finishMajorRound(tag,1,card(18),'2026-12-25');assert(r.b.missed&&r.b.next===null);assert.equal(F.pastMajors().length,1);assert.equal(F.pastMajors()[0].cut,true)}
{const tag=F.newTag(1,1,6);F.keepMajor({tag,cards:[]});let r;for(let k=0;k<4;k++){r=F.finishMajorRound(tag,k,card(-12),'2026-12-25');assert.equal(r.b.next,k<3?k+1:null)}assert(r.b.champion.you);const p=F.pastMajors().at(-1);assert.equal(p.place,1);assert.equal(p.toPar,-48)}
// a tie at the top goes to one winner
{let seen=0;for(let n=0;n<4000&&seen<5;n++){const tag=F.newTag(1,1,n),b=F.majorBoard({tag,cards:[card(0),card(0),card(0),card(0)]});if(!b.over||b.missed)continue;const top=b.rows.filter(r=>!r.out&&r.total===b.rows[0].total);if(top.length>1){seen++;assert.equal(top.filter(r=>r.place===1).length,1);assert.equal(top[1].place,2)}}assert(seen>=3)}
for(let r=0;r<4;r++)for(const [i,g] of F.awayGeos('rosinwood').entries()){const k=F.majorPin(r,i,g.hole.pins.length);assert(k>=0&&k<g.hole.pins.length);const c=F.springConditions(g,'x'+r,i);assert(c.mph<=14&&c.wind.greenFrictionMult<.9)}
box.set('newport-major-v1','{"tag":"zz","cards":[]}');assert.equal(F.loadMajor(),null);box.set('newport-major-v1','nope');assert.equal(F.loadMajor(),null)
assert.deepEqual(F.awayDone(),[]);console.log('major ok')
