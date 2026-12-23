import {chromium} from 'playwright-core';
import {preview} from 'vite';
import assert from 'node:assert/strict';
const k='newport-resume-round-v1';
const server=await preview({preview:{host:'127.0.0.1',port:4227,strictPort:true}});
const browser=await chromium.launch(process.env.CHROMIUM ? {executablePath:process.env.CHROMIUM} : {channel:'chrome'});
try {
 const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 const errors=[]; page.on('pageerror',e=>errors.push(String(e)));
 await page.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1:4227/')?r.continue():r.abort());
 await page.goto('http://127.0.0.1:4227/');
 const home=label=>page.getByRole('button',{name:new RegExp('^'+label+'$','i')});
 const load=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),k);
 const resume=async()=>{await page.reload();await home('Resume round').tap();};
 await home('Quick round').tap(); await page.locator('.home-btn',{hasText:'Back 9'}).tap();
 await page.locator('.setup .primary').tap();
 assert.match(await page.locator('.hud-hole').innerText(),/10/);
 const hit=page.locator('.hit');
 await hit.tap();
 const before=await load(); assert.equal(before.ball.strokes,0); assert.equal(before.backNine,true);
 await resume();
 const mode=await page.locator('.hud-hole').innerText(); assert.match(mode,/10/);
 // A saved flight automatically replays. Do not accidentally take another shot.
 if(!before.shot) await hit.tap();
 await page.waitForFunction(k=>{const x=JSON.parse(localStorage.getItem(k));return !x.shot && x.ball.strokes>=1},k);
 const after=await load(); assert.equal(after.holes.length,9); assert.equal(after.ball.strokes,1);
 const distance=await page.locator('.hud-dist b').innerText();
 if(process.env.FORCE_TURN) await page.evaluate(k=>{
   const x=JSON.parse(localStorage.getItem(k)); x.ball.strokes=9;
   localStorage.setItem(k,JSON.stringify(x));
 },k);
 await resume(); assert.equal(await page.locator('.hud-dist b').innerText(),distance);
 await hit.tap(); await resume(); /* a struck shot counts even if the page reloads mid-flight */ await page.waitForFunction(k=>{const c=JSON.parse(localStorage.getItem(k));return !c.shot&&(c.ball.strokes>=2||c.holeIdx>0)},k,{timeout:15000});
 assert.notEqual(await page.locator('.hud-dist b').innerText(),distance);
 assert.deepEqual(after.cond,before.cond);
 const settled=await load();
 if(process.env.FORCE_TURN) assert.equal(settled.holeIdx,1);
 if(settled.holeIdx===after.holeIdx) assert.deepEqual(settled.cond,after.cond);
 else {
   // A hole-out advances the local wind vector to the new hole's heading.
   assert.equal(settled.holeIdx,1);
   assert.ok(settled.holes[0].score>0);
   assert.equal(settled.ball.strokes,0);
   await resume();
   assert.match(await page.locator('.hud-hole').innerText(),/11/);
   assert.deepEqual((await load()).cond,settled.cond);
 }
 console.log('Settled on',settled.holeIdx+10);
 assert.deepEqual(errors,[]);
 console.log('Back 9: hole 10, before-first-flight reload, settled shot, interrupted flight counts, exact ball/distance and conditions preserved');
} finally {await browser.close(); await server.close();}
