// Play Away rounds waiting for a signal: right name, posted once, one refusal never blocks the rest. Fake network only.
import {buildSync} from 'esbuild';import {createRequire} from 'node:module';import assert from 'node:assert/strict'
const mem={};globalThis.localStorage={getItem:k=>mem[k]??null,setItem:(k,v)=>{mem[k]=String(v)},removeItem:k=>{delete mem[k]}}
buildSync({entryPoints:['src/away.ts'],bundle:true,format:'cjs',platform:'node',outfile:'/tmp/away-send.cjs',logLevel:'error'});const A=createRequire(import.meta.url)('/tmp/away-send.cjs')
let mode='off';const got=[],bad=new Set(),have=new Set();globalThis.fetch=async(u,o)=>{if(mode==='off')throw new TypeError('no signal');const w=JSON.parse(o.body).writes[0].update,id=w.name.split('/').pop();assert.match(w.name,/boards\/away-/);if(bad.has(id)){got.push('no '+id);return{ok:false,status:403}}if(have.has(id))return{ok:false,status:409};have.add(id);got.push(w.fields.name.stringValue+' '+id);return{ok:true}}
const id=x=>`away-claremont-stroke0-all-${x}`,put=(x,name)=>A.saveAway({id:id(x),tee:1,diff:2,date:'2026-12-27',toPar:2,total:36,won:false,...(name===undefined?{}:{name})})
put('old');put('blank','');put('a','Sam');put('b','Sam');put('c','Dad');bad.add(id('a'))
assert.equal(await A.resendAway(),0);assert.ok(A.awayWaiting(id('a')));assert.ok(!A.awayWaiting(id('old')))
mode='up';assert.equal(await A.resendAway(id('c')),1);assert.deepEqual(got,['no '+id('a'),'Sam '+id('b')]);got.length=0
have.add(id('c'));assert.equal(await A.resendAway(),0);assert.ok(A.wasSent(id('c')),'already there counts as sent')
for(let i=0;i<9;i++)await A.resendAway();assert.equal(got.length,5,'stops after six refusals');assert.ok(!A.awayWaiting(id('a')));assert.ok(!A.wasSent(id('a')))
A.nameAway(id('blank'),'Lee');got.length=0;await A.resendAway();assert.deepEqual(got,['Lee '+id('blank')]);console.log('away send ok')
