import {chromium} from 'playwright-core'
import {preview} from 'vite'
import assert from 'node:assert/strict'
const server=await preview({preview:{host:'127.0.0.1',port:4190,strictPort:true,open:false}})
const browser=await chromium.launch({channel:'chrome'})
try{
 const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:2})
 const errors=[]; page.on('pageerror',e=>errors.push(String(e))); page.on('dialog',d=>d.dismiss())
 await page.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1:4190/')?r.continue():r.abort())
 await page.goto('http://127.0.0.1:4190/')
 await page.locator('.home-btn',{hasText:'Quick round'}).tap({timeout:9000}); await page.locator('.home-btn',{hasText:'18 holes'}).tap({timeout:9000}); await page.locator('.setup .primary').tap({timeout:9000})
 await page.reload(); await page.locator('.home-btn',{hasText:'Bonus'}).tap(); await page.locator('.home-btn',{hasText:'Glow Golf'}).tap(); await page.locator('.home-btn',{hasText:'Tee off'}).tap()
 await page.waitForTimeout(600)
 await page.screenshot({path:'night1.png'})
 console.log(await page.locator('.hud-hole').innerText())
 for(let i=0;i<3;i++){ await page.locator('.hit').tap(); await page.waitForFunction(()=>!document.querySelector('.hit').disabled,null,{timeout:12000}) }
 await page.screenshot({path:'night2.png'})
 console.log(await page.locator('.hud-hole').innerText(), await page.locator('.chip').allTextContents())
 await page.getByRole('button',{name:'Menu'}).tap(); await page.waitForTimeout(300); await page.screenshot({path:'night3.png'})
 assert.deepEqual(errors,[]); console.log('no page errors')
} finally { await browser.close(); server.httpServer.close() }
