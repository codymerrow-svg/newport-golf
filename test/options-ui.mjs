// Options with pictures, the needle color, leaving the game mid-swing, waking the sound on an iPhone, and naming who an invite is for.
import assert from 'node:assert/strict';import {chromium} from 'playwright-core';import {preview} from 'vite'
const U='http://127.0.0.1:4391/',s=await preview({preview:{host:'127.0.0.1',port:4391,strictPort:true,open:false}}),b=await chromium.launch({channel:'chrome'})
const open=async(w,h,init,arg)=>{const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:2,hasTouch:true,isMobile:true,serviceWorkers:'block'});await c.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());if(init)await c.addInitScript(init,arg);const p=await c.newPage();p.setDefaultTimeout(9000);p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));await p.goto(U);await p.locator('.home').waitFor();return p}
const item=(p,t)=>p.locator('.home-btn',{hasText:t}).first()
try{
 for(const [w,h] of [[440,956],[320,568]]){
  const p=await open(w,h);await item(p,'Options').tap();await p.locator('.sheet').waitFor();await p.waitForTimeout(400)
  const cut=await p.evaluate(()=>{const S=document.querySelector('.sheet'),k=[...S.querySelectorAll('.opt-tile span,.opt-tile b,.opt-tile small,.opt-cards button,.opt-cards b,.opt-cards small,.levels span,.needle-grid button,.navy-gold button')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.right>innerWidth-8||e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).display!=='inline')}).map(e=>e.textContent.slice(0,30));return{k,sw:S.scrollWidth-S.clientWidth}});assert.deepEqual(cut,{k:[],sw:0},w+'')
  assert.equal(await p.locator('.levels [role=row]').count(),7);assert.equal(await p.locator('.levels .sel').first().innerText(),'15% less')
  await p.locator('.opt-cards button',{hasText:'TV'}).last().tap();assert.equal(await p.evaluate(()=>document.documentElement.classList.contains('classic')),false);await p.locator('.opt-cards button',{hasText:'Auto'}).tap();assert(await p.evaluate(()=>document.documentElement.classList.contains('classic')))
  const tv=p.locator('.opt-tile',{hasText:'TV camera'});assert(await tv.locator('input').isChecked());await tv.tap();assert(!await tv.locator('input').isChecked());await tv.tap()
  await p.locator('.sky button',{hasText:'Calm'}).tap();assert.match(await p.locator('.sky .on').innerText(),/Calm/);await p.locator('.sky button',{hasText:'Simulated'}).tap()
  const order=await p.locator('.sheet .sec > h3').allInnerTexts(),at=t=>order.findIndex(x=>new RegExp(t,'i').test(x));assert(at('hole maps')>at('sound'),order.join());assert.match(await p.locator('.navy-gold').innerText(),/Newport Golf Club only/)
  await p.locator('.swing-pick button',{hasText:'Swing meter'}).tap();await p.locator('.needle-grid [aria-label="Hot pink"]').tap();assert.equal(await p.locator('.needles > small').innerText(),'Hot pink')
  for(const [n,sel] of [['levels','.levels'],['looks','.opt-cards'],['needle','.needles'],['sound','.sound-test'],['maps','.navy-gold'],['sky','.sky']]){await p.locator(sel).first().evaluate(e=>e.scrollIntoView({block:'center'}));await p.waitForTimeout(150);await p.screenshot({path:`/tmp/opt-${w}-${n}.png`})}
  await p.locator('.sheet-close').tap();await p.waitForTimeout(300)
  // on the tee: a swipe up from HIT is not a swing
  await item(p,'Quick round').tap();await item(p,'18 holes').tap();await p.locator('.setup-cta').first().tap();await p.locator('.hit:not([disabled])').waitFor();await p.waitForTimeout(1200)
  const cdp=await p.context().newCDPSession(p),q=await p.locator('.hit').boundingBox(),x=q.x+q.width/2,y=q.y+q.height/2,touch=(type,yy)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'||type==='touchCancel'?[]:[{x,y:yy}]})
  const swinging=()=>p.locator('.dock.swinging').count(),strokes=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('newport-resume')||localStorage.getItem('newport-round')||'{}')?.ball?.strokes??0)
  await touch('touchStart',y);await p.waitForTimeout(30);for(const d of [8,18,34,80]){await touch('touchMove',y-d);await p.waitForTimeout(16)}await touch('touchEnd');await p.waitForTimeout(150);assert.equal(await swinging(),0,'swipe up');await p.waitForTimeout(3200);assert.equal(await p.locator('.hit:not([disabled])').count(),1);assert.equal(await strokes(),0)
  await touch('touchStart',y);await p.waitForTimeout(40);await touch('touchCancel');await p.waitForTimeout(150);assert.equal(await swinging(),0,'the phone took the touch')
  // leaving mid-swing calls it off
  await p.locator('.hit').tap();await p.waitForTimeout(120);assert.equal(await swinging(),1,'a tap still swings');assert.equal(await p.locator('.meter .mk.pos').evaluate(e=>getComputedStyle(e).backgroundColor),'rgb(255, 79, 176)')
  await p.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'));Object.defineProperty(document,'hidden',{configurable:true,get:()=>false});document.dispatchEvent(new Event('visibilitychange'))});await p.waitForTimeout(150);assert.equal(await swinging(),0,'left mid-swing');await p.waitForTimeout(3000);assert.equal(await strokes(),0)
  // and a normal swing still counts
  await p.locator('.hit').tap();await p.waitForFunction(()=>!document.querySelector('.dock.swinging'),null,{timeout:9000});await p.locator('.hit[disabled]').waitFor({timeout:4000});assert.deepEqual(p.errs,[])
  await p.context().close()
 }
 // an iPhone: sound may only wake as the finger lifts, and an early request hangs forever
 {const p=await open(390,844,()=>{const R=AudioContext.prototype.resume;let ok=false,st=Object.getOwnPropertyDescriptor(BaseAudioContext.prototype,'state').get;window.addEventListener('touchend',()=>{ok=true;setTimeout(()=>ok=false,0)},true);AudioContext.prototype.resume=function(){if(!ok)return new Promise(()=>{});this.__ok=true;const r=R.call(this);r.then(()=>this.dispatchEvent(new Event('statechange')));return r};Object.defineProperty(AudioContext.prototype,'state',{get(){return this.__ok?st.call(this):'suspended'}});window.__p=0;const B=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){if(this.buffer?.duration>.01&&this.context.state==='running')window.__p++;return B.apply(this,a)}})
  await item(p,'Quick round').tap();await p.waitForFunction(()=>window.__p>0,null,{timeout:9000});assert.deepEqual(p.errs,[])
  await p.goto(U);await item(p,'Options').tap();await p.locator('.sound-test').tap();await p.locator('.sec [role=status]',{hasText:'Playing now'}).waitFor();await p.context().close()}
 console.log('PASS options');await b.close();process.exit(0)
}catch(e){console.error(e);process.exit(1)}
