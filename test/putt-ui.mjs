// Putting on screen: every putt goes straight up, a touch aims where the finger is on the turned map, and a made putt rolls into the cup without a jump.
import fs from 'node:fs'
import {chromium} from 'playwright-core'
import {preview} from 'vite'
import assert from 'node:assert/strict'
import {build} from 'esbuild'
await build({entryPoints:['src/engine/engine.ts'],bundle:true,platform:'node',format:'esm',outfile:'/tmp/eng-putt-ui.mjs',logLevel:'error'})
const E=await import('/tmp/eng-putt-ui.mjs')
{ E.initEngine(JSON.parse(fs.readFileSync('public/course.json','utf8'))); const src=fs.readFileSync('src/roll.ts','utf8').replace('./engine/engine"','../src/engine/engine.ts"'); fs.writeFileSync('test/_roll.ts',src); const R=await import('./_roll.ts'); fs.unlinkSync('test/_roll.ts')
  let made=0,worst=0; for(const g of E.getGeos())for(const pin of g.hole.pins.slice(0,2))for(let a=0;a<6.28;a+=1.6)for(const d of [1.2,4,11]){const cup=[pin[1],pin[2]],b=[cup[0]+d*Math.cos(a),cup[1]+d*Math.sin(a)];if(!E.inPoly(b,g.green))continue
    for(const cap of [E.PUTT_CAP.Beginner,E.PUTT_CAP.Amateur,E.PUTT_CAP.Tour]){const aim=E.readPutt(g,b,cup,cap);for(const e of [0,.03,-.05]){const r=E.rollPutt(g,b,aim,cup,1.02,e,cap),L=R.rollLine(r.path,r.holed),z=L[L.length-1];if(!r.holed){assert.equal(L,r.path);continue}made++;assert(Math.hypot(z[0]-cup[0],z[1]-cup[1])<1e-6,'ends in the cup');assert(Math.hypot(L[0][0]-b[0],L[0][1]-b[1])<.02,'starts at the ball')
      let top=0;for(let i=1;i<L.length;i++){const s=Math.hypot(L[i][0]-L[i-1][0],L[i][1]-L[i-1][1]);if(i>2&&i>L.length*.4)worst=Math.max(worst,s-top);top=Math.max(top,s)}}}}
  assert(made>150,'made '+made);assert(worst<.13,`biggest jump ${worst.toFixed(3)} yd in one step`);console.log(`${made} made putts roll into the cup; biggest late step ${(worst*36).toFixed(1)} in`)}
const U='http://127.0.0.1:4391/',s=await preview({preview:{host:'127.0.0.1',port:4391,strictPort:true,open:false}}),b=await chromium.launch({channel:'chrome'});let putts=0
for(const [w,h] of [[320,568],[393,797],[667,375]]){const c=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true,reducedMotion:'reduce'}),p=await c.newPage();p.setDefaultTimeout(9000);const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.route('**/*',r=>r.request().url().startsWith(U)?r.continue():r.abort());const tap=async t=>{await p.locator('.home-btn',{hasText:t}).first().tap();await p.waitForTimeout(150)}
 const at=()=>p.evaluate(()=>{const v=document.querySelector('canvas').dataset,o={};for(const k of ['flagX','flagY','ballX','ballY','aimX','aimY'])o[k]=+v[k];return o})
 await p.goto(U);await tap('Quick round');await tap('Front 9');await p.locator('#setup-name').fill('T');await p.locator('.setup .primary').tap();await p.waitForTimeout(400)
 for(let k=0,seen=0;k<45&&seen<7;k++){await p.waitForFunction(()=>!document.querySelector('.hit')?.disabled,null,{timeout:12000}).catch(()=>{});await p.waitForTimeout(150)
  if(await p.locator('.pacebar').count()){const v=await at();if(await p.evaluate(()=>document.querySelector('canvas').dataset.mode)==='green'){seen++;putts++;assert(Math.abs(v.flagX-v.ballX)<=1,`${w}: putt is not straight up ${JSON.stringify(v)}`);assert(v.ballY>v.flagY+8,`${w}: ball above the cup ${JSON.stringify(v)}`)
    const x=v.flagX-34,y=Math.round((v.flagY+v.ballY)/2);await p.touchscreen.tap(x,y);await p.waitForTimeout(200);const n=await at(),a=Math.atan2(n.aimX-n.ballX,n.ballY-n.aimY),t=Math.atan2(x-v.ballX,v.ballY-y);assert(Math.abs(a-t)<.06,`${w}: aim went to ${a.toFixed(2)}, finger at ${t.toFixed(2)}`)}}
  await p.locator('.hit').tap().catch(()=>{});await p.waitForTimeout(700)}
 assert.deepEqual(errs,[]);await c.close()}
assert(putts>8,'saw '+putts);console.log(`putting view ok: ${putts} putts straight up, aim follows the finger`);await b.close();await new Promise(r=>s.httpServer.close(r));process.exit(0)
