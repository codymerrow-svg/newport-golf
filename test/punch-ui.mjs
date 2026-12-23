import {chromium} from 'playwright-core'
import {preview} from 'vite'
import assert from 'node:assert/strict'
const U='http://127.0.0.1:4264/', K='newport-resume-round-v1'
const server=await preview({preview:{host:'127.0.0.1',port:4264,strictPort:true,open:false}})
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
  await p.reload(); if(mix)await p.evaluate(()=>{const x=JSON.parse(localStorage.getItem('newport-round-setups'));x.s=['2-1'];localStorage.setItem('newport-round-setups',JSON.stringify(x))}); await tap('Resume round')
  for(let i=0;i<14;i++){ if(await p.locator('.sheet-header h3',{hasText:'Round summary'}).count())break
   const hit=p.locator('.hit'); if(await hit.count()&&await hit.isEnabled())await hit.tap().catch(()=>{}); await p.waitForTimeout(3300)}
  await p.locator('.sheet-header h3',{hasText:'Round summary'}).waitFor(); await p.waitForTimeout(500); await shot(name)
  const text=await p.locator('.sheet').innerText(); await p.locator('.next-btn').tap(); await p.locator('.sheet-header h3',{hasText:'Awards'}).waitFor(); await p.locator('.next-btn').tap(); await p.waitForTimeout(400); return text }
 await tap('Quick round'); await tap('18 holes'); await p.locator('#setup-name').fill('Tester'); await p.locator('.setup .primary').tap(); await p.waitForTimeout(600)
 const tap2=async x=>{await p.locator('.side .round').first().tap();await p.locator('.sheet .swing-pick button',{hasText:new RegExp(x)}).last().tap();await p.locator('.sheet-close').tap();await p.waitForTimeout(400)}
 // auto punch out from the trees
 await p.reload(); await tap('Quick round'); await tap('18 holes'); await p.waitForTimeout(700); await p.locator('.hit').tap(); await p.waitForTimeout(4500)
 const c=await cp(); c.ball.pos=[24,126]; c.ball.lie='trees'; await p.evaluate(([k,c])=>localStorage.setItem(k,JSON.stringify(c)),[K,c]); await p.reload(); await tap('Resume round'); await p.waitForTimeout(700)
 await p.locator('.punch-btn').waitFor(); await shot('punch'); const box=async q=>await p.locator(q).count()?p.locator(q).first().boundingBox():null; const clear=async qs=>{const b=await box('.punch-btn');for(const q of qs){const m=await box(q);if(m)assert(b.y+b.height<=m.y||m.y+m.height<=b.y||b.x+b.width<=m.x||m.x+m.width<=b.x,'punch button overlaps '+q)}}; await clear(['.dock','.drop-btn','.chip']);
 await tap2('Swing meter'); await p.locator('.meter').waitFor(); await clear(['.dock','.meter','.drop-btn']); await shot('punch-meter'); console.log('punch button clear of meter'); await p.locator('.punch-btn').tap(); await p.waitForTimeout(4500); const d=await cp(); console.log('punch out:',d.ball.lie,'strokes',c.ball.strokes,'->',d.ball.strokes); assert(d.ball.strokes>c.ball.strokes&&d.ball.strokes<=c.ball.strokes+2); await shot('punched')
 console.log('paths',[...new Set(commits.map(c=>c.path.split('/').slice(0,2).join('/')))].join(' ')); assert.equal(errors.length,0,errors.join()); console.log('compete-ui ok')
} finally { await browser.close(); await server.close() }
