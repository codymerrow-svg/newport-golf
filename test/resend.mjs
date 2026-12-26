// Play Away scores the online board refused are sent again later, once each, and never when they can't belong on a board.
import {createRequire} from 'node:module'
import assert from 'node:assert/strict'
const mem={};globalThis.localStorage={getItem:k=>mem[k]??null,setItem:(k,v)=>{mem[k]=String(v)},removeItem:k=>{delete mem[k]}}
const A=createRequire(import.meta.url)('../build-test/src/away.js');let status=403;const calls=[]
globalThis.fetch=async(u,o)=>{assert.match(u,/:commit$/);const w=JSON.parse(o.body).writes[0];assert.deepEqual(w.currentDocument,{exists:false});calls.push(w.update.name.split('/documents/')[1]+' '+w.update.fields.value.integerValue+' '+w.update.fields.name.stringValue);return{ok:status===200,status,json:async()=>({})}}
const round=(id,x={})=>A.saveAway({id,tee:1,diff:2,date:'2026-12-25',toPar:7,total:79,won:false,...x})
round('away-heronbell-stroke0-all-aaa');round('away-heronbell-match1-all-bbb');round('away-heronbell-stroke0-p6qm-ccc');round('away-claremont-stroke0-twice-ddd',{toPar:-2});round('away-rosinwood-major0-all-11abc-eee')
assert.equal(await A.resendAway('  '),0);assert.equal(calls.length,0,'no name, no post')
assert.equal(await A.resendAway('Cody'),0);assert.equal(calls.length,1,'a refusal stops the pass');status=200
assert.deepEqual(await Promise.all([A.resendAway('Cody'),A.resendAway('Cody')]),[2,0]);assert.deepEqual(calls.slice(1),['boards/away-heronbell-all-1-2/entries/away-heronbell-stroke0-all-aaa 7 Cody','boards/away-claremont-twice-1-2/entries/away-claremont-stroke0-twice-ddd -2 Cody'])
assert.equal(await A.resendAway('Cody'),0);assert.equal(calls.length,3,'never twice');status=409;round('away-windsor-stroke0-all-fff');assert.equal(await A.resendAway('Cody'),0);assert.equal(await A.resendAway('Cody'),0);assert.equal(calls.length,4,'already there counts as sent')
round('away-windsor-stroke0-all-ggg');assert.equal(await A.resendAway('Cody','away-windsor-stroke0-all-ggg'),0);assert.equal(calls.length,4,'the round being posted right now is left alone')
// every board name the game can write is one the database rules allow (docs/firestore.rules)
import fs from 'node:fs'
const rules=fs.readFileSync('docs/firestore.rules','utf8'),re=new RegExp(/board\.matches\('([^']+)'\)\n/.exec(rules)[1]);for(const c of A.AWAY)for(const l of c.holes===9?['all','twice']:['all','front','back'])for(const t of[0,1,2])for(const d of[0,1,2,3])assert.match(A.awayBoard(c.id,l,t,d),re)
for(const b of['island-0-0','island-2-3','r18-1-2','aces','wk-2026-12-21','c3-2026-12-21','ctp-4-1-1-2026-12','ld-18-0-3-2026-12'])assert.match(b,re);for(const b of['away-x','away-heronbell-p6qm-1-1','island-3-1','r18-1-4','scores'])assert.doesNotMatch(b,re)
console.log('resend ok')
