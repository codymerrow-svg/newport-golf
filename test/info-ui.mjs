import {chromium} from 'playwright-core'
import {preview} from 'vite'
const server=await preview({preview:{host:'127.0.0.1',port:4202,strictPort:true,open:false}})
const browser=await chromium.launch({channel:'chrome'})
try{const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:1,reducedMotion:'reduce'})
 const errs=[];p.on('pageerror',e=>errs.push(String(e)))
 await p.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1:4202/')?r.continue():r.abort())
 await p.goto('http://127.0.0.1:4202/'); await p.locator('.home-btn',{hasText:'Options'}).tap({timeout:9000}); await p.locator('.info-btn').first().tap({timeout:9000}); await p.waitForTimeout(800)
 await p.screenshot({path:'i1.png'})
 await p.locator('.info-tabs button',{hasText:'Tee maps'}).tap(); await p.locator('.info-holes button',{hasText:/^16$/}).tap(); await p.waitForTimeout(800); await p.screenshot({path:'i2.png'})
 await p.locator('.info-tabs button',{hasText:'3D greens'}).tap(); await p.waitForTimeout(800); await p.screenshot({path:'i3.png'})
 await p.locator('.info-tabs button',{hasText:'2028'}).tap(); await p.locator('.info-holes button',{hasText:/^8$/}).tap(); await p.waitForTimeout(1200); await p.screenshot({path:'i4.png'})
 console.log('ok errors',errs.length, errs[0]||'')}finally{await browser.close();await server.close()}
