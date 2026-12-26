import {chromium} from 'playwright-core'
import {preview} from 'vite'
import assert from 'node:assert/strict'
const server=await preview({preview:{host:'127.0.0.1',port:4192,strictPort:true,open:false}})
const browser=await chromium.launch({channel:'chrome'})
try{
 const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:2})
 const errors=[]; page.on('pageerror',e=>errors.push(String(e))); page.on('dialog',d=>d.dismiss())
 await page.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1:4192/')?r.continue():r.abort())
 await page.goto('http://127.0.0.1:4192/')
 await page.locator('.home-btn',{hasText:'Quick round'}).tap({timeout:9000}); await page.locator('.home-btn',{hasText:'18 holes'}).tap({timeout:9000}); await page.locator('.setup .primary').tap({timeout:9000})
 await page.reload(); await page.waitForSelector('.home'); await page.waitForTimeout(500)
 await page.screenshot({path:'home1.png'})
 await page.getByRole('button',{name:'Local Legend',exact:true}).tap(); await page.waitForTimeout(400)
 assert(await page.getByText('Season').count()>0)
 await page.screenshot({path:'home2.png'})
 assert.deepEqual(errors,[]); console.log('home ok, no page errors')
} finally { await browser.close(); server.httpServer.close() }
