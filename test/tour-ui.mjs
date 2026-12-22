import {chromium} from 'playwright-core'
import {preview} from 'vite'
import assert from 'node:assert/strict'
const server=await preview({preview:{host:'127.0.0.1',port:4247,strictPort:true,open:false}})
const browser=await chromium.launch({channel:'chrome'})
try {
 const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'})
 const errors=[]
 p.setDefaultTimeout(20000)
 p.on('pageerror',e=>errors.push(String(e)))
 p.on('dialog',d=>d.dismiss())
 await p.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1:4247/')?r.continue():r.abort())
 await p.goto('http://127.0.0.1:4247/')
 const tap=text=>p.locator('.home-btn',{hasText:text}).first().tap()
 await tap('Bonus'); await tap('Horizon Golf 2028'); await p.waitForTimeout(400); await p.screenshot({path:'test/shot-horizon.png'})
 await tap('‹ Back'); await p.waitForTimeout(300); await p.screenshot({path:'test/shot-bonus.png'}); await tap('PGA Tour'); await p.waitForTimeout(500); await p.screenshot({path:'test/shot-tour-menu.png'})
 await tap('Ty Woodward'); await p.locator('.setup .primary').tap(); await p.waitForTimeout(1500); await p.screenshot({path:'test/shot-tour-tee.png'})
 const txt=await p.locator('body').innerText(); assert(/Dr|Driver/.test(txt))
 console.log('tour ok errors', errors.length, errors.slice(0,2))
} finally { await browser.close(); await server.close() }
