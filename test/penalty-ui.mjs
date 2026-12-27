// A penalty flashes on screen with the strokes added and the shot you're on. It never blocks the next tap.
import {chromium} from 'playwright-core'
import {preview} from 'vite'
import assert from 'node:assert/strict'
const U='http://127.0.0.1:4391/',K='newport-resume-round-v1',server=await preview({preview:{host:'127.0.0.1',port:4391,strictPort:true,open:false}}),browser=await chromium.launch({channel:'chrome'})
try{for(const [w,h] of [[320,568],[393,852]]){
 const c=await browser.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true,deviceScaleFactor:2,reducedMotion:'reduce'}),p=await c.newPage(),errors=[];p.setDefaultTimeout(12000);p.on('pageerror',e=>errors.push(String(e)));await p.route('**/*',r=>r.request().url().startsWith(U)?r.continue():r.abort())
 await p.goto(U);await p.locator('.home-btn',{hasText:'Quick round'}).tap();await p.locator('.home-btn',{hasText:'18 holes'}).tap();await p.locator('.setup .primary').tap();await p.locator('.hit').tap();await p.waitForFunction(k=>{const x=JSON.parse(localStorage.getItem(k)||'null');return x&&!x.shot&&x.ball.strokes>=1},K)
 const base=await p.evaluate(k=>localStorage.getItem(k),K)
 for(const [note,why] of [['Splash! In the water. 1-stroke penalty, drop taken.','In the water'],['Out of bounds. Stroke and distance: replay from the same spot.','Out of bounds']]){
  await p.goto(U+'manifest.webmanifest');await p.evaluate(([k,b,note])=>{const x=JSON.parse(b),o=x.ball.pos,e=[o[0],o[1]-60],f=note[0]==='O'?o:[o[0],o[1]-40];x.shot={s:x.setup,r:{from:o,land:e,end:e,final:f,lie:'rough',penalty:1,holed:false,note,carry:60,total:60,putt:false,apex:15,path:null,bulge:0}};localStorage.setItem(k,JSON.stringify(x))},[K,base,note])
  const was=JSON.parse(base).ball.strokes;await p.goto(U);await p.locator('.home-btn',{hasText:'Resume round'}).tap();const f=p.locator('.foul');await f.waitFor();assert.deepEqual((await f.innerText()).split('\n').filter(Boolean),[why,'PENALTY','+1 stroke',`You're now hitting shot ${was+3}`])
  await p.screenshot({path:`/tmp/foul-${w}-${why[0]}.png`});assert.equal((await p.evaluate(k=>JSON.parse(localStorage.getItem(k)).ball.strokes,K)),was+2)
  const box=await f.boundingBox();for(const q of ['.hit','.top-stack']){const b=await p.locator(q).first().boundingBox();assert.ok(b.y>=box.y+box.height||b.y+b.height<=box.y,`${w}: flash covers ${q}`)}
  assert.ok(await f.evaluate(e=>e.scrollWidth<=innerWidth&&getComputedStyle(e).pointerEvents==='none'));await f.waitFor({state:'detached',timeout:4000})}
 assert.deepEqual(errors,[]);await c.close();console.log('ok',w)}
 console.log('penalty-ui ok')}finally{await browser.close();await new Promise(r=>server.httpServer.close(r))}
