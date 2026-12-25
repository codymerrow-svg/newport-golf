// Career field and medals: third place is always the target, hole scores add up, and old wins still count.
import assert from 'node:assert/strict'
import {build} from 'esbuild'
await build({stdin:{contents:"export * from './src/field'; export {wonKey,roundPrefix,unlocked} from './src/season'",resolveDir:'.'},bundle:true,platform:'node',format:'esm',outfile:'/tmp/field-test.mjs',logLevel:'error'})
const F=await import('/tmp/field-test.mjs?'+Date.now()), pars0=[5,4,4,3,4,4,3,4,4,5,3,4,4,4,4,3,4,5]
for(const e of F.EVENTS){const all=pars0,pars=all.slice(e.start??0),f=F.fieldFor(e);assert.equal(f.length+1,F.FIELD_SIZE);assert.equal(new Set(f.map(x=>x.name)).size,f.length)
 for(const x of f){assert.equal(x.by.length,e.holes);assert.equal(x.by.reduce((a,b)=>a+b,0),x.total,e.id+x.name);assert(x.by.every((v,i)=>pars[i]+v>=2))}
 assert.equal(f[2].total,e.target);assert(f[3].total>e.target);assert.deepEqual([f[0].total,f[1].total,e.target,e.target+1].map(v=>F.placeOf(e,v)>3),[false,false,false,true]);assert.equal(F.placeOf(e,f[0].total),1)
 const rows=n=>Array.from({length:e.holes},(_,i)=>({score:pars[i]+(i===0?n:0)})),id=F.roundPrefix(e)+'x'
 assert.equal(F.medalFor(e,[],[],all),null);assert.equal(F.medalFor(e,[F.wonKey(e)],[],all),3);assert.equal(F.medalFor(e,[F.medalKey(e,2)],[],all),2)
 assert.equal(F.medalFor(e,[],[{id,holes:rows(f[0].total)}],all),1);assert.equal(F.medalFor(e,[],[{id,holes:rows(e.target+1)}],all),null)
 const st=F.standing(e,Array(e.holes).fill(null).map((_,i)=>i<3?pars[i]:null),all);assert.equal(st.rows.length,F.FIELD_SIZE);assert.equal(st.rows.filter(x=>x.you).length,1)}
{const pars=pars0,by=id=>F.EVENTS.find(e=>e.id===id),o=by('open'),rd=n=>[{id:F.roundPrefix(o)+'x',holes:Array.from({length:18},(_,i)=>({score:pars[i]+(i?0:n)}))}]
 assert.deepEqual([o.target,by('legends').target,by('blueline').target],[3,2,-3]);const li=F.EVENTS.indexOf(by('legends'))
 assert(F.unlocked(li,F.doneWithMedals([],rd(3),pars)),'an older +3 at the Open now opens Legends');assert(!F.unlocked(li,F.doneWithMedals([],rd(4),pars)));assert.equal(F.medalFor(by('blueline'),['ev_blueline'],[],pars),3)}
assert.deepEqual([1,2,3,4,11,12,13,21,22,23,24].map(F.nth),['1st','2nd','3rd','4th','11th','12th','13th','21st','22nd','23rd','24th']);console.log('field ok')
