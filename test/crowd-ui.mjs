// The stadium pulse on phones: the last green of the Rosinwood Invitational, winning and missing, the off switch, and none of it elsewhere.
import {chromium} from 'playwright-core'
import {preview} from 'vite'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {createRequire} from 'node:module'
const E=createRequire(import.meta.url)('../build-test/src/engine/engine.js');E.initEngine(JSON.parse(fs.readFileSync('public/course.json','utf8')));E.addAway(JSON.parse(fs.readFileSync('public/away/rosinwood.json','utf8')));const PUT=E.DEFAULT_CLUBS.findIndex(c=>c.id==='P'),PINS=E.awayGeos('rosinwood')[17].hole.pins
const s=await preview({preview:{port:4391,host:'127.0.0.1',strictPort:true,open:false}}),b=await chromium.launch({channel:'chrome'}),U='http://127.0.0.1:4391/',S=process.env.SHOTS,K='newport-resume-round-v1',par=[4,5,4,3,4,3,4,5,4,4,4,3,5,4,5,3,4,4]
const card=d=>par.map((x,i)=>i<Math.abs(d)?x+Math.sign(d):x)
for(const [w,h,rm] of [[320,568,'no-preference'],[393,797,'no-preference'],[393,797,'reduce']]){
 const c=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true,deviceScaleFactor:S?2:1,reducedMotion:rm}),p=await c.newPage(),errs=[];p.setDefaultTimeout(9000);p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept())
 await p.route('**/*',r=>r.request().url().startsWith(U)?r.continue():r.abort());await p.addInitScript(()=>localStorage.setItem('newport-heritage-auto','off'))
 const tap=async t=>{await p.locator('.home-btn',{hasText:t}).first().tap();await p.waitForTimeout(200)},shot=n=>S&&p.screenshot({path:`${S}/crowd-${w}-${rm[0]}-${n}.png`})
 const level=()=>p.evaluate(()=>+(document.querySelector('.crowd')?.dataset.level??-1))
 const over=async n=>{const r=await p.evaluate(()=>['.hud','.major-strip','.chip'].map(q=>document.querySelector(q)?.getBoundingClientRect()).filter(Boolean).map(r=>[r.top,r.bottom,r.left,r.right])),l=await p.evaluate(()=>{const e=document.querySelector('.crowd-line');return e?[e.scrollWidth-e.clientWidth,e.getBoundingClientRect().right-e.closest('.hud').getBoundingClientRect().right,e.getBoundingClientRect().height]:[0,-1,0]});for(let i=1;i<r.length;i++)assert(r[i][0]>=r[i-1][1]-2,`${w} ${n} overlap`);assert(l[0]<=1&&l[1]<0&&l[2]<26,`${w} ${n} line ${l}`)}
 await p.goto(U);await tap('Quick round');await tap('18 holes');await p.locator('.setup .primary').tap();await p.waitForTimeout(400);assert.equal(await level(),-1,'regular rounds have no crowd')
 await p.evaluate(x=>localStorage.setItem('newport-major-v1',JSON.stringify(x)),{tag:'11abc12',cards:[card(-6),card(-5),card(0)]});await p.reload();await p.locator('.home').waitFor();await tap('Bonus');await tap('Rosinwood Invitational');await p.locator('.home-btn').first().tap();await p.locator('.away-go').tap();await p.waitForTimeout(700);assert.equal(await level(),0,'first tee is quiet')
 await p.locator('.hit').tap();await p.waitForTimeout(3500)
 const [base,maj]=await p.evaluate(K=>[localStorage.getItem(K),localStorage.getItem('newport-major-v1')],K)
 // Put the ball on the last green, so many feet from the cup, one shot off the lead or tied with par
 const put=async(ft,strokes,extra=0)=>{await p.goto(U+'manifest.webmanifest');await p.evaluate(([K,par,ft,strokes,pins,extra,PUT,base,maj])=>{const c=JSON.parse(base);localStorage.setItem('newport-major-v1',maj);c.holes=c.holes.map((h,i)=>i===17?{score:null,putts:null,fir:null,gir:null}:{score:par[i]-(i<8?1:0)+(i===9?extra:0),putts:2,fir:null,gir:true,playedOrder:i+1});c.holeIdx=17;c.pin=(17*5+3*2+1)%pins.length;delete c.shot;const q=pins[c.pin].slice(1);c.ball={...c.ball,pos:[q[0],q[1]-ft/3],strokes,lie:'green',holed:false,putts:0};c.setup={...c.setup,aim:[q[0],q[1]],clubIdx:PUT,puttFt:Math.round(ft)+2,power:100};localStorage.setItem(K,JSON.stringify(c))},[K,par,ft,strokes,PINS,extra,PUT,base,maj])
  await p.goto(U);await p.locator('.home').waitFor();await tap('Resume round');await p.waitForTimeout(700)}
 await put(12,2);assert.equal(await level(),3);assert.match(await p.locator('.away-tag').innerText(),/Putt to win$/);await over('win');await shot('win')
 if(rm==='reduce')assert.equal(await p.evaluate(()=>getComputedStyle(document.querySelector('.map canvas')).animationName),'none')
 else{const rows=await p.evaluate(async()=>{const v=document.querySelector('.map canvas'),k=[...document.querySelectorAll('.dock button,.pb-track,.hud')],a=[],q=()=>k.map(e=>{const r=e.getBoundingClientRect();return [r.x,r.y,r.width]}).flat().join();const z=q();let still=true;for(let i=0;i<40;i++){await new Promise(requestAnimationFrame);a.push(v.getBoundingClientRect().width);if(q()!==z)still=false}return {min:Math.min(...a),max:Math.max(...a),still}});assert(rows.max>rows.min+2,`${w} map thumps ${JSON.stringify(rows)}`);assert(rows.max<rows.min*1.03);assert(rows.still,'controls never move')}
 await p.locator('.side [aria-label=Menu]').tap();await p.waitForTimeout(200);assert.equal(await level(),0,'quiet behind a menu');const row=p.locator('.sheet label',{hasText:'Stadium crowd'});await row.scrollIntoViewIfNeeded();await shot('setting');await row.tap();assert.equal(await p.locator('.crowd').count(),0);await row.tap();await p.locator('.sheet-close').tap();await p.waitForTimeout(200);assert.equal(await level(),3)
 // A short one that wins: the roar comes as it drops and stays on screen
 await put(2.5,3);assert.equal(await level(),3);await p.locator('.hit').tap();await p.locator('.crowd > b.roar.big-3').waitFor({state:'attached'});await p.waitForTimeout(250);assert.equal(await p.locator('.sheet').count(),0,'the roar gets a clear screen');await shot('roar');await p.locator('.sheet.score-sheet, .sheet').first().waitFor();await shot('done')
 await put(40,5);assert.equal(await level(),0,'a long putt for a double is quiet');await shot('quiet')
 assert.deepEqual(errs,[]);console.log('ok',w,rm);await c.close()}
await b.close();await s.close();console.log('crowd-ui ok');process.exit(0)
