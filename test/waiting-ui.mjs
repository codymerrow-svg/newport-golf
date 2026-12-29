// Rounds finished with no signal wait on the phone and post once, plus the birdie/eagle/ace moments and the skill-point line. Nothing reaches the real database.
import {chromium} from 'playwright-core'; import {preview} from 'vite'; import {buildSync} from 'esbuild'; import {createRequire} from 'node:module'; import fs from 'fs'; import assert from 'node:assert/strict'
globalThis.localStorage={getItem:()=>null,setItem(){},removeItem(){}}
buildSync({stdin:{contents:'export * from "./src/engine/engine"; export * from "./src/game"',resolveDir:process.cwd(),loader:'ts'},bundle:true,format:'cjs',platform:'node',outfile:'/tmp/eng-wait.cjs',logLevel:'error'})
const E=createRequire(import.meta.url)('/tmp/eng-wait.cjs'); E.initEngine(JSON.parse(fs.readFileSync('public/course.json')))
const U='http://127.0.0.1:4391/',K='newport-resume-round-v1',Q='newport-lb-pending-v1',s=await preview({preview:{host:'127.0.0.1',port:4391,strictPort:true}}),b=await chromium.launch({channel:'chrome'})
for(const [W,H] of [[390,844],[320,568]]){
 const c=await b.newContext({viewport:{width:W,height:H},hasTouch:true,isMobile:true}),p=await c.newPage(); p.setDefaultTimeout(9000); const errs=[]; p.on('pageerror',e=>errs.push(e.message))
 let mode='up'; const posts=[],have=new Set()
 await p.route('**/*',r=>{const u=r.request().url(); if(u.startsWith(U))return r.continue(); if(mode==='off'||!u.includes('firestore'))return r.abort()
  if(u.endsWith(':commit')){const w=JSON.parse(r.request().postData()).writes[0].update,n=w.name.split('/documents/')[1]; if(n.startsWith('boards/r18')){if(mode==='no'){posts.push('refused');return r.fulfill({status:403,json:{}})} if(have.has(n))return r.fulfill({status:409,json:{}}); have.add(n); posts.push(w.fields.name.stringValue)} return r.fulfill({json:{}})} return r.fulfill({json:[]})})
 const shot=n=>p.screenshot({path:`test/shot-wait-${W}-${n}.png`}),pend=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)||'[]'),Q)
 const fits=async q=>{const r=await p.locator(q).evaluate(e=>{const b=e.getBoundingClientRect();return [b.left,b.right,innerWidth,[...e.querySelectorAll('*')].some(x=>x.scrollWidth>x.clientWidth+1&&x.clientWidth>0&&getComputedStyle(x).display!=='inline')]}); assert(r[0]>=0&&r[1]<=r[2]&&!r[3],`${q} fits at ${W}: ${r}`)}
 await p.goto(U); await p.evaluate(()=>{localStorage.setItem('newport-heritage-auto','off');localStorage.setItem('newport-save',JSON.stringify({schema:1,savedAt:'',profiles:{},rounds:[],prefs:{name:'Sam'}}))}); await p.reload()
 await p.locator('.home-btn',{hasText:'Quick round'}).tap(); await p.locator('.home-btn',{hasText:'18 holes'}).tap(); await p.locator('.setup .primary').tap(); await p.locator('.hit').waitFor(); await p.locator('.hit').tap(); await p.waitForFunction(k=>{const x=JSON.parse(localStorage.getItem(k)||'null');return x&&!x.shot&&x.ball.strokes>=1},K)
 const base=await p.evaluate(k=>localStorage.getItem(k),K)
 const near=async(h,str,id)=>{const x=JSON.parse(base),g=E.holeCtx(h-1,x.tee,x.pin); if(id)x.id=id; x.holes=E.dayGeos().map((q,i)=>i<h-1?{score:q.hole.par,putts:2,fir:null,gir:null,playedOrder:i+1}:{score:null,putts:null,fir:null,gir:null}); x.holeIdx=h-1; x.ball={...x.ball,pos:[g.cup[0]+.1,g.cup[1]-.5],lie:'green',strokes:str,putts:0,holed:false,log:[],trails:[]}; x.setup={...x.setup,...E.autoSetup(g,x.ball,E.DEFAULT_CLUBS,x.cond.wind,'Pro')}; x.gimme=true
  await p.goto(U+'manifest.webmanifest'); await p.evaluate(([k,x])=>localStorage.setItem(k,JSON.stringify(x)),[K,x]); await p.goto(U); await p.locator('.home-btn',{hasText:'Resume round'}).tap(); await p.locator('.hit').waitFor(); await p.waitForTimeout(700)}
 // moments: hole 10 is a par 5, hole 4 a par 3, hole 2 a par 3 in the par check below
 const par=n=>E.dayGeos()[n-1].hole.par
 for(const [n,h,want] of [['par',2,''],['birdie',2,''],['eagle',10,'Eagle!'],['ace',4,'Hole in one!']]){ await near(h,n==='ace'?0:par(h)-1-(n==='birdie'?1:n==='eagle'?2:0)); await p.locator('.hit').tap()
  if(want){const q=p.locator('.show'); await q.waitFor(); assert((await q.getAttribute('aria-label')).includes(want)); assert.equal(await p.locator('.cheer').count(),0); await p.waitForTimeout(n==='ace'?4300:1500); assert.equal(await q.count(),1,n+' still playing'); const r=await q.locator('canvas').evaluate(e=>{const b=e.getBoundingClientRect();return [b.left,b.top,b.width-innerWidth,b.height-innerHeight]}); assert.deepEqual(r,[0,0,0,0],n+' fills the screen'); await shot(n)
   if(n==='ace'){await q.tap(); await p.waitForTimeout(120); assert.equal(await q.count(),0,'a tap closes it')} else await q.waitFor({state:'detached',timeout:3500})
   await p.emulateMedia({reducedMotion:'reduce'}); await near(h,n==='ace'?0:par(h)-3); await p.locator('.hit').tap(); await p.locator('.cheer').waitFor(); assert((await p.locator('.cheer').textContent()).includes(want)); assert.equal(await q.count(),0); await p.waitForTimeout(300); await fits('.cheer'); await p.locator('.cheer').tap(); await p.emulateMedia({reducedMotion:null})}
  else{for(let i=0;i<14;i++){await p.waitForTimeout(120); assert.equal(await p.locator('.cheer,.show').count(),0,n+' shows nothing'); if(i===8)await shot(n)}} }
 // no signal at the end of a round
 const left=posts.length; await near(18,3); mode='off'; await p.locator('.hit').tap(); await p.locator('.waiting').waitFor(); assert.equal((await pend()).length,1); await p.locator('.waiting').scrollIntoViewIfNeeded(); await fits('.waiting'); await shot('waiting')
 await p.locator('.waiting button').tap(); await p.waitForTimeout(400); assert.equal((await pend()).length,1,'still waiting without a signal'); assert.equal(await p.getByText(/^On the /).count(),0,'never claims it posted')
 // closed and opened again under another name: the round keeps the name it was played with
 await p.goto(U+'manifest.webmanifest'); await p.evaluate(()=>{const x=JSON.parse(localStorage.getItem('newport-save'));x.prefs.name='Dad';localStorage.setItem('newport-save',JSON.stringify(x))}); await p.goto(U); await p.locator('.home-btn',{hasText:'Leaderboard'}).tap(); await p.locator('.waiting').waitFor(); await fits('.waiting'); await shot('board')
 mode='up'; await p.evaluate(()=>window.dispatchEvent(new Event('online'))); await p.locator('.waiting').waitFor({state:'detached'}); assert.deepEqual(posts.slice(left),['Sam']); assert.equal((await pend()).length,0)
 await p.reload(); await p.waitForTimeout(700); await p.evaluate(()=>window.dispatchEvent(new Event('online'))); await p.waitForTimeout(400); assert.equal(posts.length,left+1,'posts once')
 // back on while the scorecard is open
 await near(18,3,'wait-two-'+W); mode='off'; await p.locator('.hit').tap(); await p.locator('.waiting').waitFor(); mode='up'; await p.evaluate(()=>window.dispatchEvent(new Event('online'))); await p.getByText(/^On the /).waitFor(); assert.equal(posts.length,left+2)
 // a board that keeps saying no: stop asking, say so
 await near(18,3,'wait-three-'+W); mode='no'; await p.locator('.hit').tap(); await p.locator('.waiting').waitFor(); for(let i=0;i<8;i++){await p.evaluate(()=>window.dispatchEvent(new Event('online')));await p.waitForTimeout(130)} await p.getByText(/turned this round down/).waitFor(); const no=posts.length; await p.evaluate(()=>window.dispatchEvent(new Event('online'))); await p.waitForTimeout(300); assert.equal(posts.length,no,'stops asking'); assert.equal(await p.getByText(/^On the /).count(),0)
 assert.deepEqual(errs,[]); console.log('ok',W); await c.close()}
await b.close(); process.exit(0)
