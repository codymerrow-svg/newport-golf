// The shot message must never sit on the flag or the aim point. Plays two shots on long and short holes at phone sizes.
import {chromium} from 'playwright-core'
import {preview} from 'vite'
import assert from 'node:assert/strict'
const s=await preview({preview:{port:4391,host:'127.0.0.1',open:false}}),b=await chromium.launch({channel:'chrome'}),U='http://127.0.0.1:4391/'
const SHOTS=process.env.SHOTS
for(const [w,hh,safe] of [[320,568,0],[375,667,0],[393,852,59],[430,932,59]]){
 const c=await b.newContext({viewport:{width:w,height:hh},hasTouch:true,isMobile:true,deviceScaleFactor:SHOTS?2:1}),p=await c.newPage();p.setDefaultTimeout(8000);const errs=[];p.on('pageerror',e=>errs.push(e.message))
 await p.route('**/*',r=>r.request().url().startsWith(U)?r.continue():r.abort());await p.addInitScript(()=>localStorage.setItem('newport-heritage-auto','off'))
 await p.goto(U);if(safe)await p.addStyleTag({content:`:root{--safe-t:${safe}px!important;--safe-b:34px!important}`});for(const t of ['Quick round','18 holes']){await p.locator('.home-btn',{hasText:t}).first().tap();await p.waitForTimeout(200)}
 await p.locator('.setup .primary').tap();await p.waitForTimeout(500);let seen=0
 const look=async what=>{const r=await p.evaluate(()=>{const c=document.querySelector('.chip'),v=document.querySelector('canvas');if(!c)return null;const a=c.getBoundingClientRect(),h=document.querySelector('.hud').getBoundingClientRect(),m=(document.querySelector('.meter')||document.querySelector('.dock')).getBoundingClientRect(),k=v.getBoundingClientRect(),d=v.dataset;return {top:a.top,bot:a.bottom,hud:h.bottom,low:m.top,flag:k.top+ +d.flagY,ball:k.top+ +d.ballY,aim:k.top+ +d.aimY,mode:d.mode,text:c.innerText}});if(!r)return;if(await p.locator('.chip.told').count()){const f=await p.evaluate(()=>{const e=document.querySelector('.hud-say'),h=document.querySelector('.hud').getBoundingClientRect(),v=document.querySelector('canvas'),d=v.dataset;if(!e)return true;const g=document.createRange();g.selectNodeContents(e);const a=g.getBoundingClientRect();return a.right<=h.right-6&&a.bottom<=h.bottom&&(d.mode!=='hole'||v.getBoundingClientRect().top+ +d.flagY>=h.bottom)});assert(f,`${w} ${what}: line spills or the card covers the flag`);seen++;return}
  seen++;assert(r.top>=r.hud-1,`${w} ${what}: message on the top card ${JSON.stringify(r)}`);if(r.mode==='hole'){assert(r.flag>=r.bot+20,`${w} ${what}: message on the flag ${JSON.stringify(r)}`);assert(r.ball<=r.low-2,`${w} ${what}: ball under the meter ${JSON.stringify(r)}`)}}
 await look('first tee')
 for(let k=0;k<4;k++){await p.waitForFunction(()=>{const h=document.querySelector('.hit');return h&&!h.disabled&&/HIT/.test(h.innerText)},null,{timeout:20000}).catch(()=>{});if(!await p.locator('.hit').count())break
  await p.evaluate(async()=>{const h=document.querySelector('.hit'),go=()=>{h.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));h.click()},w=m=>new Promise(r=>setTimeout(r,m));go();await w(900);go();await w(300);go()})
  await p.locator('.chip em, .chip q').first().waitFor({timeout:15000}).catch(()=>{});await p.waitForFunction(()=>{const h=document.querySelector('.hit');return !h||!h.disabled||document.querySelector('.sheet-close, .over, .next-btn')},null,{timeout:15000}).catch(()=>{});await p.waitForTimeout(900);await look('shot '+(k+1));if(SHOTS)await p.screenshot({path:`${SHOTS}/chip-${w}-${k}.png`})
  if(await p.locator('.sheet-close, .over').count())break}
 assert(seen>=2,`${w}: saw ${seen} messages`);assert.deepEqual(errs,[]);console.log('ok',w,seen);await c.close()}
await b.close();await s.close();console.log('chip-ui ok');process.exit(0)
