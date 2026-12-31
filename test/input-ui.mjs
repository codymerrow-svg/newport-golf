// Input timing on the HIT button: one touch is one tap, whatever the finger, the phone or the keyboard does. Real touches, through the browser's own touch pipeline.
import {chromium} from 'playwright-core';import {preview} from 'vite';import assert from 'node:assert/strict'
const U='http://127.0.0.1:4391/',s=await preview({preview:{host:'127.0.0.1',port:4391,strictPort:true,open:false}}),b=await chromium.launch({channel:'chrome'}),fails=[]
const say=(n,ok,x='')=>{console.log(ok?'ok  ':'FAIL',n,x);if(!ok)fails.push(n)}
const game=async(meter,touch=true)=>{const c=await b.newContext({viewport:{width:393,height:797},hasTouch:touch,isMobile:touch}),p=await c.newPage();p.setDefaultTimeout(15000);p.on('pageerror',e=>{throw e});await p.route('**/*',q=>q.request().url().startsWith(U)?q.continue():q.abort())
 await p.goto(U);await p.locator('.home').waitFor();await p.evaluate(()=>{localStorage.setItem('newport-heritage-auto','off');localStorage.setItem('newport-meter-holes','27')});await p.reload();const go=l=>touch?l.tap():l.click()
 await go(p.locator('.home-btn',{hasText:'Quick round'}).first());await p.waitForTimeout(250);await go(p.locator('.home-btn',{hasText:'Front 9'}).first());await p.locator('#setup-name').fill('T');await go(p.locator('.setup .swing-pick button',{hasText:meter?'Swing meter':'One tap'}));await go(p.locator('.setup .primary'));await p.locator('.hit').waitFor();await p.waitForTimeout(900);await p.locator('.fly-ask button').first().click({timeout:900}).catch(()=>{});await p.waitForTimeout(400)
 const cdp=await c.newCDPSession(p),r=await p.locator('.hit').boundingBox(),x=r.x+r.width/2,y=r.y+r.height/2;const T=(type,pts)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:pts})
 const down=(id=0,dx=0,dy=0)=>T('touchStart',[{x:x+dx,y:y+dy,id}]),up=()=>T('touchEnd',[]),tap=async()=>{await down();await up()}
 const st=()=>p.evaluate(()=>({swing:!!document.querySelector('.dock.swinging'),fly:!!document.querySelector('.hit')?.disabled,done:!!document.querySelector('.meter-result'),n:JSON.parse(localStorage.getItem('newport-active-round')||localStorage.getItem('newport-round')||'{}')?.ball?.strokes}))
 const ready=()=>p.waitForFunction(()=>{const h=document.querySelector('.hit');return h&&!h.disabled&&!document.querySelector('.dock.swinging')},null,{timeout:30000,polling:16})
 return{c,p,T,down,up,tap,st,ready,x,y,cdp}}
const fire=(g,at)=>g.p.evaluate(async at=>{const h=document.querySelector('.hit'),t=performance.now(),r=h.getBoundingClientRect();for(const [i,a] of at.entries()){while(performance.now()-t<a)await new Promise(q=>setTimeout(q,1));h.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerId:i+1,button:0,clientX:r.left+30,clientY:r.top+20}))}},at)
const nap=ms=>new Promise(r=>setTimeout(r,ms)),out=g=>g.p.evaluate(()=>document.querySelector('.meter-result')?.innerText.replace(/\s+/g,' ')??'')
try{
 { const g=await game(true)
  // resting a finger on HIT: touch down starts it, lifting long after must not count as another tap
  await g.p.evaluate(()=>{window.ev=[];for(const t of ['pointerdown','click'])document.querySelector('.hit').addEventListener(t,e=>ev.push(t))})
  await g.down();await nap(60);await g.up();await nap(400);say('a swing starts on touch',(await g.st()).swing);await nap(2500);await g.ready()
  // a bounced finger: two touches 80 ms apart start one swing
  await nap(500);await fire(g,[0,70]);await nap(250);say('a bounce does not stop the backswing',(await g.st()).swing&&!(await g.st()).fly);await g.ready();await nap(500)
  // two thumbs at once
  await fire(g,[0,15]);await nap(250);say('two thumbs together are one tap',(await g.st()).swing&&!(await g.st()).fly);await g.ready();await nap(500)
  // a finger already on the map (holding the phone) must not block HIT or move the aim
  const aim=()=>g.p.evaluate(()=>document.querySelector('.hud-dist')?.innerText);const a0=await aim();await g.tap();await nap(200);await g.T('touchStart',[{x:200,y:300,id:3}]);for(let i=1;i<8;i++)await g.T('touchMove',[{x:200+i*14,y:300+i*9,id:3}]);await g.up();await nap(100);const a1=await aim();say('touching the map mid-swing leaves the aim alone',a0===a1,a0+' | '+a1);await g.ready();await g.c.close() }
 { const g=await game(true) // the phone freezes for 400 ms just as the last tap lands: judged by when the finger came down
  const r=await g.p.evaluate(async()=>{const hit=document.querySelector('.hit'),f=()=>new Promise(requestAnimationFrame),x=()=>parseFloat(document.querySelector('.meter .mk.pos')?.style.left),tg=()=>parseFloat(document.querySelector('.meter .mk.tgt').style.left);const fire=(ts)=>{const e=new PointerEvent('pointerdown',{bubbles:true,pointerId:1,button:0});Object.defineProperty(e,'timeStamp',{value:ts});hit.dispatchEvent(e)}
   fire(performance.now());await f();await f();while(!(x()>=tg()))await f();const t1=performance.now();fire(t1);await f();const z=document.querySelector('.meter .mz.acc').getBoundingClientRect(),cx=()=>{const q=document.querySelector('.meter .mk.pos').getBoundingClientRect();return q.left+q.width/2};while(cx()>z.right-1)await f();const t=performance.now();while(performance.now()-t<400);fire(t);await new Promise(r=>setTimeout(r,150));return document.querySelector('.meter-result')?.innerText??''})
  say('a frozen phone does not turn a good tap into a late one',/strike/.test(r),r.replace(/\s+/g,' '));await g.c.close() }
 { const g=await game(true,false) // mouse: press, hold two seconds, let go
  await g.p.mouse.move(g.x,g.y);await g.p.mouse.down();await nap(400);await g.p.mouse.down({button:'right'}).catch(()=>{});await g.p.mouse.up({button:'right'});await g.ready().catch(()=>{});await nap(300);await g.p.mouse.up();await nap(200);const q=await g.st();say('letting go of a long press is not another tap',!q.swing,JSON.stringify(q));await g.ready();await nap(300)
  // keyboard: holding a key repeats it, and Space should count when it goes down
  await g.p.locator('.hit').focus();await g.p.keyboard.down('Enter');for(let i=0;i<14;i++){await nap(33);await g.p.keyboard.down('Enter')}const k=await g.st();await g.p.keyboard.up('Enter');say('holding Enter is one tap',k.swing&&!k.fly,JSON.stringify(k));await g.ready();await nap(300)
  say('the keyboard keeps its place after a shot',await g.p.evaluate(()=>document.activeElement?.className==='hit'));await g.p.keyboard.down(' ');await nap(80);say('Space counts as it goes down',(await g.st()).swing);await g.p.keyboard.up(' ');await nap(250);const e=await g.st();say('and its release is not a second tap',e.swing&&!e.fly);await g.c.close() }
 for(const meter of [false,true]){ const g=await game(meter),m=meter?'meter: ':'one tap: '
  // hammering HIT all through the flight must not play the next shot by itself
  const strokes=()=>g.p.evaluate(()=>{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i),v=localStorage.getItem(k);if(v?.includes('"ball"')&&v.includes('"setup"')){const j=JSON.parse(v);return j.holeIdx+'/'+j.ball.strokes}}return ''})
  if(meter){await g.tap();await nap(900);await g.tap();await nap(330);await g.tap()}else await g.tap();await nap(120);const one=await strokes();let same=true;const t0=Date.now();let landed=0;while(Date.now()-t0<25000){await g.tap();await nap(90);const q=await g.st();if(!q.fly&&!landed)landed=Date.now();if(q.swing||landed&&q.fly){same=false;break}if(landed&&Date.now()-landed>1500)break}
  say(m+'hammering through the flight does not start the next shot',same,one+' '+await strokes())
  await nap(700);const w=await g.st();if(!w.fly&&!w.swing){await g.tap();await nap(80);const z=await g.st();say(m+'the next real tap works at once',meter?z.swing:z.fly)}
  // pressed while the ball flew, lifted after it stopped
  if(meter){await g.ready();await g.c.close();continue}
  await g.p.waitForFunction(()=>document.querySelector('.hit')?.disabled,null,{timeout:4000}).catch(()=>{});await g.p.waitForTimeout(300);await g.down();await g.p.waitForFunction(()=>!document.querySelector('.hit')?.disabled,null,{timeout:30000,polling:16}).catch(()=>{});await nap(60);await g.up();await nap(120);say(m+'a finger resting on HIT when the ball stops plays nothing',!(await g.st()).fly);await g.c.close() }
 if(fails.length)throw new Error(fails.length+' failed');console.log('input ok')
}finally{await b.close();await new Promise(r=>s.httpServer.close(r))}process.exit(0)
