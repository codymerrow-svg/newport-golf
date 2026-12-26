import {chromium} from 'playwright-core'
import {preview} from 'vite'
import assert from 'node:assert/strict'
const U='http://127.0.0.1:4263/', K='newport-resume-round-v1'
const server=await preview({preview:{host:'127.0.0.1',port:4263,strictPort:true,open:false}})
const browser=await chromium.launch({channel:'chrome'})
try {
 const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'})
 const errors=[], commits=[]
 p.setDefaultTimeout(20000); p.on('pageerror',e=>errors.push(String(e))); p.on('dialog',d=>d.accept())
 await p.route('**/*',async r=>{const u=r.request().url(); if(u.startsWith(U))return r.continue()
  if(u.includes('firestore')){ if(u.endsWith(':commit')){const w=JSON.parse(r.request().postData()).writes[0].update;commits.push({path:w.name.split('/documents/')[1],f:w.fields});return r.fulfill({json:{}})} return r.fulfill({json:[]}) }
  return r.abort()})
 await p.goto(U)
 const tap=t=>p.locator('.home-btn',{hasText:t}).first().tap()
 const shot=n=>p.screenshot({path:`test/shot-${n}.png`})
 const cp=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),K)
 // Edits the saved round so only hole 1 is left, with the ball a short putt away, then finishes it for real.
 const finish=async(name,mix)=>{
  await p.waitForTimeout(700); await p.locator('.hit').tap(); await p.waitForTimeout(4500)
  let c=await cp(); assert(c,'checkpoint '+name)
  await p.evaluate(([k,c])=>{const g=[5,4,4,3,4,4,3,4,4,5,3,4,4,4,4,3,4,5];c.holes=c.holes.map((h,i)=>i?{score:g[i]-1,putts:1,fir:g[i]>3?true:null,gir:true,playedOrder:i,sg:{ott:0,app:0,arg:0,putt:0,total:0}}:{score:null,putts:null,fir:null,gir:null});c.holeIdx=0;localStorage.setItem(k,JSON.stringify(c))},[K,c])
  await p.reload(); if(mix)await p.evaluate(()=>{const x=JSON.parse(localStorage.getItem('newport-round-setups'));x.s=['2-1'];localStorage.setItem('newport-round-setups',JSON.stringify(x))}); await tap('Resume round')
  for(let i=0;i<14;i++){ if(await p.locator('.sheet-header h3',{hasText:'Round summary'}).count())break
   const hit=p.locator('.hit'); if(await hit.count()&&await hit.isEnabled())await hit.tap().catch(()=>{}); await p.waitForTimeout(3300)}
  await p.locator('.sheet-header h3',{hasText:'Round summary'}).waitFor(); await p.waitForTimeout(500); await shot(name)
  const text=await p.locator('.sheet').innerText(); await p.locator('.next-btn').tap(); await p.locator('.sheet-header h3',{hasText:'Awards'}).waitFor(); await p.locator('.next-btn').tap(); await p.waitForTimeout(400); return text }
 // bag + name
 await tap('Bonus'); await shot('bonus'); await tap('Compete'); await p.waitForTimeout(300); await shot('compete'); await tap('Match Play'); await tap('Ty Woodward')
 await p.locator('#setup-name').fill('Tester'); await p.locator('.setup .primary').tap()
 let t=await finish('match'); assert(/Match play vs Ty Woodward/.test(t)&&/You (won|lost)|halved/.test(t),t.slice(0,300)); console.log('match:',t.match(/(You (won|lost)[^\n]*|Match halved)/)[0])
 assert(!commits.some(c=>c.path.startsWith('boards/r18')),'9-hole match must not post a round')
 await tap('Bonus'); await tap('Compete'); await tap('Twin State Cup'); t=await finish('cup'); assert(/NH [\d.]+ – VT/.test(t)); console.log('cup:',t.match(/NH [^\n]*/)[0])
 await tap('Bonus'); await tap('Compete'); await tap('Three-Club Week'); await p.waitForTimeout(500); await p.locator('.dock-side').first().tap(); await p.waitForTimeout(300); console.log('three clubs:',(await p.locator('.sheet .grid button').count())); await p.locator('.sheet-close').tap()
 await finish('club3'); assert(commits.some(c=>c.path.startsWith('boards/c3-')),'club3 board')
 await tap('Bonus'); await tap('Compete'); await tap('Weekly Tournament'); await finish('weekly')
 await p.waitForTimeout(1500); assert(commits.some(c=>c.path.startsWith('boards/wk-')),'weekly board'); assert.equal(commits.filter(c=>c.path.startsWith('boards/r18-1-2/')).length,1,'auto-post once, White Pro'); assert(!commits.some(c=>c.path.startsWith('scores/'))); console.log('auto-post:',commits.find(c=>c.path.startsWith('boards/r18')).path)
 // Quick round, Beginner from Gold: its own board. Then one with a mid-round switch: no board.
 const setOpt=async(...xs)=>{for(const x of xs){await tap('Options');await p.locator('.sheet .tee-seg button, .sheet .ramp button',{hasText:new RegExp('^'+x+'$')}).last().tap();await p.waitForTimeout(400);if(await p.locator('.sheet-close').count())await p.locator('.sheet-close').tap();await p.waitForTimeout(300)}}
 await setOpt('Gold','Beginner'); await tap('Quick round'); await tap('18 holes'); await finish('gold'); await p.waitForTimeout(1200); assert.equal(commits.filter(c=>c.path.startsWith('boards/r18-2-0/')).length,1,'Gold Beginner board'); console.log('gold/beginner ok')
 await tap('Quick round'); await tap('18 holes'); t=await finish('mixed',true); assert(/changed during this round/.test(t)); await p.waitForTimeout(1200); assert.equal(commits.filter(c=>c.path.startsWith('boards/r18-')).length,2,'mixed round not posted'); console.log('mixed round blocked')
 await tap('Leaderboard'); await p.locator('.lookup-btn').scrollIntoViewIfNeeded(); await p.waitForTimeout(500); await shot('leaderboard'); await p.locator('.sheet-close').tap()
 // tour round: nothing shared
 const before=commits.length; await tap('Bonus'); await tap('PGA Tour'); await tap('Ty Woodward'); await finish('tour'); await p.waitForTimeout(1200); assert.equal(commits.length,before,'tour rounds share nothing'); console.log('tour shares nothing')
 // career: rival + badges, then boards
 await tap('Local Legend'); await p.locator('.badge.got').first().scrollIntoViewIfNeeded(); await shot('career'); console.log('badges earned:',await p.locator('.badge.got').count()); await p.locator('.sheet-close').tap()
 await tap('Bonus'); await tap('Compete'); await tap('Boards'); await p.waitForTimeout(600); await shot('boards')
 for(const x of ['Pins & drives','Aces','Hole records']){await p.locator('.info-tabs button',{hasText:x}).tap();await p.waitForTimeout(300)} await shot('records'); await p.locator('.sheet-close').tap()
 const tap2=async x=>{await p.locator('.side .round').first().tap();await p.locator('.sheet .swing-pick button',{hasText:new RegExp(x)}).last().tap();await p.locator('.sheet-close').tap();await p.waitForTimeout(400)}
 // auto punch out from the trees
 await p.reload(); await tap('Quick round'); await tap('18 holes'); await p.waitForTimeout(700); await p.locator('.hit').tap(); await p.waitForTimeout(4500)
 const c=await cp(); c.ball.pos=[24,126]; c.ball.lie='trees'; await p.evaluate(([k,c])=>localStorage.setItem(k,JSON.stringify(c)),[K,c]); await p.reload(); await tap('Resume round'); await p.waitForTimeout(700)
 await p.locator('.punch-btn').waitFor(); await shot('punch'); const box=async q=>await p.locator(q).count()?p.locator(q).first().boundingBox():null; const clear=async qs=>{const b=await box('.punch-btn');for(const q of qs){const m=await box(q);if(m)assert(b.y+b.height<=m.y||m.y+m.height<=b.y||b.x+b.width<=m.x||m.x+m.width<=b.x,'punch button overlaps '+q)}}; await clear(['.dock','.drop-btn','.chip']);
 await tap2('Swing meter'); await p.locator('.meter').waitFor(); await clear(['.dock','.meter','.drop-btn']); await shot('punch-meter'); console.log('punch button clear of meter'); await p.locator('.punch-btn').tap(); await p.waitForTimeout(4500); const d=await cp(); console.log('punch out:',d.ball.lie,'strokes',c.ball.strokes,'->',d.ball.strokes); assert.equal(d.ball.strokes,c.ball.strokes+1); await shot('punched')
 console.log('paths',[...new Set(commits.map(c=>c.path.split('/').slice(0,2).join('/')))].join(' ')); assert.equal(errors.length,0,errors.join()); console.log('compete-ui ok')
} finally { await browser.close(); await server.close() }
