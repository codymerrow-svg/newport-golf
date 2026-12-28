import {chromium} from 'playwright-core'
import {preview} from 'vite'
import assert from 'node:assert/strict'
const U='http://127.0.0.1:4271/', K='newport-resume-round-v1'
const server=await preview({preview:{host:'127.0.0.1',port:4271,strictPort:true,open:false}})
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
 // Celebrity Invitational from the Bonus menu: search, random, pick, play a hole, resume, finish
 await p.reload(); await tap('Bonus'); await tap('Celebrity Invitational'); await tap('Pick your group'); await p.locator('.invite-where button',{hasText:'Newport'}).tap(); await p.locator('.invite').waitFor(); await p.waitForTimeout(300); await shot('invite')
 await p.locator('.invite button',{hasText:'Random three'}).tap(); assert.equal(await p.locator('.invite-picks .on').count(),3); assert(await p.locator('.invite .primary').isEnabled())
 for(let i=0;i<3;i++)await p.locator('.invite-picks .on').first().tap()
 await p.locator('.invite-list button',{hasText:'Tony Romo'}).tap(); await p.locator('.invite input').fill('barkley'); await p.locator('.invite-list button').first().tap(); await p.locator('.invite input').fill('good good'); assert(await p.locator('.invite-list button').count()>5); await p.locator('.invite-list button',{hasText:'Brad Dalke'}).tap()
 await shot('invite-picked'); assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false); await p.locator('.invite .primary').tap()
 await p.waitForTimeout(500); assert.equal(await p.locator('.invite-strip span').count(),4); await shot('invite-play')
 const text=await finish('invite-end'); console.log(text.slice(0,500)); assert.match(text,/Tony Romo/); assert.match(text,/Charles Barkley/); assert.match(text,/simulated/)
 // swing meter: three real taps in tempo
 await p.reload(); await tap('Quick round'); await tap('18 holes'); await p.waitForTimeout(600); await p.locator('.side .round').first().tap();await p.locator('.sheet .swing-pick button',{hasText:/Swing meter/}).last().tap();await p.locator('.sheet-close').tap();await p.waitForTimeout(500)
 await shot('meter-idle'); const r=await p.evaluate(async()=>{const hit=document.querySelector('.hit'),mk=q=>document.querySelector('.meter .mk.'+q)?.style.left,w=ms=>new Promise(r=>setTimeout(r,ms)),out={}
  hit.click(); const t0=performance.now(); let prev=-99; while(performance.now()-t0<3000){await new Promise(requestAnimationFrame);const x=parseFloat(mk('pos')),t=parseFloat(mk('tgt'));if(x>=t){out.back=performance.now()-t0;break}} hit.click(); const t1=performance.now(); const zero=100*.25/1.35
  while(performance.now()-t1<2000){await new Promise(requestAnimationFrame);const x=parseFloat(mk('pos'));if(!(x>zero)){out.down=performance.now()-t1;break}} hit.click(); return out})
 console.log('measured on screen: back',Math.round(r.back),'ms, down',Math.round(r.down),'ms, ratio',(r.back/r.down).toFixed(2)); assert(r.back/r.down>2.4&&r.back/r.down<3.4)
 // a real thumb: 80 ms presses in perfect tempo must be a pure strike (a click only fires on release, too late)
 await p.waitForTimeout(4500); {const cdp=await p.context().newCDPSession(p),b=await p.locator('.hit').boundingBox(),at={x:b.x+b.width/2,y:b.y+b.height/2},w=ms=>new Promise(r=>setTimeout(r,ms)); let pure=0
  for(let k=0;k<3;k++){await p.waitForFunction(()=>{const b=document.querySelector('.hit');return b&&!b.disabled});await w(500);const t=performance.now(),press=async()=>{await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[at]});await w(80);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})}
   press();await w(1000-(performance.now()-t));press();await w(1333-(performance.now()-t));await press();await w(1200);if(/pure strike/.test(await p.locator('.chip').innerText().catch(()=>'')))pure++} console.log('pure strikes from real taps',pure,'of 3');assert(pure>=2)}
 await p.waitForTimeout(4500); console.log(await p.locator('.chip').innerText().catch(()=>'')); {const c=await cp();assert(c.ball.strokes>=1||c.holeIdx>0)}; await shot('meter-after')
 console.log('paths',[...new Set(commits.map(c=>c.path.split('/').slice(0,2).join('/')))].join(' ')); assert.equal(errors.length,0,errors.join()); console.log('invite-ui ok')
} finally { await browser.close(); await server.close() }
