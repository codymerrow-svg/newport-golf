// The installed iPhone app: iOS reports the page 55 px shorter than the screen. Every control must stay above that line,
// the map must reach past it, and nothing may shift when iOS reports the full height again.
import {chromium} from 'playwright-core'
import {preview} from 'vite'
import assert from 'node:assert/strict'
const U='http://127.0.0.1:4327/'
const server=await preview({preview:{host:'127.0.0.1',port:4327,strictPort:true,open:false}})
const browser=await chromium.launch(process.env.CHROMIUM?{executablePath:process.env.CHROMIUM}:{channel:'chrome'})
try{
 for(const [H,full] of [[797,852],[852,852]]){
  const ctx=await browser.newContext({viewport:{width:393,height:H},screen:{width:393,height:full},hasTouch:true,isMobile:true,deviceScaleFactor:2,reducedMotion:'reduce'})
  await ctx.addInitScript(()=>Object.defineProperty(navigator,'standalone',{value:true}))
  const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));p.on('dialog',d=>d.accept());p.setDefaultTimeout(9000)
  await p.route('**/*',r=>r.request().url().startsWith(U)?r.continue():r.abort())
  await p.goto(U)
  const inside=async(where,sel)=>{for(const e of await p.locator(sel).all()){if(!await e.isVisible())continue;const b=await e.boundingBox();assert(b.y+b.height<=H,`${where}: ${sel} ends at ${b.y+b.height} of ${H}`)}}
  const tap=async t=>{await p.locator('.home-btn',{hasText:t}).first().tap();await p.waitForTimeout(250)}
  await inside('home','.home button'); await p.screenshot({path:`/tmp/ia-${H}-home.png`})
  await tap('Quick round');await inside('quick','.home button');await tap('18 holes')
  const s=p.locator('.setup .primary');await p.waitForTimeout(300)
  if(await s.count()){await p.locator('.setup').evaluate(e=>e.scrollTop=1e6);await inside('setup','.setup .primary');await s.tap();await p.waitForTimeout(500)}
  await p.locator('.dock').waitFor()
  await inside('play','.dock, .dock button, .side button')
  const app=await p.locator('.app').boundingBox();assert.equal(Math.round(app.y+app.height),full,'map reaches the real bottom')
  assert.equal(await p.locator('.map').evaluate(e=>getComputedStyle(e).scrollPaddingBottom),(full-H)+'px','map knows how far the controls moved up')
  const lab=await p.locator('.dock-side').last().evaluate(e=>{const b=e.querySelector('b');const r=document.createRange();r.selectNodeContents(b);return e.getBoundingClientRect().width-r.getBoundingClientRect().width})
  assert(lab>=8,'shot label has room, '+lab)
  await p.screenshot({path:`/tmp/ia-${H}-play.png`})
  await p.locator('.side .round').first().tap();await p.waitForTimeout(300)
  const sh=p.locator('.sheet');await sh.evaluate(e=>e.scrollTop=1e6);const last=sh.locator('button').last();const lb=await last.boundingBox();assert(lb.y+lb.height<=H,'menu sheet end '+(lb.y+lb.height))
  await p.screenshot({path:`/tmp/ia-${H}-menu.png`});await p.locator('.sheet-close').tap()
  if(H<full){await p.setViewportSize({width:393,height:full});await p.waitForTimeout(500);const a=await p.locator('.app').boundingBox();assert.equal(Math.round(a.y+a.height),full,'full height again')}
  assert.deepEqual(errors,[]);await ctx.close();console.log('ok',H,'of',full)
 }
 console.log('PASS installed iPhone app keeps every control on screen')
}finally{await browser.close();await server.close()}
