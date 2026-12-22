import {chromium} from 'playwright-core'
import {preview} from 'vite'
const server=await preview({preview:{host:'127.0.0.1',port:4204,strictPort:true,open:false}})
const browser=await chromium.launch({channel:'chrome'})
try{const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:1,reducedMotion:'reduce'})
 const errs=[];p.on('pageerror',e=>errs.push(String(e)))
 await p.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1:4204/')?r.continue():r.abort())
 for(const [w,h] of [[320,568],[375,667],[390,664],[430,932],[844,390]]){await p.setViewportSize({width:w,height:h});await p.goto('http://127.0.0.1:4204/');await p.waitForTimeout(200);await p.screenshot({path:`/tmp/flag-${w}.png`});const o=await p.evaluate(()=>{const f=document.querySelector('.home-flag').getBoundingClientRect(),r=document.createRange();r.selectNodeContents(document.querySelector('.home-brand'));return [...[...document.querySelectorAll('.home-brand small,.home-brand h1')].flatMap(e=>{r.selectNodeContents(e);return [...r.getClientRects()]}),...[...document.querySelectorAll('.home-btn')].map(b=>b.getBoundingClientRect())].some(b=>b.right>f.left+1&&b.left<f.right&&b.bottom>f.top&&b.top<f.bottom-1)});if(o)throw new Error('flag overlaps at '+w)}
 await p.setViewportSize({width:390,height:844}); await p.goto('http://127.0.0.1:4204/'); await p.screenshot({path:'h1.png'}); if(await p.locator('.home-btn',{hasText:'Home Screen'}).count())throw new Error('still a menu item'); await p.locator('.home-flag').tap({timeout:9000}); await p.locator('.install-steps').waitFor(); await p.waitForTimeout(500); await p.screenshot({path:'h2.png'})
 const m=await (await p.request.get('http://127.0.0.1:4204/manifest.webmanifest')).json(); console.log('manifest',m.short_name,m.icons.length,'errors',errs.length)}finally{await browser.close();await server.close()}
