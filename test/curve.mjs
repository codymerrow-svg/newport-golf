import {chromium,webkit} from 'playwright-core'
import {preview} from 'vite'
import assert from 'node:assert/strict'
const server=await preview({preview:{host:'127.0.0.1',port:4189,strictPort:true,open:false}})
let browser
try{
 const useWebkit=process.env.WEBKIT==='1'
 browser=await (useWebkit?webkit:chromium).launch(useWebkit?{}:{channel:'chrome'})
 await Promise.all([320,390,430].map(async width=>{
 const page=await browser.newPage({viewport:{width,height:width===320?568:844},hasTouch:true,isMobile:true,deviceScaleFactor:2})
 const errors=[]
 page.on('pageerror',e=>errors.push(String(e)))
 page.on('dialog',d=>d.dismiss())
 await page.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1:4189/')?r.continue():r.abort())
 await page.addInitScript(()=>{let n=1234;Math.random=()=>((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296)})
 await page.goto('http://127.0.0.1:4189/')
 await page.locator('.home-btn',{hasText:'Quick round'}).tap({timeout:9000}); await page.locator('.home-btn',{hasText:'18 holes'}).tap({timeout:9000}); await page.locator('.setup .primary').tap({timeout:9000})
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth && document.documentElement.scrollHeight<=innerHeight))
 const shot=page.locator('.hit')
 
 const shape=width===430?'Draw':'Fade'
 await page.locator('.dock-side').last().tap()
 await page.locator('.shapes button',{hasText:shape}).tap()
 await page.locator('.shot-pick').waitFor({state:'detached'})
 await shot.tap()
 await page.waitForTimeout(1480)
 await page.screenshot({path:shape+width+'.png'})
 assert(await shot.isDisabled())
 await page.waitForFunction(()=>!document.querySelector('.hit').disabled,null,{timeout:9000})
 assert.deepEqual(errors,[])
 console.log(width,await page.locator('.hud-hole').innerText(),await page.locator('.chip').allTextContents())
 if(false){
 for(let i=0;i<12;i++){
 if((await shot.innerText()).includes('PUTT')){
 await page.screenshot({path:'green.png'});console.log('putt captured');break
 }
 if(await shot.isDisabled())break
 await shot.tap()
 await page.waitForFunction(()=>!document.querySelector('.hit').disabled,null,{timeout:9000})
 }
 assert((await shot.innerText()).includes('PUTT'))
 await shot.tap();await page.waitForTimeout(3500);assert.deepEqual(errors,[])
 }
 await page.close()
 }))
} finally {await browser?.close();server.httpServer.close()}

