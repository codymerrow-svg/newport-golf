// Airplane mode: pick, download, lose all signal (the server is switched off), and open and play from the phone alone. Then a new version comes out.
import fs from 'node:fs'
import {chromium} from 'playwright-core';import {preview} from 'vite';import assert from 'node:assert/strict';import {readFileSync,writeFileSync} from 'node:fs'
const U='http://127.0.0.1:4391/',up=()=>preview({preview:{host:'127.0.0.1',port:4391,strictPort:true,open:false}}),errs=[]
let s=await up();const b=await chromium.launch({channel:'chrome',args:['--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1']}),LIST='dist/offline.json',keep=readFileSync(LIST,'utf8')
const c=await b.newContext({viewport:{width:440,height:956},hasTouch:true,isMobile:true,deviceScaleFactor:1,reducedMotion:'reduce'});
const p=await c.newPage();/* the test browser's own offline switch skips the service worker, so the page is told instead */await p.addInitScript(()=>{let v=false;try{v=sessionStorage.off==='1'}catch{}Object.defineProperty(navigator,'onLine',{get:()=>!v})});p.setDefaultTimeout(20000);p.on('pageerror',e=>errs.push(String(e)))
const shot=(n)=>p.screenshot({path:`/tmp/off-${n}.png`}),down=async()=>{s.httpServer.closeAllConnections?.();await s.close();await p.evaluate(()=>{sessionStorage.off='1'})},back=async()=>{s=await up();await p.evaluate(()=>{sessionStorage.off=''})}
const top=()=>p.locator('.off-top b'),kept=()=>p.evaluate(async()=>(await (await caches.open('newport-offline-v1')).keys()).map(k=>k.url)),row=n=>p.locator('.off-row',{hasText:n}).first()
const page=async()=>{await p.locator('.home').waitFor();await p.locator('.home-btn',{hasText:'Options'}).tap();await p.locator('.sec',{hasText:'Airplane mode'}).locator('button').tap();await p.locator('.offline').waitFor()}
const fits=async n=>{const o=await p.evaluate(()=>[...document.querySelectorAll('.offline, .offline *')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.right>innerWidth+1||e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).overflow!=='visible'&&e.clientWidth)}).map(e=>e.className+e.textContent.slice(0,30)));assert.deepEqual(o,[],n)}
const away=async n=>{await p.locator('.home-btn',{hasText:'Quick'}).first().tap();await p.locator('.home-btn',{hasText:'Play Away'}).first().tap();await p.locator('.home-btn',{hasText:n}).first().tap()}
try{
 await p.goto(U);await p.evaluate(async()=>{await navigator.serviceWorker.register('sw.js');await navigator.serviceWorker.ready});await p.reload();assert(await p.evaluate(()=>!!navigator.serviceWorker.controller))
 // nothing is kept until it's asked for
 assert.deepEqual(await kept(),[]);await page();await p.locator('.off-top.none').waitFor();for(const [w,h] of [[320,568],[844,390],[440,956]]){await p.setViewportSize({width:w,height:h});await fits(w+'');await shot('pick'+w)}
 await row('Claremont').or(row('Windsor')).first().waitFor();const names=await p.locator('.off-row b').allInnerTexts();assert.equal(names.length,1+4+(fs.readFileSync('src/away.ts','utf8').match(/^  \{ id: "[^\n]*place: "/gm)||[]).length)
 // the major brings its own course, locked on
 await row('Rosinwood Invitational').tap();assert.equal(await p.locator('.off-row:disabled').count(),1);
 const pick=names[6];await row(pick).tap();const label=await p.locator('.next-btn').innerText();assert.match(label,/^Download \d+(\.\d)? MB$/)
 // a download that stops halfway says so and never claims to be ready
 let cut=true;await c.route(u=>/\/away\/rosinwood\.json/.test(String(u)),r=>cut?r.abort():r.continue());await p.locator('.next-btn').tap();await p.locator('.next-bar [role=alert]').waitFor();assert.equal(await top().innerText(),'Not ready yet');cut=false;await c.unrouteAll() /* while anything is routed, the test browser skips the service worker */
 await p.locator('.next-btn').tap();await p.locator('.off-top.ready').waitFor();await shot('ready');assert.equal(await p.locator('.next-btn').innerText(),'Ready to fly');const k1=await kept();assert(k1.includes(U)&&k1.some(x=>/rosinwood\.json/.test(x))&&!k1.some(x=>/\/music\//.test(x)))
 // no signal at all: opens from cold
 await down();await p.goto('about:blank');await p.goto(U);await p.locator('.home-off',{hasText:'No signal'}).waitFor();await p.waitForTimeout(500);await shot('home');for(const [w,h] of [[320,568],[440,956]]){await p.setViewportSize({width:w,height:h});await shot('home'+w)}
 await page();await p.locator('.off-top.ready').waitFor();assert.equal(await p.locator('.next-btn').innerText(),'Needs signal to change');await shot('page-offline')
 // the saved course opens, another says why not
 await p.goto('about:blank');await p.goto(U+'?x=1#y');await p.locator('.home').waitFor();await away(pick);await p.locator('.sheet .routing, .sheet .away header').first().waitFor();await shot('course')
 await p.goto('about:blank');await p.goto(U);await away(names[20]);await p.locator('.sheet',{hasText:"isn't on this phone"}).waitFor();await shot('notsaved')
 // Newport starts and a shot can be hit
 await p.goto('about:blank');await p.goto(U);await p.locator('.home-btn',{hasText:'Quick'}).first().tap();await p.locator('.home-btn',{hasText:'18 holes'}).first().tap();await p.waitForTimeout(1500);await shot('newport')
 // back in signal, with a new version: says to update, or brings itself up to date
 const n=JSON.parse(keep);writeFileSync(LIST,JSON.stringify({...n,build:'assets/index-new.js'}));await back();await p.goto('about:blank');await p.goto(U);await page();await p.locator('.off-top.old').waitFor();await shot('old');await p.locator('.next-btn',{hasText:'Update'}).tap();await p.locator('.off-top.ready').waitFor()
 writeFileSync(LIST,keep);await p.goto('about:blank');await p.goto(U);await p.waitForFunction(x=>JSON.parse(localStorage.getItem('newport-offline')).build===x,n.build,{timeout:40000})
 // dropping a course deletes it, removing clears the lot
 await page();await p.locator('.off-top.ready').waitFor();await row(pick).tap();await p.locator('.next-btn',{hasText:'Save changes'}).tap();await p.locator('.off-top.ready').waitFor();await p.locator('.next-btn:text-is("Ready to fly")').waitFor();assert((await kept()).length<k1.length)
 p.once('dialog',d=>d.accept());await p.locator('.off-clear').tap();await p.locator('.off-top.none').waitFor();assert.deepEqual(await kept(),[])
 // everything
 await p.locator('.off-head button').tap();const t=Date.now();await p.locator('.next-btn').tap();await p.locator('.off-bar').waitFor();await shot('busy');await p.locator('.off-top.ready').waitFor({timeout:90000});await shot('all');console.log('all',(await kept()).length,Date.now()-t,'ms')
 await down();await p.goto('about:blank');await p.goto(U);await p.locator('.home-btn',{hasText:/Road to/}).first().or(p.locator('.home-btn',{hasText:'Quick'}).first()).first().waitFor()
 const lost=[];p.on('requestfailed',r=>{if(r.url().startsWith(U)&&!/offline\.json/.test(r.url()))lost.push(r.url())});await p.waitForTimeout(800);assert.deepEqual(lost,[]);assert.deepEqual(errs,[]);console.log('offline ok')
}finally{writeFileSync(LIST,keep);await b.close();await s.close().catch(()=>{})}
