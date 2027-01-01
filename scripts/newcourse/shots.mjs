// NC_ID=id node scripts/newcourse/shots.mjs : pictures of the course in the built game, to look at -> /tmp/shots-<id>.jpg
import {chromium} from 'playwright-core';import {preview} from 'vite';import {execFileSync} from 'node:child_process'
const id=process.env.NC_ID,U='http://127.0.0.1:4397/',s=await preview({preview:{host:'127.0.0.1',port:4397,strictPort:true,open:false}}),b=await chromium.launch({channel:'chrome'}).catch(()=>chromium.launch()),er=[],fs=[]
const open=async(w,h)=>{const c=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true}),p=await c.newPage();p.setDefaultTimeout(15000);p.on('pageerror',e=>er.push(String(e)));await p.route('**/*',r=>r.request().url().startsWith(U)?r.continue():r.abort());await p.goto(U);await p.waitForTimeout(1200);const tap=t=>p.locator('button',{hasText:t}).first().tap();await tap('Bonus');await p.waitForTimeout(400);await tap('Play Away');await p.waitForTimeout(500);return p},shot=async(p,n)=>{const f=`/tmp/shot-${n}.png`;await p.screenshot({path:f});fs.push(f)}
const row=p=>p.locator('.home-btn.art').filter({has:p.locator(`img[src*="${id}"]`)}).first()
const small=await open(320,568);await row(small).scrollIntoViewIfNeeded();await small.waitForTimeout(300);await shot(small,'320')
const p=await open(440,900);await row(p).scrollIntoViewIfNeeded();await p.waitForTimeout(300);await shot(p,'list');await row(p).tap();await p.waitForTimeout(900);await shot(p,'page');await p.locator('.away-go').tap();await p.waitForTimeout(700);const n=p.locator('#setup-name');if(await n.count()){await n.fill('T');await p.locator('.setup .primary').tap()}await p.waitForTimeout(1500)
for(let h=0;h<18;h++){if(h){await p.locator('.side [aria-label=Menu]').tap();await p.waitForTimeout(300);await p.locator('.sheet .grid.holes button').nth(h).tap();await p.waitForTimeout(1000);if(await p.locator('.sheet-close').count())await p.locator('.sheet-close').tap();await p.waitForTimeout(400)}await shot(p,'h'+(h+1))}
await b.close();await s.close();execFileSync('python3',['-c',`from PIL import Image;import sys
W=Image.new('RGB',(7*300,3*620))
for i,f in enumerate(sys.argv[1:]):
    m=Image.open(f).convert('RGB');m.thumbnail((296,616));W.paste(m,(i%7*300,i//7*620))
W.save('/tmp/shots-${id}.jpg',quality=86)`,...fs]);console.log(er.length?'PAGE ERRORS '+er.join(' | '):'no page errors','/tmp/shots-'+id+'.jpg');process.exit(er.length?1:0)
