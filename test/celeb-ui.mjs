// Celebrity Invitational away from Newport: plays, resumes, finishes, keeps out of Newport records, and a season carries on.
import {chromium} from 'playwright-core'
import {preview} from 'vite'
import assert from 'node:assert/strict'
const U='http://127.0.0.1:4391/',K='newport-resume-round-v1',S='newport-celeb-v1'
const server=await preview({preview:{host:'127.0.0.1',port:4391,strictPort:true,open:false}}),browser=await chromium.launch({channel:'chrome'})
try {
 const p=await browser.newPage({viewport:{width:320,height:568},hasTouch:true,isMobile:true}),errors=[],writes=[];p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(String(e)));p.on('dialog',d=>d.accept())
 await p.route('**/*',r=>{const u=r.request().url();if(u.startsWith(U))return r.continue();if(u.includes('firestore')&&r.request().method()!=='GET')writes.push(r.request().postData()||'');return r.abort()})
 await p.goto(U);await p.locator('.app,.island,.crash').first().waitFor({state:'attached'});await p.waitForTimeout(200);await p.evaluate(()=>localStorage.setItem('newport-heritage-auto','off'));await p.reload();await p.locator('.app,.island,.crash').first().waitFor({state:'attached'});await p.waitForTimeout(200)
 const tap=t=>p.locator('.home-btn',{hasText:t}).first().tap(),inv=t=>p.locator('.invite button',{hasText:t}).first().tap(),store=k=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)||'null'),k)
 await tap('Quick round');await tap('Play Away');await p.locator('.home-btn',{hasText:'Neon Orbit'}).waitFor();await p.locator('.back-btn').tap();await p.locator('.home-btn',{hasText:'Front 9'}).waitFor();await p.reload();await p.locator('.app,.island,.crash').first().waitFor({state:'attached'});await p.waitForTimeout(200)
 const open=async()=>{await tap('Bonus modes');await tap('Celebrity Invitational');await tap('Pick your group')}
 const finish=async()=>{await p.waitForTimeout(700);await p.locator('.hit').tap();await p.waitForTimeout(4500);const id=await p.evaluate(k=>{const c=JSON.parse(localStorage.getItem(k));c.holes=c.holes.map((h,i)=>i?{score:4,putts:2,fir:true,gir:true,playedOrder:i,sg:{ott:0,app:0,arg:0,putt:0,total:0}}:{score:null,putts:null,fir:null,gir:null});c.holeIdx=0;localStorage.setItem(k,JSON.stringify(c));return c.id??c.roundId},K)
  await p.reload();await p.locator('.app,.island,.crash').first().waitFor({state:'attached'});await p.waitForTimeout(200);await tap('Resume round');await p.locator('.invite-strip').waitFor()
  for(let i=0;i<16;i++){if(await p.locator('.sheet-header h3',{hasText:'Round summary'}).count())break;const h=p.locator('.hit');if(await h.count()&&await h.isEnabled())await h.tap().catch(()=>{});await p.waitForTimeout(3300)}
  await p.locator('.sheet-header h3',{hasText:'Round summary'}).waitFor();return id}
 await open();await inv('Random three');await p.locator('.invite .primary').tap();await p.locator('.setup .primary').tap();await p.locator('.invite-strip').waitFor();assert.equal(await p.locator('.invite-strip span').count(),4)
 console.log('round',await finish());let a=await store(S);assert.equal(a.length,1);assert.match(a[0].id,/^away-neonorbit-celeb0-all-inv/);assert.equal(a[0].pars.length,18);assert.equal((await store('newport-save'))?.rounds?.length??0,0)
 await p.locator('.next-btn').tap();await p.locator('.sheet',{hasText:'Newport rounds, handicap and Local Legend progress are unchanged'}).waitFor()
 await p.reload();await p.locator('.app,.island,.crash').first().waitFor({state:'attached'});await p.waitForTimeout(200);await open();await inv('Season');await inv('Random three');await inv('9 holes');await inv('Start round 1');await p.locator('.invite-strip').waitFor();await finish();a=await store(S);assert.equal(a.length,2);assert.equal(a[1].holes.length,9);assert.match(a[1].id,/celeb0-front-ivs9/)
 await p.reload();await p.locator('.app,.island,.crash').first().waitFor({state:'attached'});await p.waitForTimeout(200);await open();await inv('Season');console.log(await p.locator('.invite').innerText().then(t=>t.slice(0,500)));await p.locator('.invite button',{hasText:/round 2/i}).first().tap();await p.locator('.invite-strip').waitFor()
 // another course from the list, and Newport
 await p.reload();await p.locator('.app,.island,.crash').first().waitFor({state:'attached'});await p.waitForTimeout(200);await open();await inv('One round');await p.locator('.invite-where select').selectOption({index:3});await inv('Random three');await p.locator('.invite .primary').tap();await p.locator('.invite-strip').waitFor()
 await p.reload();await p.locator('.app,.island,.crash').first().waitFor({state:'attached'});await p.waitForTimeout(200);await open();await inv('One round');await p.locator('.invite-where button',{hasText:'Newport'}).tap();await inv('Random three');await p.locator('.invite .primary').tap();await p.locator('.invite-strip').waitFor()
 assert.equal(writes.filter(w=>/celeb0|"inv/.test(w)).length,0,'nothing posted');assert.deepEqual(errors,[]);console.log('celeb-ui ok')
} catch(e){await browser.contexts()[0].pages()[0].screenshot({path:'/tmp/celebfail.png'});throw e} finally {await browser.close();await server.close()}
