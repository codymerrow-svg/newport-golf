import {chromium} from 'playwright-core'
import {preview} from 'vite'
import assert from 'node:assert/strict'
const server=await preview({preview:{host:'127.0.0.1',port:4247,strictPort:true,open:false}})
const browser=await chromium.launch({channel:'chrome'})
try {
 const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'})
 const errors=[]
 p.setDefaultTimeout(20000)
 p.on('pageerror',e=>errors.push(String(e)))
 p.on('dialog',d=>d.dismiss())
 await p.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1:4247/')?r.continue():r.abort())
 await p.goto('http://127.0.0.1:4247/')
 const tap=text=>p.locator('.home-btn',{hasText:text}).first().tap()
 await tap('Quick round');await tap('18 holes');await p.locator('.setup .primary').tap()
 await p.locator('.hud').waitFor()
 for(const [i,name] of ['River Run','Horizon Lines','Sunday','Newport Tigers','Kearsarge','Sunapee','Stevens','Lebanon','Hanover','Springfield','Kimball Union','Three Club','Pin Hunt','Birdie Bank','Upstream'].entries()){
   await p.reload();await p.locator(".home").waitFor()
   await tap('Bonus')
   if(i<3)await tap('Horizon Golf');await tap(i<3?'2028':i<11?'Sugar River Championship':'Arcade')
   await tap(name)
   const tag=p.locator(i<3?'.route-tag':i<11?'.school-tag':'.arc-goal')
   await tag.waitFor()
   assert.ok((await tag.textContent()).includes(name))
   assert.ok((await p.locator('.hud-hole b').textContent())==='Hole '+([1,4,1,18][i-11]??1))
   console.log('Started',name)
   if(i===0 || i===3 || i===10 || i===11 || i===14){
     await p.locator('.hit').tap()
     await p.waitForFunction(()=>JSON.parse(localStorage.getItem('newport-resume-round-v1')||'null')?.ball.strokes===1)
     await p.reload();await tap('Resume round')
     await tag.waitFor()
     assert.ok((await tag.textContent()).includes(name))
   }
   if(i===3){
     await p.locator('.hud').tap()
     await p.locator('.hud-scorecard').tap()
     await p.locator('.school-board').waitFor()
     assert.equal(await p.locator('.school-board > div').count(),8)
   }
 }
 await p.reload();await tap('Quick round');await tap('18 holes')
 await p.locator('.hud').waitFor()
 assert.equal(await p.locator('.school-tag,.route-tag,.arc-goal').count(),0)
 assert.deepEqual(errors,[])
}finally{await browser.close();await server.close()}
