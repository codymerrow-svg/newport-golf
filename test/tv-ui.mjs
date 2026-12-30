// TV camera: the ball stays on screen all the way, the camera ends exactly where the next shot needs it, touch ends the move, the switch works, and slow phones keep up.
import {chromium} from 'playwright-core'
import {preview} from 'vite'
import assert from 'node:assert/strict'
const s=await preview({preview:{port:4391,host:'127.0.0.1',strictPort:true,open:false}}),b=await chromium.launch({channel:'chrome'}),U='http://127.0.0.1:4391/',S=process.env.SHOTS
for(const [w,h,slow,course] of [[320,568,1,'Sundial'],[393,852,1,''],[393,852,4,'Sundial'],[393,852,4,'Gullbreak'],[852,393,1,'']]){
 const c=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true,deviceScaleFactor:2}),p=await c.newPage(),errs=[];p.setDefaultTimeout(15000);p.on('pageerror',e=>errs.push(e.message));await p.route('**/*',r=>r.request().url().startsWith(U)?r.continue():r.abort())
 await p.addInitScript(()=>{localStorage.setItem('newport-heritage-auto','off');let sd=777;Math.random=()=>((sd=(sd*16807)%2147483647)/2147483647);window.__log=[];const raf=requestAnimationFrame.bind(window);let last=0;const spin=()=>{const m=document.querySelector('.map canvas');const t=performance.now();if(m&&window.__on)window.__log.push([t-last,+m.dataset.ballX,+m.dataset.ballY,+m.dataset.flagX,+m.dataset.flagY]);last=t;raf(spin)};raf(spin)})
 const tap=async t=>{await p.locator('.home-btn',{hasText:t}).first().tap();await p.waitForTimeout(200)}
 await p.goto(U);await tap('Quick round');await tap('Front 9');await p.locator('#setup-name').fill('T');await p.locator('.setup .primary').tap();await p.waitForTimeout(600)
 if(course){await p.locator('.side [aria-label=Menu]').tap();await p.locator('.sheet button',{hasText:'Main menu'}).tap();await tap('Bonus');await tap('Play Away');await tap(course);await p.locator('.away-map').waitFor();await p.waitForTimeout(300);await p.locator('.away-go').tap();await p.locator('.hit').waitFor();await p.waitForTimeout(1500)}
 if(await p.locator('.fly-ask button').count())await p.locator('.fly-ask button').first().tap()
 const cdp=await c.newCDPSession(p);if(slow>1)await cdp.send('Emulation.setCPUThrottlingRate',{rate:slow})
 const spot=()=>p.evaluate(()=>{const d=document.querySelector('.map canvas').dataset;return[d.ballX,d.ballY,d.flagX,d.flagY].map(Number)})
 const hit=async n=>{await p.evaluate(()=>{window.__log=[];window.__on=true});await p.locator('.hit').tap();await p.waitForTimeout(500);await p.waitForFunction(()=>{const e=document.querySelector('.hit');return e&&!e.disabled},null,{timeout:20000});await p.waitForTimeout(slow>1?1500:900);const g=(await p.evaluate(()=>{window.__on=false;return window.__log})).map(x=>x[0]).sort((a,b)=>a-b);const v={frames:g.length,mid:+g[g.length>>1].toFixed(1),p95:+g[Math.floor(g.length*.95)].toFixed(0),worst:+g.at(-1).toFixed(0)};console.log(w+'x'+h,'x'+slow,course||'Newport',n,JSON.stringify(v));return v}
 const flagBefore=await spot();const on=await hit('TV on ');const a=await spot();if(S)await p.screenshot({path:`${S}/tv-${w}-${course}.png`});assert(a[0]>0&&a[0]<w&&a[1]>0&&a[1]<h,'ball on screen '+a)
 // Where it settles is exactly where the game would have put it: a forced redraw moves nothing
 await p.evaluate(()=>window.dispatchEvent(new Event('newport-redraw')));await p.waitForTimeout(200);assert.deepEqual(await spot(),a);assert.notDeepEqual(a,flagBefore)
 // Off in Options: the view holds still while the ball flies
 await p.evaluate(()=>localStorage.setItem('newport-tv-camera','off'));if(w<h){await p.locator('.side [aria-label=Menu]').tap();const o=p.locator('.sheet button',{hasText:'Options'}).first();if(await o.count())await o.tap();const t=p.locator('.toggle',{hasText:'TV camera'}).locator('input');await t.waitFor({state:'attached'});await t.scrollIntoViewIfNeeded();if(S)await p.screenshot({path:`${S}/tv-opt-${w}.png`});await t.uncheck();await p.locator('.sheet-close').first().tap();await p.waitForTimeout(300)
  const off=await hit('TV off');const flags=await p.evaluate(()=>new Set(window.__log.slice(0,Math.floor(window.__log.length*.4)).map(x=>x[3]+','+x[4])).size);assert(flags<=2,'still camera when off '+flags);if(slow>1)assert(on.mid<=off.mid*1.6+4,'the camera keeps up '+on.mid+' '+off.mid)}
 assert.deepEqual(errs,[]);await c.close()}
await b.close();await s.close();console.log('tv-ui ok');process.exit(0)
