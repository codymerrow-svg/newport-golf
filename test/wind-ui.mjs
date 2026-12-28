// The wind dial: on screen for every full shot, off on the green, clear of every button and panel, in both swing modes.
import {chromium} from 'playwright-core'
import {preview} from 'vite'
import assert from 'node:assert/strict'
const U='http://127.0.0.1:4391/',s=await preview({preview:{host:'127.0.0.1',port:4391,strictPort:true,open:false}}),b=await chromium.launch({channel:'chrome'}),SHOT=process.env.SHOT
let n=0,faded=0
for(const [w,h] of [[320,568],[375,667],[393,797],[430,932],[667,375],[844,390]]){const c=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true,deviceScaleFactor:2}),p=await c.newPage();p.setDefaultTimeout(9000);const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.route('**/*',r=>r.request().url().startsWith(U)?r.continue():r.abort())
 const tap=async t=>{await p.locator('.home-btn',{hasText:t}).first().tap();await p.waitForTimeout(200)}
 const look=async(what,want=true)=>{const r=await p.evaluate(()=>{const R=e=>e.getBoundingClientRect(),d=document.querySelector('.wind-dial:not(.green-dial)');if(!d)return null;const a=R(d),hit=[...document.querySelectorAll('.side .round,.dock button,.pacebar,.hud,.chip,.meter,.invite-strip,.hud-scorecard')].filter(e=>{const q=R(e);return q.width&&a.left<q.right&&q.left<a.right&&a.top<q.bottom&&q.top<a.bottom}).map(e=>e.className||e.innerText),t=[...d.querySelectorAll('b,small')].map(R);return{hit,in:a.left>=0&&a.bottom<=innerHeight&&a.top>=0,w:a.width,text:d.innerText.replace(/\n/g,' '),wide:(()=>{const g=document.createRange();g.selectNodeContents(d.querySelector('b'));return g.getBoundingClientRect().width<=a.width-26})(),label:d.getAttribute('aria-label'),under:d.hasAttribute('data-under'),touch:getComputedStyle(d).pointerEvents}})
  if(SHOT)await p.screenshot({path:`/tmp/wd-${w}-${what.replace(/\W+/g,'')}.png`})
  if(!want){assert.equal(r,null,`${w} ${what}: no dial expected`);return}
  assert(r,`${w} ${what}: dial missing`);assert.deepEqual(r.hit,[],`${w} ${what}: dial overlaps ${r.hit}`);assert(r.in&&r.wide&&r.w>=70,`${w} ${what}: ${JSON.stringify(r)}`);assert.match(r.label,what==='island'?/No wind|Wind \d+/:/No wind|Wind \d+.* from the (north|south|east|west)/);assert.equal(r.touch,'none');n++;faded+=r.under}
 const mode=async x=>{await p.locator('.side .round').first().tap();await p.locator('.sheet .swing-pick button',{hasText:x}).last().tap();await p.locator('.sheet-close').tap();await p.waitForTimeout(350)}
 const start=async()=>{await p.locator('#setup-name').fill('T');await p.locator('.setup .primary').tap();await p.waitForTimeout(700)}
 await p.goto(U);await tap('Quick round');await tap('Front 9');await start();await look('tee')
 {const f=async css=>{await p.addStyleTag({content:css});await p.locator('.nudge').last().tap();await p.waitForTimeout(350);return p.evaluate(()=>[document.querySelector('.wind-dial').hasAttribute('data-under'),+getComputedStyle(document.querySelector('.wind-dial')).opacity])}
  const y=await p.evaluate(()=>+document.querySelector('canvas').dataset.ballY);assert.deepEqual(await f(`.wind-dial{left:0!important;width:${w}px!important;height:90px!important;bottom:${h-y-45}px!important}`),[true,.3],`${w}: fades over the ball`);assert.deepEqual(await f('.wind-dial{width:90px!important;left:-400px!important}'),[false,1],`${w}: back when clear`);await p.evaluate(()=>document.querySelectorAll('style').forEach(e=>/wind-dial\{(left:0|width:90px)/.test(e.textContent)&&e.textContent.length<200&&e.remove()))}
 await p.locator('.hud').tap();await p.waitForTimeout(250);await look('top bar open');await p.locator('.hud').tap()
 await mode('Swing meter');await look('meter');await p.locator('.hud').tap();await p.waitForTimeout(250);await look('meter, top bar open');await p.locator('.hud').tap()
 await p.locator('.hit').tap();await p.waitForTimeout(350);await look('mid-swing');await p.waitForTimeout(5500);if(!await p.locator('.pacebar').count())await look('after the shot')
 await mode('One tap')
 for(let i=0;i<12;i++){if(await p.locator('.pacebar').count()){await look('putting',false);break}await look('shot '+i);await p.locator('.hit').tap().catch(()=>{});await p.waitForTimeout(500);await p.waitForFunction(()=>!document.querySelector('.hit')?.disabled,null,{timeout:12000}).catch(()=>{});await p.waitForTimeout(300)}
 await p.locator('.side [aria-label=Menu]').tap();await p.locator('.sheet button',{hasText:'Main menu'}).tap();assert(!await p.locator('.wind-dial').isVisible(),'dial on the main menu')
 await tap('Bonus');await tap('Play Away');await tap('Island Green');await p.locator('.island .hud').waitFor();await p.waitForTimeout(500);await look('island')
 assert.deepEqual(errs,[]);await c.close()}
console.log(`wind dial: ${n} looks clean, ${faded} faded over the ball, target or flag`);await b.close();await new Promise(r=>s.httpServer.close(r));process.exit(0)
