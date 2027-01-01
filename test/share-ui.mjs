// Share button: phone share sheet, cancel, copy fallback, in Options and after a round; nothing cut off or overlapping on the main menu. On the very shortest screens the home button steps aside for the menu and sharing lives in Options.
import {chromium} from 'playwright-core'
import {preview} from 'vite'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const U='http://127.0.0.1:4371/',K='newport-resume-round-v1',LIVE='https://codymerrow-svg.github.io/newport-golf/'
const server=await preview({preview:{host:'127.0.0.1',port:4371,strictPort:true,open:false}}), browser=await chromium.launch({channel:'chrome'})
try{
 const html=fs.readFileSync('dist/index.html','utf8');assert(html.includes(`og:image" content="${LIVE}share-card.jpg"`));assert(fs.existsSync('dist/share-card.jpg'))
 for(const [w,h] of [[320,640],[375,667],[393,797]]){
 const c=await browser.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true,reducedMotion:'reduce'})
 await c.addInitScript(()=>{window.sent=[];window.mode='ok';navigator.share=async d=>{if(window.mode==='cancel')throw new DOMException('x','AbortError');if(window.mode==='fail')throw new Error('no');window.sent.push(d)};Object.defineProperty(navigator,'clipboard',{value:{writeText:async t=>{if(window.noclip)throw Error();window.clip=t}}})})
 const p=await c.newPage(),errors=[];p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(String(e)));p.on('dialog',d=>d.accept())
 await p.route('**/*',r=>r.request().url().startsWith(U)?r.continue():r.abort())
 const tap=async t=>{await p.locator('.home-btn',{hasText:t}).first().tap();await p.waitForTimeout(200)}, home=async where=>{const o=await p.evaluate(()=>{const H=document.querySelector('.home'),k=[...H.querySelectorAll('.home-brand,.home-flag,.home-btn,.home-share .share-btn,.home-recap,.home-card')].map(e=>[e.className,e.getBoundingClientRect()]).filter(x=>x[1].width),bad=[];for(let i=0;i<k.length;i++)for(let j=i+1;j<k.length;j++){const a=k[i][1],b=k[j][1];if(/brand/.test(k[i][0])&&/flag/.test(k[j][0])||/flag/.test(k[i][0])&&/brand/.test(k[j][0]))continue;if(a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1)bad.push([k[i][0],k[j][0]])}return{bad,over:H.scrollHeight-H.clientHeight,btn:document.querySelector('.share-btn:not(.friends-btn)').getBoundingClientRect().height||(innerHeight<=620?44:0)}});await p.screenshot({path:`/tmp/share-${where}-${w}.png`});assert.deepEqual(o.bad,[],where);assert(o.btn>=42);assert(o.over<=0||where!=='home',where+' cut off');console.log(w,where,'scrolls by',o.over);return o}
 await p.goto(U);await p.locator('.home').waitFor();assert((await home('home')).over<=0)
 const btn=p.locator('.share-btn:not(.friends-btn)');await btn.tap();let s=await p.evaluate(()=>window.sent);assert.equal(s.length,1);assert.equal(s[0].url,LIVE);assert.match(s[0].text,/Come play Newport/)
 await p.evaluate(()=>{window.mode='cancel'});await btn.tap();await p.waitForTimeout(100);assert.equal(await btn.innerText(),'Share game');assert.equal(await p.evaluate(()=>window.clip),undefined)
 await p.evaluate(()=>{window.mode='fail'});await btn.tap();await p.locator('.share-btn:not(.friends-btn)',{hasText:'Copied'}).waitFor();assert((await p.evaluate(()=>window.clip)).endsWith(LIVE))
 await p.evaluate(()=>{window.noclip=true});await btn.tap();await p.locator('.share-box input').waitFor();assert.equal(await p.locator('.share-box input').inputValue(),LIVE)
 await tap('Options');await p.evaluate(()=>{window.mode='ok'});await p.locator('.sheet .share-btn').tap();assert.equal(await p.evaluate(()=>window.sent.length),2);await p.locator('.sheet .share-btn').scrollIntoViewIfNeeded();await p.screenshot({path:`/tmp/share-options-${w}.png`})
 await p.reload();await tap('Quick round');await tap('Front 9');await p.locator('.setup .primary').tap();await p.waitForTimeout(400);await p.locator('.hit').tap();await p.waitForTimeout(6000)
 await p.evaluate(K=>{const c=JSON.parse(localStorage.getItem(K)),g=[5,4,4,3,4,4,3,4,4];c.holes=c.holes.map((h,i)=>i===8?{score:null,putts:null,fir:null,gir:null}:{score:g[i]-1,putts:1,fir:null,gir:true,playedOrder:i,sg:{ott:0,app:0,arg:0,putt:0,total:0}});c.holeIdx=8;c.pin=99;delete c.shot;c.ball={...c.ball,strokes:3};localStorage.setItem(K,JSON.stringify(c))},K);await p.reload();await p.locator('.home').waitFor();await home('resume');await tap('Resume round');await p.waitForTimeout(500)
 for(let i=0;i<14&&!await p.locator('.next-btn').count();i++){await p.locator('.hit').tap().catch(()=>{});await p.waitForTimeout(3200)}
 await p.locator('.next-btn').tap();await p.locator('.awards .share-btn').tap();s=await p.evaluate(()=>window.sent.at(-1));assert.match(s.text,/^I shot \d+ \((E|[+-]\d+)\) at Newport Golf Club, .+\. Think you can beat it\?$/);console.log(s.text);await p.screenshot({path:`/tmp/share-awards-${w}.png`})
 await p.locator('.next-btn').tap();await p.locator('.home-recap').waitFor();await home('recap');
 for(const [vw,vh] of [[w,0],[440,956],[440,780],[320,568]]){if(vh)await p.setViewportSize({width:vw,height:vh});await p.evaluate(()=>{document.querySelector('.home-recap em').textContent='Road to the Tour · National Championship'});await p.waitForTimeout(250);assert.deepEqual(await p.evaluate(()=>[...document.querySelectorAll('.home > *')].filter(e=>e.clientHeight&&e.scrollHeight>e.clientHeight+3).map(e=>e.className)),[],'squeezed at '+vw);console.log(vw,vh,await p.evaluate(()=>{const h=document.querySelector('.home');return h.scrollHeight-h.clientHeight}));await home('recap '+vw+'x'+vh);await p.screenshot({path:`/tmp/recap-${vw}-${vh}.png`})}
assert.deepEqual(errors,[]);await c.close()}
 console.log('share ok')
}finally{await browser.close();await server.close()}
