import {chromium} from 'playwright-core'
import {preview} from 'vite'
import assert from 'node:assert/strict'
const server=await preview({preview:{host:'127.0.0.1',port:4203,strictPort:true,open:false}})
const browser=await chromium.launch({channel:'chrome'})
try{const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'})
 const errs=[];p.on('pageerror',e=>errs.push(String(e)));p.on('dialog',d=>d.accept())
 await p.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1:4203/')?r.continue():r.abort())
 await p.goto('http://127.0.0.1:4203/'); await p.locator('.home-btn',{hasText:'Quick round'}).tap({timeout:9000}); await p.locator('.home-btn',{hasText:'18 holes'}).tap(); await p.locator('.setup .primary').tap()
 const shot=p.locator('.hit'); await shot.tap(); await shot.evaluate(el=>el.click()); await p.waitForTimeout(3500)
 await p.getByRole('button',{name:'Menu'}).tap(); await p.locator('.quit-btn').tap({timeout:9000}); await p.waitForTimeout(600)
 assert.ok(await p.locator('.home').isVisible()); assert.equal(await p.locator('.home-btn',{hasText:'Continue'}).count(),0)
 assert.deepEqual(errs,[]); console.log('quit ok')}finally{await browser.close();await server.close()}
