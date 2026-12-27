import {chromium} from 'playwright-core'
import {preview} from 'vite'
import assert from 'node:assert/strict'
const server=await preview({preview:{host:'127.0.0.1',port:4191,strictPort:true,open:false}})
const browser=await chromium.launch({channel:'chrome'})
try{
 const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:2})
 const errors=[]; page.on('pageerror',e=>errors.push(String(e))); page.on('dialog',d=>d.dismiss())
 await page.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1:4191/')?r.continue():r.abort())
 await page.goto('http://127.0.0.1:4191/')
 await page.locator('.home-btn',{hasText:'Quick round'}).tap({timeout:9000}); await page.locator('.home-btn',{hasText:'18 holes'}).tap({timeout:9000}); await page.locator('.setup .primary').tap({timeout:9000})
 await page.waitForTimeout(2500); await page.screenshot({path:'heritage1.png'})
 const txt=await page.evaluate(()=>[...document.querySelectorAll('*')].filter(e=>e.shadowRoot).map(e=>e.shadowRoot.textContent.replace(/\s+/g,' ').slice(0,300)).join(' | '))
 console.log('overlay:',txt.slice(0,300))
 const skip=page.getByRole('button',{name:/skip/i}); console.log('skip buttons',await skip.count())
 if(await skip.count()){ await skip.first().tap(); await page.waitForTimeout(800) }
 const left=await page.evaluate(()=>[...document.querySelectorAll('*')].filter(e=>e.shadowRoot&&e.shadowRoot.querySelector('main')).length)
 console.log('overlay after skip',left)
 const ask=page.getByRole('dialog',{name:/Skip flyovers/}); await ask.waitFor(); await page.screenshot({path:'heritage-ask.png'})
 for(const b of await ask.locator('button').all()){const x=await b.boundingBox();assert.ok(x.height>=50&&x.x>=0&&x.x+x.width<=390)}
 const shadow=()=>page.evaluate(()=>[...document.querySelectorAll('*')].some(e=>e.shadowRoot?.querySelector('#skip'))),jump=async n=>{await page.locator('.side button').first().tap();await page.locator('.grid.holes button').nth(n-1).tap();await page.getByRole('button',{name:`Play hole ${n} now`}).tap();await page.waitForTimeout(1800)}
 await ask.getByRole('button',{name:/No/}).tap(); assert.equal(await ask.count(),0); assert.equal(await page.evaluate(()=>localStorage.getItem('newport-fly-off')),null)
 await jump(5); assert.ok(await shadow(),'No: the next hole still flies'); await page.getByRole('button',{name:/skip/i}).first().tap(); await ask.getByRole('button',{name:/No/}).tap()
 // a new round flies again; Yes turns them off for that round only
 const again=async()=>{await page.reload();await page.locator('.home-btn',{hasText:'Quick round'}).tap();await page.locator('.home-btn',{hasText:'18 holes'}).tap();await page.waitForTimeout(1800)}
 await again(); assert.ok(await shadow()); await page.getByRole('button',{name:/skip/i}).first().tap(); await ask.getByRole('button',{name:/Yes/}).tap(); assert.equal(await ask.count(),0); assert.ok(await page.evaluate(()=>localStorage.getItem('newport-fly-off')))
 await jump(6); assert.ok(!await shadow(),'Yes: no more flyovers'); assert.equal(await ask.count(),0); await again(); assert.ok(await shadow(),'the next round has them again'); await page.getByRole('button',{name:/skip/i}).first().tap(); await ask.getByRole('button',{name:/Yes/}).tap()
 await page.locator('.hit').tap(); await page.waitForFunction(()=>!document.querySelector('.hit').disabled,null,{timeout:12000})
 await page.screenshot({path:'heritage2.png'})
 assert.deepEqual(errors,[]); console.log('no page errors')
} finally { await browser.close(); server.httpServer.close() }
