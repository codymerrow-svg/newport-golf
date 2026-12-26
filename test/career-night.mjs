import {chromium} from 'playwright-core'
import {preview} from 'vite'
import assert from 'node:assert/strict'
const server=await preview({preview:{host:'127.0.0.1',port:4193,strictPort:true,open:false}})
const browser=await chromium.launch({channel:'chrome'})
try{
 const page=await browser.newPage({viewport:{width:375,height:667},hasTouch:true,isMobile:true,deviceScaleFactor:2})
 const errors=[]; page.on('pageerror',e=>errors.push(String(e))); page.on('dialog',d=>d.dismiss())
 await page.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1:4193/')?r.continue():r.abort())
 await page.addInitScript(()=>{ if(localStorage.getItem('seeded'))return; localStorage.setItem('seeded','1')
  const holes=Array.from({length:18},()=>({score:5,putts:2,fir:true,gir:false}))
  localStorage.setItem('newport-save',JSON.stringify({schema:1,savedAt:'',prefs:{name:'Test'},rounds:[{id:'r1',date:'2026-12-18',player:'Player 1',tee:1,holes}],
   profiles:{p1:{id:'p1',name:'Player 1',bag:[{id:'D',carry:230,lr:0,sb:0,sp:1}],golfer:{xp:0,pts:0,a:{pow:70,acc:70,sg:70,putt:70},done:[]}}}})) })
 await page.goto('http://127.0.0.1:4193/')
 await page.locator('.home-btn',{hasText:'Bonus'}).tap({timeout:9000}); await page.locator('.home-btn',{hasText:'Glow Golf'}).tap({timeout:9000}); await page.locator('.home-btn',{hasText:'Tee off'}).tap(); await page.waitForTimeout(500)
 await page.getByRole('button',{name:'Menu'}).tap(); await page.waitForTimeout(300)
 await page.getByRole('button',{name:/Main menu/}).tap(); await page.locator('.home-btn',{hasText:'Local Legend'}).tap(); await page.waitForTimeout(500)
 await page.screenshot({path:'career-night.png'})
 assert(await page.getByText('Round history').count()>0)
 assert.deepEqual(errors,[]); console.log('night->career ok, no page errors')
} finally { await browser.close(); server.httpServer.close() }
