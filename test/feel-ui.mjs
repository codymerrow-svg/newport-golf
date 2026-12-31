// How the menus feel: every button answers a tap, pages slide away, music plays in the menus only, and every surface has a landing sound.
import assert from 'node:assert/strict';import {chromium} from 'playwright-core';import {preview} from 'vite'
const U='http://127.0.0.1:4391/',s=await preview({preview:{host:'127.0.0.1',port:4391,strictPort:true,open:false}}),b=await chromium.launch({channel:'chrome'})
const open=async(o={})=>{const c=await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,serviceWorkers:'block',...o});await c.route(u=>u.hostname!=='127.0.0.1',r=>r.abort())
 await c.addInitScript(()=>{window.__on=0;window.__all=0;const st=AudioBufferSourceNode.prototype.start,sp=AudioBufferSourceNode.prototype.stop;AudioBufferSourceNode.prototype.start=function(...a){if(this.buffer?.duration>20){window.__on++;window.__all++;this.__m=1}return st.apply(this,a)};AudioBufferSourceNode.prototype.stop=function(...a){if(this.__m){this.__m=0;window.__on--}return sp.apply(this,a)}})
 const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));await p.goto(U);await p.locator('.home').waitFor();return p}
const on=(p,n)=>p.waitForFunction(n=>window.__on===n,n,{timeout:9000}),item=(p,t)=>p.locator('.home-btn',{hasText:t}).first()
try{
 const p=await open()
 await p.waitForTimeout(500);assert.equal(await p.evaluate(()=>window.__all),0,'nothing plays before a tap')
 await item(p,'Quick round').tap();await on(p,1)
 // a held button shrinks, and lets go again
 const held=async sel=>{const l=p.locator(sel).first();await l.scrollIntoViewIfNeeded();const q=await l.boundingBox();await p.mouse.move(q.x+q.width/2,q.y+q.height/2);await p.mouse.down();await p.waitForTimeout(220);const v=await l.evaluate(e=>getComputedStyle(e).scale);await p.mouse.move(2,2);await p.mouse.up();return v}
 assert.equal(await held('.home-btn'),'0.97')
 // a page slides away, cannot be touched while it does, and is gone soon after
 await p.goto(U);await p.locator('.home').waitFor();await item(p,'Options').tap();await p.locator('.sheet').waitFor();await p.waitForTimeout(350);await on(p,1)
 for(const x of ['.sheet .coin-row','.sheet .walk-btn','.sheet .ramp button','.sheet .sheet-close'])assert.equal(await held(x),'0.97',x)
 await p.evaluate(()=>{document.querySelector('.sheet').scrollTop=300});await p.waitForTimeout(60)
 const mid=await p.evaluate(async()=>{document.querySelector('.sheet-close').click();let out=null,moved=0;for(let i=0;i<40;i++){await new Promise(requestAnimationFrame);const e=document.querySelector('.sheet.leaving');if(!e)break;moved=Math.max(moved,new DOMMatrix(getComputedStyle(e).transform).f);out={inert:e.inert,pe:getComputedStyle(e).pointerEvents,top:e.scrollTop,moved}}return out})
 assert(mid&&mid.inert&&mid.pe==='none'&&mid.moved>5&&mid.top>200,JSON.stringify(mid));await p.waitForTimeout(260);assert.equal(await p.locator('.sheet,.scrim').count(),0)
 // music has its own switch, and Sound turns it off too
 await item(p,'Options').tap();const box=p.locator('label.toggle',{hasText:'Menu music'}).locator('input'),snd=p.locator('label.toggle',{hasText:'Swings, landings and the cup'}).locator('input')
 await box.tap();await on(p,0);await box.tap();await on(p,1);await snd.tap();await on(p,0);assert(await box.isDisabled());await snd.tap();await on(p,1);await box.tap();await on(p,0)
 await p.reload();await p.locator('.home').waitFor();await item(p,'Options').tap();await p.waitForTimeout(900);assert.equal(await p.evaluate(()=>window.__on),0,'stays off');await box.tap();await on(p,1);await p.locator('.sheet-close').tap()
 // the side games are play, so they are quiet
 // on a hole it stops, and stays stopped with a page open
 await item(p,'Quick round').tap();await item(p,'18 holes').tap();await p.locator('.setup-cta').first().waitFor();assert.equal(await p.evaluate(()=>window.__on),1,'bag setup is a menu')
 await p.locator('.setup-cta').first().tap();await on(p,0);const n=await p.evaluate(()=>window.__all);await p.waitForTimeout(2500)
 const skip=p.locator('.walk header button');if(await skip.count())await skip.tap();for(const q of [[60,400],[300,420]]){await p.touchscreen.tap(...q);await p.waitForTimeout(400)}
 assert.equal(await p.evaluate(()=>window.__on),0);assert.equal(await p.evaluate(()=>window.__all),n,'no music on a hole')
 assert.equal(await p.locator('.hit').first().evaluate(e=>getComputedStyle(e).scale),'none');assert.deepEqual(p.errs,[])
 const q=await open({reducedMotion:'reduce'});await item(q,'Options').tap();await q.locator('.sheet').waitFor();await q.locator('.sheet-close').tap();await q.waitForTimeout(30);assert.equal(await q.locator('.sheet').count(),0,'less motion: gone at once');assert.deepEqual(q.errs,[])
 console.log('PASS feel');await b.close();process.exit(0)
}catch(e){console.error(e);process.exit(1)}
