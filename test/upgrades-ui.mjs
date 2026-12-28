import {chromium} from 'playwright-core'
import {preview} from 'vite'
import assert from 'node:assert/strict'
const U='http://127.0.0.1:4272/', K='newport-resume-round-v1'
const server=await preview({preview:{host:'127.0.0.1',port:4272,strictPort:true,open:false}})
const browser=await chromium.launch({channel:'chrome'})
try {
 const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'})
 const errors=[], commits=[]
 p.setDefaultTimeout(20000); p.on('pageerror',e=>errors.push(String(e))); p.on('dialog',d=>d.accept())
 await p.route('**/*',async r=>{const u=r.request().url(); if(u.startsWith(U))return r.continue()
  if(u.includes('firestore')){ if(u.endsWith(':commit')){const w=JSON.parse(r.request().postData()).writes[0].update;commits.push({path:w.name.split('/documents/')[1],f:w.fields});return r.fulfill({json:{}})} return r.fulfill({json:[]}) }
  return r.abort()})
 await p.goto(U)
 const tap=t=>p.locator('.home-btn',{hasText:t}).first().tap()
 const shot=n=>p.screenshot({path:`test/shot-${n}.png`})
 const cp=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),K)
 // Edits the saved round so only hole 1 is left, with the ball a short putt away, then finishes it for real.
 const finish=async(name,mix)=>{
  await p.waitForTimeout(700); await p.locator('.hit').tap(); await p.waitForTimeout(4500)
  let c=await cp(); assert(c,'checkpoint '+name)
  await p.evaluate(([k,c])=>{const g=[5,4,4,3,4,4,3,4,4,5,3,4,4,4,4,3,4,5];c.holes=c.holes.map((h,i)=>i?{score:g[i]-1,putts:1,fir:g[i]>3?true:null,gir:true,playedOrder:i,sg:{ott:0,app:0,arg:0,putt:0,total:0}}:{score:null,putts:null,fir:null,gir:null});c.holeIdx=0;localStorage.setItem(k,JSON.stringify(c))},[K,c])
  await p.reload(); if(mix)await p.evaluate(()=>{const x=JSON.parse(localStorage.getItem('newport-round-setups'));x.s=['1-1'];localStorage.setItem('newport-round-setups',JSON.stringify(x))}); await tap('Resume round')
  for(let i=0;i<14;i++){ if(await p.locator('.sheet-header h3',{hasText:'Round summary'}).count())break
   const hit=p.locator('.hit'); if(await hit.count()&&await hit.isEnabled())await hit.tap().catch(()=>{}); await p.waitForTimeout(3300)}
  await p.locator('.sheet-header h3',{hasText:'Round summary'}).waitFor(); await p.waitForTimeout(500); await shot(name)
  const text=await p.locator('.sheet').innerText(); await p.locator('.next-btn').tap(); await p.locator('.sheet-header h3',{hasText:'Awards'}).waitFor(); await p.locator('.next-btn').tap(); await p.waitForTimeout(400); return text }
 await tap('Quick round'); await tap('18 holes'); await p.locator('#setup-name').fill('Tester'); await p.locator('.setup .primary').tap(); await p.waitForTimeout(600)
 const hit=async()=>{const b=p.locator('.hit');if(await b.count()&&await b.isEnabled()){await b.tap().catch(()=>{});await p.waitForTimeout(200);await p.waitForFunction(()=>{const b=document.querySelector('.hit');return !b||!b.disabled||document.querySelector('.sheet')},null,{timeout:15000}).catch(()=>{})}}
 const resume=async()=>{await p.reload();await tap('Resume round')}, edit=async f=>{const c=await cp();await p.evaluate(([k,c])=>localStorage.setItem(k,JSON.stringify(c)),[K,f(c)||c]);await resume()}
 const last=c=>{const g=[5,4,4,3,4,4,3,4,4,5,3,4,4,4,4,3,4,5];c.holes=c.holes.map((h,i)=>i?{score:g[i],putts:2,fir:null,gir:true,playedOrder:i,sg:{ott:0,app:0,arg:0,putt:0,total:0}}:{score:null,putts:null,fir:null,gir:null});c.holeIdx=0;return c}
 const again=p.locator('.again-btn'), nxt=p.locator('.next-btn'); let summary=''; const out=async()=>{for(let i=0;i<14&&!await nxt.count();i++){await hit();await p.waitForTimeout(300)}await nxt.waitFor({timeout:15000});summary=await p.locator('.sheet').innerText();await nxt.tap();await again.waitFor()}
 const menu=async()=>{await p.locator('.side .round').first().tap();await p.waitForTimeout(250)}, tee=()=>p.locator('.sheet .tee-seg button').first()
 // reload loophole: the shot counts from the moment of contact
 await p.locator('.hit').tap();await p.waitForTimeout(150);const mid=await cp();assert(mid.shot);await resume();await p.waitForTimeout(5200);let c=await cp();assert.equal(c.ball.strokes,1+mid.shot.r.penalty);assert(!c.shot);assert(Math.abs(c.ball.pos[1]-mid.shot.r.final[1])<.01)
 // mid-hole: no new tee, no other hole
 await menu();assert(await tee().isDisabled());await p.locator('.holes button').nth(4).tap();await p.locator('.hole-nav b',{hasText:'Hole 5'}).waitFor();assert.equal(await p.locator('.info button',{hasText:'Play hole'}).count(),0);await p.locator('.sheet-close').tap();await p.waitForTimeout(200);await p.locator('.sheet-close').tap()
 // the last putt of a round, struck and then reloaded: the round still finishes and saves
 await edit(c=>{last(c);c.ball={...c.ball,strokes:3};c.shot={r:{...mid.shot.r,penalty:0,lie:'green',holed:true,impact:undefined},s:mid.shot.s}});await nxt.waitFor({timeout:15000});assert.equal(await p.locator('.sheet-close').count(),0);await nxt.tap();await again.waitFor();assert.equal(await again.innerText(),'Play again');await again.tap();await p.waitForTimeout(700)
 await menu();assert(await tee().isEnabled());await p.locator('.sheet-close').tap()
 for(const w of [/No safer|Safe line/,/No bolder|Bold line/,/Normal line/]){await p.locator('.aim-btn').tap();await p.waitForTimeout(200);assert.match(await p.locator('.chip').innerText(),w)}
 // four-round season
 await p.reload();await tap('Bonus');await tap('Celebrity Invitational');await tap('Pick your group');await p.locator('.invite-where button',{hasText:'Newport'}).tap();const inv=t=>p.locator('.invite button',{hasText:t}).first().tap();await inv('Season');await inv('Random three');await inv('9 holes');await inv('Start round 1');await p.waitForTimeout(500);assert.equal(await p.locator('.invite-strip span').count(),4)
 for(let r=1;r<=4;r++){await hit();await p.waitForTimeout(500);await edit(last);await out();assert.match(summary,r<4?new RegExp(`After ${r} of 4`):/champion/);assert.equal(await again.innerText(),r<4?`Play round ${r+1}`:'See the season');await again.tap();await p.waitForTimeout(600)}
 await inv('Start a new season');await inv('Scramble');await inv('Random three');await inv('9 holes');await inv('Tee off');await p.waitForTimeout(500);assert.equal(await p.locator('.invite-strip span').count(),2)
 const posts=commits.length;for(let i=0;i<2;i++){await hit();if(await p.locator('.chip').count())assert.match(await p.locator('.chip').innerText(),/'s (ball|wasn't better)/)} 
 await edit(last);await out();assert.match(summary,/Two-Man Scramble/);assert(!await p.locator('.scorecard-submit').count());assert.equal(commits.length,posts)
 // tempo readout
 await again.tap();await p.waitForTimeout(500);await menu();await p.locator('.sheet .swing-pick button',{hasText:/Swing meter/}).last().tap();await p.locator('.sheet-close').tap();await p.waitForTimeout(400)
 await p.evaluate(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms)),h=()=>document.querySelector('.hit').click();h();await w(700);h();await w(333);h()});await p.waitForTimeout(300);await shot('tempo');console.log(await p.locator('.tempo-read').innerText());assert.match(await p.locator('.tempo-read').innerText(),/Tempo \d\.\d to 1, quick going back/)
 console.log('paths',[...new Set(commits.map(c=>c.path.split('/').slice(0,2).join('/')))].join(' ')); assert.equal(errors.length,0,errors.join()); console.log('upgrades-ui ok')
} finally { await browser.close(); await server.close() }
