// The spring major's pages at phone sizes: entering, mid-week, missed cut, winning, and the locked tees.
import {chromium} from 'playwright-core'
import {preview} from 'vite'
import assert from 'node:assert/strict'
const s=await preview({preview:{port:4391,host:'127.0.0.1',open:false}}),b=await chromium.launch({channel:'chrome'}),U='http://127.0.0.1:4391/',S=process.env.SHOTS
const C=(d)=>[4,5,4,3,4,3,4,5,4,4,4,3,5,4,5,3,4,4].map((x,i)=>i<Math.abs(d)?x+Math.sign(d):x)
for(const [w,h] of [[320,568],[375,667],[430,932]]){
 const c=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true,deviceScaleFactor:1}),p=await c.newPage(),errs=[];p.setDefaultTimeout(8000);p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept())
 await p.route('**/*',r=>r.request().url().startsWith(U)?r.continue():r.abort());await p.addInitScript(()=>localStorage.setItem('newport-heritage-auto','off'))
 const tap=async t=>{await p.locator('.home-btn',{hasText:t}).first().tap();await p.waitForTimeout(200)},fit=async n=>{const o=await p.evaluate(()=>{const e=document.querySelector('.sheet')||document.querySelector('.home')||document.querySelector('.app');return [e.scrollWidth-e.clientWidth,document.documentElement.scrollWidth-innerWidth]});assert(o[0]<=1&&o[1]<=1,`${w} ${n} wider than the screen ${o}`);if(S)await p.screenshot({path:`${S}/major-${w}-${n}.png`})}
 await p.goto(U);await tap('Quick round');await tap('18 holes');await p.locator('.setup .primary').tap();await p.waitForTimeout(200)
 const open=async st=>{await p.evaluate(x=>x?localStorage.setItem('newport-major-v1',JSON.stringify(x)):localStorage.removeItem('newport-major-v1'),st);await p.reload();await p.locator('.home').waitFor();await tap('Bonus');await tap('Rosinwood Invitational');await p.locator('.home-btn').first().tap();await p.locator('.major header').waitFor()}
 await open(null);await fit('enter');await p.locator('.away-go').tap();await p.waitForTimeout(600);assert.equal(await p.locator('.major-strip span').count(),4);await fit('strip')
 {const r=await p.evaluate(()=>['.hud','.major-strip','.chip'].map(q=>document.querySelector(q)?.getBoundingClientRect()).filter(Boolean).map(r=>[r.top,r.bottom]));for(let i=1;i<r.length;i++)assert(r[i][0]>=r[i-1][1]-2,`${w} overlap ${JSON.stringify(r)}`);const f=await p.evaluate(()=>+document.querySelector('canvas').dataset.flagY);assert(f>=r.at(-1)[1]+18,`${w} flag ${f} under ${JSON.stringify(r)}`)}
 await p.locator('.major-strip').tap();await p.locator('.major-table').waitFor();await fit('board');await p.locator('.see-all').tap();assert.equal(await p.locator('.major-table tbody tr').count(),44);await p.locator('.sheet-close').tap()
 await open({tag:'11abc12',cards:[C(-6),C(-6)]});assert.match(await p.locator('.major h4').first().innerText(),/ at -12 after 2 rounds/);assert.match(await p.locator('.away-go').innerText(),/round 3/);await fit('weekend')
 await p.locator('.away-go').tap();await p.waitForTimeout(500);assert.match(await p.locator('.away-tag').innerText(),/R3/)
 await p.locator('.side button').first().tap();await p.waitForTimeout(300);assert(await p.locator('text=same tees and difficulty for all four rounds').count(),'tees locked')
 await open({tag:'11abc12',cards:[C(9),C(9)]});assert.match(await p.locator('.major h4').first().innerText(),/missed the cut/);await fit('cut');await p.locator('.away-go',{hasText:'Enter again'}).tap();await p.locator('.major-rules').waitFor()
 await open({tag:'11abc12',cards:[C(-12),C(-12),C(-12),C(-12)]});assert.match(await p.locator('.major h4').first().innerText(),/You won it/);await fit('won')
 assert.deepEqual(errs,[]);console.log('ok',w);await c.close()}
await b.close();await s.close();console.log('major-ui ok');process.exit(0)
