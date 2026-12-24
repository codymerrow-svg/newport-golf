import {chromium} from 'playwright-core'
import {preview} from 'vite'
import assert from 'node:assert/strict'
import {impact,carry} from '../src/smash.ts'
assert.equal(impact(0,0,0,105,0,false).points,200)
assert.equal(impact(2,8,0,225,5,true,true).points,8000)
assert.equal(impact(1,9,0,60,3,true).points,-400)
assert.equal(impact(2,6,1,225,1,false).hit,false)
assert.equal(carry(1.3),250)
const server=await preview({preview:{host:'127.0.0.1',port:4329,strictPort:true,open:false}})
const browser=await chromium.launch({channel:'chrome'})
try{
 const p=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true})
 const errors=[],assets=[]
 p.on('pageerror',e=>errors.push(String(e)))
 p.on('request',r=>assets.push(r.url()))
 await p.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1:4329/')?r.continue():r.abort())
 await p.goto('http://127.0.0.1:4329/')
 await p.locator('.home-btn',{hasText:'Bonus'}).tap()
 assert.ok(!assets.some(url=>url.includes('SmashRange')))
 await p.locator('.home-btn',{hasText:'Sugar River Smash'}).tap()
 await p.locator('.home-btn',{hasText:'Hit the range'}).tap()
 await p.locator('.smash canvas').waitFor()
 await p.waitForTimeout(250)
 assert.ok(assets.some(url=>url.includes('SmashRange')))
 if(process.env.RANGE_PROOF)await p.screenshot({path:'range.png'})
 const btn=p.locator('.smash-hit')
 // Advance animation time explicitly so host latency cannot turn a bullseye into a miss.
 await p.clock.install({time:new Date("2026-12-20T12:00:00Z")})
 await p.clock.pauseAt(new Date("2026-12-20T12:00:02Z"))
 for(let i=0;i<12;i++){
   const idx=i<4?i%3:0
   await p.locator('.smash-choices button').nth(idx).dispatchEvent('click')
   if(i===8)await p.locator('.smash-risk').dispatchEvent('click')
   await btn.dispatchEvent('click')
   await p.clock.runFor([336,752,1152][idx])
   await btn.dispatchEvent('click')
   await p.clock.runFor(1200)
   if(i===0)assert.match(await p.locator('.smash-note').textContent(),/Bullseye/)
 }
 await p.locator('.smash-end').waitFor()
 await p.clock.resume()
 const total=await p.locator('.smash-stats b').textContent()
 assert.ok(parseInt(total)>0)
 await p.waitForFunction(()=>Number(localStorage.getItem('newport-range-best-v1'))>0)
 await btn.tap()
 await p.locator('.smash canvas').waitFor()
 await p.getByRole('button',{name:'Exit range'}).tap()
 await p.locator('.smash').waitFor({state:'detached'})
 assert.deepEqual(errors,[])
 console.log('PASS 12 balls, 3 stages, risk, replay, best and exit')
}finally{await browser.close();await server.close()}
