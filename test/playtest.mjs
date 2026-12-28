// Plays real rounds in the real app at phone sizes with a sped-up clock, and checks the screen and the score after every shot.
// node test/playtest.mjs <worker> <workers> <minutes> [only]   Always time limited. The live leaderboard is never reached.
import {chromium} from 'playwright-core'
import {preview} from 'vite'
import fs from 'node:fs'
const [W=0,N=1,MIN=20,ONLY='']=process.argv.slice(2), wk=+W, OUT=process.env.OUT||'/tmp/play'; fs.mkdirSync(OUT,{recursive:true})
const PORT=4600+wk, U=`http://127.0.0.1:${PORT}/`, K='newport-resume-round-v1', T0=Date.now(), END=T0+MIN*60e3
const server=await preview({preview:{host:'127.0.0.1',port:PORT,strictPort:true,open:false}}), browser=await chromium.launch({channel:'chrome'})
let sd=+(process.env.SEED||77)+wk*991; const R=()=>{sd=(sd*1664525+1013904223)>>>0;return sd/4294967296}, pick=a=>a[Math.floor(R()*a.length)]
const plan=[]
const add=(name,path,o={})=>plan.push({name,path,...o})
for(const [t,d,m] of [['White','Amateur','One tap'],['Blue','Tour','One tap'],['Gold','Beginner','Swing meter'],['Ladies','Pro','One tap'],['Blue','Pro','Swing meter'],['White','Tour','One tap'],['Gold','Pro','One tap'],['Ladies','Amateur','One tap']])
 for(const q of ['18 holes','Front 9','Back 9'])add(`${q} ${t} ${d} ${m}`,['Quick round',q],{t,d,m,n:q[0]==='1'?18:9,post:q[0]==='1'})
for(let i=0;i<15;i++)add('Career '+i,['Local Legend'],{ev:i})
for(const [k,j] of [[0,8],[0,9],[1,0],[1,1],[2,0],[2,1],[3,1],[4,0],[4,1]])add(`Tour event ${k}-${j}`,['Local Legend'],{tour:k,j})
add('Daily',['Bonus','Daily 3','Tee off'],{n:3}); for(let i=0;i<2;i++){add('Glow',['Bonus','Glow Golf','Tee off'],{n:9});add('Frozen',['Bonus','Frozen Open','Tee off'],{n:9});add('Trial',['Bonus','Horizon Golf','2027'],{n:18})}
for(let i=0;i<4;i++){add('Tour '+i,['Bonus','Pro Tour','#'+i],{n:18});add('Match '+i,['Bonus','Compete','Match Play','#'+i],{n:9});add('Arcade '+i,['Bonus','Arcade','#'+i]);add('Arcade again '+i,['Bonus','Arcade','#'+i],{d:pick(['Tour','Pro']),t:pick(['Blue','Gold'])})}
for(let i=0;i<5;i++)add('Rival '+i,['Local Legend'],{rival:i,n:9})
for(let i=0;i<6;i++)add('Sugar '+i,['Bonus','Sugar River Championship','#'+i],{n:9})
for(let i=0;i<3;i++)add('Horizon '+i,['Bonus','Horizon Golf','2028','#'+i],{n:18})
for(const x of ['Weekly Tournament','Three-Club Week','Twin State Cup'])for(let i=0;i<2;i++)add(x+' '+i,['Bonus','Compete',x],{n:x.startsWith("Weekly")?18:9})
for(const k of ['stroke','scramble','season'])for(let i=0;i<3;i++)add(`Invite ${k} ${i}`,['Bonus','Celebrity Invitational','Pick your group'],{inv:k,i,...(i===2?{t:'Gold',d:'Tour'}:{})})
for(const [m,n] of [['Skins',2],['Stableford',2],['Nassau',4]])for(let i=0;i<n;i++)add(m+' '+i,['Bonus','Compete',m,'#'+i],{n:m==='Nassau'||i===1?18:9});
for(let i=0;i<4;i++)add('Smash '+i,['Bonus','Sugar River Smash','Hit the range'],{smash:1})
for(const [a,b] of [['Claremont Nine',9],['Windsor Nine',9],['Brinecrest',18],['Grantham Eighteen',18],['Springfield Eighteen',18],['Granitewake',18],['Rosinwood',18],['Heronbell Lake',18],['Kettle Crown',18],['Gullbreak',18],['Neon Orbit',18],['Ember Hollow',18],['Lantern Sound',18],['Mossveil Oaks',18],['Spruce Notch',18],['Cathedral Meadow',18],['Suncook Pines',18],['Greyfriar',18],['Blackthorn Park',18],['Sundial Buttes',18],['Blast Rock',18]])for(const [j,q] of ['Stroke play','Match play','Skins','Stableford','Nassau'].entries())add(`Away ${a} ${q}`,['Bonus','Play Away',a],{away:q,n:q==='Nassau'?18:b,t:['Blue','White','Gold','White','Blue'][j],d:['Pro','Amateur','Tour','Beginner','Amateur'][j]})
for(const [k,t,d] of [[0,1,1],[1,0,2],[3,1,1],[3,2,3]])add(`Major round ${k+1} tee ${t}`,['Bonus','Rosinwood Invitational'],{major:k,mt:t,md:d,n:18})
while(plan.length<100)add('Mix '+plan.length,['Quick round',pick(['Front 9','Back 9'])],{n:9,t:pick(['Blue','White','Gold','Ladies']),d:pick(['Beginner','Amateur','Pro','Tour']),m:pick(['One tap','Swing meter']),wild:1})
const mine=plan.map((p,i)=>({...p,id:i})).filter(p=>ONLY?new RegExp(ONLY).test(p.name):p.id%N===wk)
const log=(o)=>{fs.appendFileSync(`${OUT}/log-${W}.jsonl`,JSON.stringify(o)+'\n')}
const SIZES=[[320,568],[375,667],[393,797],[430,932]]
for(const g of mine){
 if(Date.now()>END){log({skip:g.name});continue}
 const [w,h]=SIZES[g.id%4], speed=g.m==='Swing meter'?5:14, bugs=[], seen=new Set(), posts=[]
 const ctx=await browser.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true,deviceScaleFactor:1}), p=await ctx.newPage(); p.setDefaultTimeout(9000)
 const bug=async(k,x='')=>{if(seen.has(k))return;seen.add(k);bugs.push([k,x]);await p.screenshot({path:`${OUT}/${g.id}-${seen.size}-${k.replace(/\W+/g,'_').slice(0,50)}.png`}).catch(()=>{})}
 p.on('pageerror',e=>bug('page error '+String(e).slice(0,140),String(e.stack).slice(0,500))); p.on('console',m=>{if(m.type()==='error'&&!/Failed to load|ERR_FAILED/.test(m.text()))bug('console '+m.text().slice(0,140))}); p.on('dialog',d=>d.accept())
 await p.route('**/*',r=>{const u=r.request().url();if(u.startsWith(U))return r.continue();if(u.includes('firestore')){if(u.endsWith(':commit')){try{for(const x of JSON.parse(r.request().postData()).writes)posts.push((x.update??x.transform)?.name?.split('/documents/')[1]??(x.update?'?':'del'))}catch{}return r.fulfill({json:{}})}return r.fulfill({json:[]})}return r.abort()})
 await ctx.addInitScript(([K])=>{const pn=performance.now.bind(performance),dn=Date.now.bind(Date),t0=pn(),d0=dn(),st=setTimeout,si=setInterval,OD=Date,raf=requestAnimationFrame.bind(window);const now=()=>t0+(pn()-t0)*K;performance.now=now;window.requestAnimationFrame=f=>raf(()=>f(now()))
  const V=()=>Math.floor(d0+(pn()-t0)*K);window.Date=class extends OD{constructor(...a){a.length?super(...a):super(V())}static now(){return V()}};window.setTimeout=(f,m,...a)=>st(f,(m||0)/K,...a);window.setInterval=(f,m,...a)=>si(f,(m||0)/K,...a)
  if(!localStorage.getItem('newport-heritage-auto'))localStorage.setItem('newport-heritage-auto','off')},[speed])
 const st=()=>p.evaluate(K=>{const $=s=>document.querySelector(s),b=$('.hit'),c=JSON.parse(localStorage.getItem(K)||'null');return{home:!!$('.home'),setup:!!$('.setup'),hit:b?!b.disabled:null,label:b?.innerText.replace(/\s+/g,' '),sheet:$('.sheet .sheet-header h3')?.textContent||($('.sheet')?'?':''),next:!!$('.next-btn'),c:c&&{id:c.id,hole:c.holeIdx,strokes:c.ball.strokes,lie:c.ball.lie,pos:c.ball.pos,holes:c.holes.map(x=>x.score),shot:!!c.shot,tee:c.tee,diff:c.diff}}},K)
 const wait=ms=>p.waitForTimeout(ms), tap=async t=>{const l=t[0]==='#'?p.locator('.home-btn:not(.back-btn)').nth(+t.slice(1)):p.locator('.home-btn',{hasText:t}).first();await l.tap();await wait(90)}
 const looks=async where=>{const r=await p.evaluate(()=>{const out=[],t=document.querySelector('#root').innerText.match(/.{0,40}\b(NaN|undefined|Infinity|null|\[object)\b.{0,30}/);if(t)out.push('bad text: '+t[0]);const sh=document.querySelector('.sheet')||document.querySelector('.home');if(sh){if(sh.scrollWidth>sh.clientWidth+1)out.push('sideways scroll');return out}
   const vis=[...document.querySelectorAll('.side button,.dock button,.pacebar,.hud,.chip,.meter,.invite-strip')].map(e=>({n:(e.getAttribute('aria-label')||e.className||e.innerText).slice(0,24),c:e.className,e,r:e.getBoundingClientRect()})).filter(x=>x.r.width&&x.r.height&&getComputedStyle(x.e).visibility!=='hidden'&&+getComputedStyle(x.e).opacity>.05)
   for(const x of vis)if(x.r.left<-1||x.r.top<-1||x.r.right>innerWidth+1||x.r.bottom>innerHeight+1)out.push('off screen: '+x.n)
   for(let i=0;i<vis.length;i++)for(let j=i+1;j<vis.length;j++){const a=vis[i],b=vis[j];if(a.e.contains(b.e)||b.e.contains(a.e))continue;const ox=Math.min(a.r.right,b.r.right)-Math.max(a.r.left,b.r.left),oy=Math.min(a.r.bottom,b.r.bottom)-Math.max(a.r.top,b.r.top);if(ox>4&&oy>4)out.push('overlap: '+a.n+' / '+b.n)}return out});for(const x of r)await bug(x.startsWith('bad')?x:x+' ('+w+') '+where)}
 let shots=0, max=0, label='', endInfo=null, ended=false; const t1=Date.now(), LIMIT=Math.min(END+30e3,t1+(g.n===18||g.ev!=null||g.tour!=null?210e3:130e3))
 try{
  await p.goto(U); await p.locator('.home').waitFor(); await tap('Quick round'); await tap('18 holes'); await p.locator('#setup-name').fill('Tester').catch(()=>{}); await p.locator('.setup .primary').tap(); await wait(150)
  await p.evaluate(()=>{const s=JSON.parse(localStorage.getItem('newport-save'));for(const q of Object.values(s.profiles))q.golfer.done=['twilight','qualifier','memberguest','clubchamp','fallclassic','open','town1','town2','town3','town4','town5','town6','town7','town8','town9'].map(x=>'ev_'+x).concat([0,1,2,3].map(i=>'rival_'+i));localStorage.setItem('newport-save',JSON.stringify(s));localStorage.removeItem('newport-resume-round-v1')})
  await p.reload(); await p.locator('.home').waitFor(); await looks('home')
  if(g.t||g.d||g.m){await tap('Options');if(g.t)await p.locator('.sheet .tee-seg button',{hasText:g.t}).tap();if(g.d)await p.locator('.ramp button',{hasText:g.d}).tap();if(g.m)await p.locator('.swing-pick button',{hasText:g.m}).tap();await looks('options');await p.locator('.sheet-close').tap()}
  for(const x of g.path){await tap(x);await looks(x)}
  if(g.ev!=null){const c=p.locator('.career-ev').nth(g.ev),b=c.locator('button');if(!await b.count())throw Error('event locked '+await c.innerText());label=await c.locator('b').first().innerText();await b.tap()}
  if(g.tour!=null){const box=p.locator('.tour-box').nth(g.tour);await box.locator('.tour-top').tap();await wait(200);await looks('tour open');const c=box.locator('.career-ev').nth(g.j);label=await c.locator('b').first().innerText();await c.locator('button').tap()}
  if(g.rival!=null){const c=p.locator('.season .ev:not(.career-ev)').nth(g.rival);label=await c.innerText();await c.locator('button').first().tap()}
  if(g.inv){const tb=p.locator('.invite button');await looks('invite picker');await p.locator('.invite').getByRole('button',{name:g.inv==='stroke'?/stroke|round|single/i:g.inv==='scramble'?/scramble/i:/season/i}).first().tap().catch(()=>{});await p.locator('.invite button',{hasText:/random/i}).first().tap();await wait(80);if(g.i===1)await p.locator('.invite button',{hasText:/18/}).first().tap().catch(()=>{});await looks('invite ready');const go=p.locator('.invite button.primary, .invite .primary').first();await go.tap()}
  if(g.major!=null){if(g.major)await p.evaluate(([k,t,d])=>localStorage.setItem('newport-major-v1',JSON.stringify({tag:`${t}${d}abc12`,cards:Array.from({length:k},()=>[3,4,3,3,3,3,4,4,4,4,4,3,4,4,4,3,4,4])})),[g.major,g.mt,g.md]);await p.locator('.home-btn',{hasText:'Back'}).tap();await wait(200);await p.locator('.home-btn',{hasText:'Rosinwood Invitational'}).tap();await wait(200);await p.locator('.home-btn',{hasText:g.major?'See the leaderboard':'Enter the field'}).tap();await p.locator('.away-go').waitFor();await looks('major page');if(!g.major){await p.locator('.away-games button').nth(g.mt===1?0:g.mt===0?1:2).tap();await p.locator('.major-diff button').nth(g.md).tap()}await p.locator('.away-go').tap()}
  if(g.away){await p.locator('.away-map').waitFor();await looks('away page');await p.locator('.away-games button',{hasText:g.away}).tap();await p.locator('.away-go').tap()}
  await wait(200)
  if(g.smash){let last='',over=0;for(let i=0;i<160&&Date.now()<t1+60e3&&!over;i++){const b=p.locator('.smash-hit').first();if(/again/i.test(await b.innerText())){over=1;break}if(await b.isEnabled()){await b.tap({timeout:1500}).catch(()=>{});shots++}await wait(40+R()*120);if(i===20)await looks('smash')}last=(await p.locator('body').innerText()).replace(/\s+/g,' ').slice(0,300);endInfo=last;await p.screenshot({path:`${OUT}/${g.id}-smash.png`});ended=!!over;if(!over)await bug('smash never finished',last)}
  let prev=null, idle=0, lastPos='', rel=0
  while(!g.smash&&Date.now()<LIMIT){
   const s=await st()
   if(s.next){ended=true;break}
   if(s.setup){await p.locator('.setup .primary').tap();await wait(100);continue}
   if(s.home){await bug('dropped to main menu mid-round');await p.locator('.home-btn').first().tap();await wait(150);continue}
   if(s.sheet){if(/turn/i.test(s.sheet)){await looks('turn');await p.locator('.sheet .primary').tap()}else await p.locator('.sheet-close').tap().catch(()=>{});await wait(60);continue}
   if(!s.hit){idle++;if(idle===70)await bug('stuck: HIT never came back',JSON.stringify(s));if(idle>120)break;await wait(50);continue}
   idle=0
   const c=s.c
   if(c){ if(prev&&prev.hole===c.hole&&c.strokes<prev.strokes&&prev.id===c.id)await bug('strokes went down',JSON.stringify([prev,c]));if(c.strokes>max)max=c.strokes;if(c.strokes>=12)await bug('12+ strokes on a hole',JSON.stringify(c)); if(!c.pos.every(Number.isFinite))await bug('bad ball position'); prev=c }
   if(shots%4===0||/PUTT/.test(s.label)&&R()<.3)await looks('play '+(s.label[0]==='P'?'putt':'swing'))
   const r=R(), begun=c&&(c.strokes>0||c.holes.some(v=>v!=null)), x=async sel=>{const l=p.locator(sel).first();if(await l.count()&&await l.isVisible()){await l.tap({timeout:2500});await wait(60);return true}}
   try{
    if(r<.05){await x('.side [aria-label=Caddie]');await wait(120);await looks('caddie');await x('.sheet button.primary, .sheet .row button')||await x('.sheet-close')}
    else if(r<.09){await x('.dock .dock-side');if(!await p.locator('.sheet').count())0;else{const b=p.locator('.sheet .grid button');await b.nth(Math.floor(R()*await b.count())).tap();await wait(50)}}
    else if(r<.13&&!/PUTT/.test(s.label)){await p.locator('.dock .dock-side').nth(1).tap();await wait(50);await looks('shot sheet');const b=p.locator('.sheet .shapes button');await b.nth(Math.floor(R()*await b.count())).tap();if(R()<.3)await p.locator('.sheet input[type=checkbox]').first().tap();await p.locator('.sheet-close').tap()}
    else if(r<.18){await p.touchscreen.tap(w*(.25+R()*.45),h*(.3+R()*.3));await wait(50)}
    else if(r<.22)await x('.nudge')
    else if(r<.26)await x('.aim-btn')
    else if(r<.30){if(await x('.drop-btn'))await x('.drop-btn')}
    else if(r<.33){await p.locator('.hud').tap();await wait(50);await looks('hud open');if(R()<.5&&await x('.hud-scorecard')){await looks('scorecard');await p.locator('.sheet-close').tap()}else await p.locator('.hud').tap()}
    else if(r<.36){await x('.side [aria-label=Menu]');await looks('menu');await p.locator('.sheet-close').tap()}
    else if(r<.385&&rel<4&&begun){rel++;const a=await st();await p.reload();await p.locator('.home').waitFor();const n=await p.locator('.home-btn').first().innerText();if(!/resume|continue/i.test(n)){if(a.c)await bug('reload lost the round',JSON.stringify(a.c));break}await looks('home resume');await p.locator('.home-btn').first().tap();await wait(200);const b=await st();if(a.c&&b.c&&(a.c.hole!==b.c.hole||a.c.strokes!==b.c.strokes||String(a.c.holes)!==String(b.c.holes)||String(a.c.pos)!==String(b.c.pos)))await bug('reload changed the round',JSON.stringify([a.c,b.c]));continue}
    else if(r<.41&&rel<4&&begun){rel++;await x('.side [aria-label=Menu]');await p.locator('.sheet button',{hasText:'Main menu'}).tap();await wait(60);await looks('home mid-round');const n=await p.locator('.home-btn').first().innerText();if(!/resume|continue/i.test(n))await bug('no Continue on the main menu',n);await p.locator('.home-btn').first().tap();await wait(80);continue}
    if((await st()).sheet){await p.locator('.sheet-close').tap().catch(()=>{});await wait(40)}
    const punch=p.locator('.punch-btn'); const before=(await st()).c
    if(await punch.count()&&R()<.6)await punch.tap()
    else if(await p.locator('.meter .mk.imp').count()){const d=await p.evaluate(async([sp,a,b])=>{const h=document.querySelector('.hit'),go=()=>{h.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));h.click()},w=m=>new Promise(r=>setTimeout(r,m));go();await w(a);go();await w(b);go();return 1},[speed,650+R()*350,230+R()*110])}
    else await p.locator('.hit').tap()
    shots++; await wait(60)
   }catch(e){await bug('tap blocked: '+String(e).split('\n')[0].slice(0,90),String(e).slice(0,900));if((await st()).sheet)await p.locator('.sheet-close').tap({timeout:1000}).catch(()=>{})}
  }
  if(!g.smash){
   if(!ended)await bug(Date.now()>=LIMIT?'ran out of time':'round did not finish',JSON.stringify(await st()))
   else{await wait(250);await looks('summary');const text=await p.locator('.sheet').innerText();const m=text.match(/TOTAL\s*\n?\s*(\d+)\s*·\s*(E|[+-−]?\d+)/i);endInfo=m&&m[0].replace(/\s+/g,' ');if(!m)await bug('no total on summary',text.slice(0,300))
    const lab=await p.locator('.round-scorecard-top b').first().innerText();endInfo+=' | '+lab
    const sum=await p.evaluate(()=>{let t=0,n=0;for(const tr of document.querySelectorAll('.round-scorecard table'))for(const td of tr.rows[tr.rows.length-1].querySelectorAll('td:not(:last-child)')){const v=parseInt(td.innerText);if(v){t+=v;n++}}return{t,n}});if(m&&sum.n&&sum.t!==+m[1])await bug('total does not add up',JSON.stringify([m[1],sum]))
    if(g.n&&sum.n&&sum.n!==g.n)await bug('wrong number of holes',JSON.stringify([g.n,sum]))
    if(await p.locator('.sheet-close').count())await bug('close button after round')
    await p.locator('.next-btn').tap();await wait(200);await looks('awards');const aw=await p.locator('.sheet').innerText();endInfo+=' | '+aw.replace(/\s+/g,' ').slice(0,260)
    const ag=p.locator('.again-btn');if(await ag.count()&&R()<.6){await ag.tap();await wait(500);const s=await st();if(s.next||s.home&&!g.inv)await bug('Play again went nowhere',JSON.stringify(s));else if(!s.home){if(s.sheet)await p.locator('.sheet-close').tap().catch(()=>{});await p.locator('.hit').tap();await wait(500);const a=(await st()).c;await p.locator('.side [aria-label=Menu]').tap();const m2=await p.locator('.sheet').innerText();endInfo+=' | again: '+(a?.id||'?')+' '+(a?.diff||'')}}
    else{await p.locator('.next-btn').tap();await wait(120);await looks('home after');if(!await p.locator('.home').count())await bug('Main menu button did not go home')}
    const round=posts.filter(x=>/r18-/.test(x));if(g.away&&posts.some(x=>!/boards\/away-/.test(x)))await bug('away round posted elsewhere',posts.join());if(!g.post&&!/Career|Tour event|Weekly|Trial|Invite s[te]|Nassau|(Skins|Stableford) 1/.test(g.name)&&round.length)await bug('bonus mode posted to the leaderboard',round.join())
   }}
 }catch(e){await bug('crash in test: '+String(e).split('\n')[0].slice(0,120),String(e).slice(0,900))}
 log({id:g.id,name:g.name,label:label.replace(/\s+/g,' ').slice(0,60),size:w,ended,shots,max,secs:Math.round((Date.now()-t1)/1000),end:endInfo,posts:[...new Set(posts)].slice(0,8),bugs})
 await ctx.close()
}
await browser.close();await server.close();log({done:1})
