import {chromium} from 'playwright-core'
import {preview} from 'vite'
const server=await preview({preview:{host:'127.0.0.1',port:4204,strictPort:true,open:false}})
const browser=await chromium.launch({channel:'chrome'})
try{const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:1,reducedMotion:'reduce'})
 const errs=[];p.on('pageerror',e=>errs.push(String(e)))
 await p.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1:4204/')?r.continue():r.abort())
 await p.goto('http://127.0.0.1:4204/'); await p.screenshot({path:'h1.png'}); await p.locator('.home-btn',{hasText:'Add to Home Screen'}).tap({timeout:9000}); await p.waitForTimeout(500); await p.screenshot({path:'h2.png'})
 const m=await (await p.request.get('http://127.0.0.1:4204/manifest.webmanifest')).json(); console.log('manifest',m.short_name,m.icons.length,'errors',errs.length)}finally{await browser.close();await server.close()}
