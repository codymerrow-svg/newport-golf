// Skins, Nassau, Stableford, shot reasons, announcer, caddie notes and worst holes on phone screens.
import {chromium} from 'playwright-core'
import {preview} from 'vite'
import assert from 'node:assert/strict'
const U='http://127.0.0.1:4373/',K='newport-resume-round-v1',par=[5,4,4,3,4,4,3,4,4,5,3,4,4,4,4,3,4,5]
const server=await preview({preview:{host:'127.0.0.1',port:4373,strictPort:true,open:false}}),browser=await chromium.launch({channel:'chrome'})
try{for(const [w,h] of [[320,568],[393,797]]){
 const c=await browser.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true,reducedMotion:'reduce'}),p=await c.newPage(),errors=[],posts=[];p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(String(e)));p.on('dialog',d=>d.accept())
 await p.route('**/*',r=>{const u=r.request().url();if(u.startsWith(U))return r.continue();if(u.endsWith(':commit')){posts.push(...JSON.parse(r.request().postData()).writes.map(x=>x.update.name.split('/documents/')[1]));return r.fulfill({json:{}})}return r.abort()})
 const tap=async t=>{await p.locator('.home-btn',{hasText:t}).first().tap();await p.waitForTimeout(150)},shot=n=>p.screenshot({path:`/tmp/games-${n}-${w}.png`})
 const fits=async where=>{const o=await p.evaluate(()=>{const e=document.querySelector('.sheet')||document.querySelector('.home');return{x:e?e.scrollWidth-e.clientWidth:0,t:(document.querySelector('#root').innerText.match(/.{0,30}\b(NaN|undefined|null)\b.{0,20}/)||[''])[0]}});assert(o.x<=1,where+' sideways '+o.x);assert.equal(o.t,'',where)}
 const clear=async where=>{const bad=await p.evaluate(()=>{const v=[...document.querySelectorAll('.side button,.dock button,.pacebar,.hud,.chip,.meter')].map(e=>[e.className||e.innerText,e,e.getBoundingClientRect()]).filter(x=>x[2].width),b=[];for(let i=0;i<v.length;i++)for(let j=i+1;j<v.length;j++){const a=v[i][2],c=v[j][2];if(v[i][1].contains(v[j][1])||v[j][1].contains(v[i][1]))continue;if(Math.min(a.right,c.right)-Math.max(a.left,c.left)>3&&Math.min(a.bottom,c.bottom)-Math.max(a.top,c.top)>3)b.push(v[i][0]+' / '+v[j][0])}return b});if(bad.length)await shot('bad');assert.deepEqual(bad,[],where)}
 await p.goto(U);await tap('Quick round');await tap('Front 9');await p.locator('#setup-name').fill('Tester');await p.locator('.setup .primary').tap();await p.waitForTimeout(300)
 assert.match(await p.locator('.chip').innerText(),/Hole 1, par 5/);await shot('tee');await clear('tee')
 let why=0,call=0;const heard=[];for(let i=0;i<5;i++){await p.locator('.hit').tap();await p.locator('.chip',{hasText:/carry|putt/}).waitFor();if(await p.locator('.chip em').count())why++;if(await p.locator('.chip q').count()){call++;heard.push(await p.locator('.chip q').innerText())}await clear('shot '+i);if(i<3)await shot('shot'+i);await p.waitForTimeout(300);if(!await p.locator('.hit').isEnabled())break}
 assert(call>=2,'announcer speaks');console.log(heard.join(' / '));assert(await p.evaluate(()=>performance.getEntriesByType('resource').some(x=>/booth-/.test(x.name))),'booth loads');assert(why>=1,'reason shown')
 for(const [m,o,re] of [['Skins','9 holes',/Skins ·.*You 0/],['Stableford','9 holes',/Stableford ·.*18 to beat/],['Nassau','Ty Woodward',/Front even · Total even/]]){
  await p.locator('.side [aria-label=Menu]').tap();await p.locator('.sheet button',{hasText:'Main menu'}).tap();await tap('Bonus');await tap('Compete');await fits('compete');if(m==='Skins')await shot('compete');await tap(m);await fits(m);await shot(m+'-menu');await tap(o);await p.waitForTimeout(400)
  assert.match(await p.locator('.hud .arc-goal').innerText(),re);await clear(m);await shot(m+'-play')
  await p.locator('.hit').tap();await p.waitForTimeout(1800)
  const n=m==='Nassau'?18:9;await p.evaluate(([K,par,n])=>{const c=JSON.parse(localStorage.getItem(K));c.holes=c.holes.map((h,i)=>i===n-1?{score:null,putts:null,fir:null,gir:null}:{score:par[i]-(i%3?0:1),putts:2,fir:null,gir:true,playedOrder:i+1});c.holeIdx=n-1;c.pin=0;delete c.shot;c.ball={...c.ball,strokes:3,lie:'fairway'};localStorage.setItem(K,JSON.stringify(c))},[K,par,n])
  await p.reload();await tap('Resume round');await p.waitForTimeout(400);await clear(m+' late');await shot(m+'-late')
  for(let i=0;i<16&&!await p.locator('.next-btn').count();i++){await p.locator('.hit').tap().catch(()=>{});await p.waitForTimeout(2900)}
  await p.locator('.versus').waitFor();await fits(m+' summary');await shot(m+'-end');const t=await p.locator('.versus').innerText();assert.match(t,m==='Skins'?/You won|Tied for most|you had/:m==='Nassau'?/You (won|lost)|Tied/:/\d+ points/);console.log(w,m,t.split('\n').slice(0,3).join(' | '));if(m!=='Nassau')assert.equal(await p.locator('.game-table tbody tr').count(),9)
  await p.locator('.next-btn').tap();await fits(m+' awards');await p.locator('.again-btn').tap();await p.waitForTimeout(400);assert.match(await p.locator('.hud .arc-goal').innerText(),re,'play again keeps the game')
 }
 await p.locator('.side [aria-label=Caddie]').tap();await p.locator('.sheet .primary').waitFor();await p.locator('.habits summary').tap();await fits('caddie');assert.equal(await p.locator('.habits li').count(),4);await shot('caddie');await p.locator('.sheet-close').tap()
 await p.evaluate(()=>{const b={'Tap:driver':[],'Tap:irons':[],'Tap:woods':[],'Tap:wedges':[]};for(const k in b)for(let i=0;i<20;i++)b[k].push({s:.05+(i%3)*.004,l:-.05});localStorage.setItem('newport-misses-v1',JSON.stringify(b))});await p.reload();await tap('Quick round');await tap('Front 9');await p.waitForTimeout(300);await p.locator('.side [aria-label=Caddie]').tap();await p.locator('.habit-say').waitFor();assert.match(await p.locator('.habit-say').innerText(),/aims \d+ yd left/);await p.locator('.habits summary').tap();await shot('caddie-learned');await p.locator('.sheet .primary').tap()
 await p.locator('.side [aria-label=Menu]').tap();await p.locator('.sheet label',{hasText:'Commentary'}).tap();await p.locator('.sheet button',{hasText:'Main menu'}).tap();await tap('Local Legend');const s=p.locator('.sec',{hasText:'Your worst holes'});await s.scrollIntoViewIfNeeded();assert.equal(await s.locator('.hole-heat button').count(),18);await fits('career');await shot('worst')
 await s.locator('.hole-heat button').nth(8).tap();await p.locator('.sheet',{hasText:/Hole 9/i}).waitFor();assert.equal(await p.evaluate(()=>localStorage.getItem('newport-announcer')),'off')
 assert.deepEqual(errors,[]);await c.close()}
 console.log('games-ui ok')
}finally{await browser.close();await server.close()}
