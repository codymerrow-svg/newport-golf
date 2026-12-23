import {chromium} from 'playwright-core'
import {preview} from 'vite'
import assert from 'node:assert/strict'
const server=await preview({preview:{host:'127.0.0.1',port:4196,strictPort:true,open:false}})
const browser=await chromium.launch({channel:'chrome'})
try{
 const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:2})
 const errors=[]; page.on('pageerror',e=>errors.push(String(e))); page.on('dialog',d=>d.dismiss())
 await page.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1:4196/')?r.continue():r.abort())
 await page.goto('http://127.0.0.1:4196/')
 await page.locator('.home-btn',{hasText:'Quick round'}).tap({timeout:9000}); await page.locator('.home-btn',{hasText:'18 holes'}).tap({timeout:9000}); await page.locator('.setup .primary').tap({timeout:9000})
 await page.getByRole('button',{name:'Menu'}).tap(); await page.waitForTimeout(300)
 await page.locator('.sheet button[aria-label="Close"], .sheet .close').first().tap().catch(()=>{})
 await page.reload(); await page.waitForSelector('.home')
 await page.locator('.home-btn',{hasText:'Bonus'}).tap(); await page.locator('.home-btn',{hasText:'Frozen Open'}).tap({timeout:9000}); await page.locator('.home-btn',{hasText:'Tee off'}).tap(); await page.waitForTimeout(900)
 await page.screenshot({path:'frozen1.png'})
 const hud=await page.locator('.hud-hole').innerText(); console.log(hud)
 assert(/Frozen 1/.test(hud)); assert.deepEqual(errors,[]); console.log('frozen ok')
} finally { await browser.close(); await server.close() }
