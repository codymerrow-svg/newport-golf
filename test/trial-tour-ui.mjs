import {chromium} from 'playwright-core';
import {preview} from 'vite';
import assert from 'node:assert/strict';
const k='newport-resume-round-v1';
const server=await preview({preview:{host:'127.0.0.1',port:4319,strictPort:true}});
const browser=await chromium.launch(process.env.CHROMIUM ? {executablePath:process.env.CHROMIUM} : {channel:'chrome'});
try {
 const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
 const errors=[]; page.on('pageerror',e=>errors.push(String(e)));
 await page.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1:4319/')?r.continue():r.abort());
 await page.goto('http://127.0.0.1:4319/');
 const home=label=>page.getByRole('button',{name:new RegExp('^'+label+'$','i')});
 const load=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),k);
 const resume=async()=>{await page.reload();await home('Resume round').tap();};

 page.setDefaultTimeout(18000);
 page.on('dialog',d=>d.dismiss());
 const tap=t=>page.locator('.home-btn',{hasText:t}).first().tap();
 const hit=page.locator('.hit');
 const hole=async n=>assert.equal(await page.locator('.hud-hole b').innerText(),'Hole '+n);
 async function settle(n){
   await hit.tap();
   await page.waitForFunction(k=>{const x=JSON.parse(localStorage.getItem(k));return x&&!x.shot&&x.ball.strokes===1},k);
   const x=await load(), dist=await page.locator('.hud-dist b').innerText();
   await resume(); await hole(n);
   assert.equal(await page.locator('.hud-dist b').innerText(),dist);
   assert.deepEqual((await load()).ball,x.ball);
   console.log(x.id,n,dist);
   return x;
 }
 await tap('Bonus');await tap('Horizon Golf');await tap('2027');await page.locator('.setup .primary').tap();
 await hole(10);
 const x=await settle(10);
 // Fast forward to the final stroke on 18 to exercise the actual turn.
 x.holeIdx=8; x.ball.strokes=9;
 for(let i=0;i<8;i++)Object.assign(x.holes[i],{score:4,putts:2,gir:true});
 await page.evaluate(([k,x])=>localStorage.setItem(k,JSON.stringify(x)),[k,x]);
 await resume();await hole(18);await hit.tap();await page.waitForFunction(()=>document.querySelector('.hud-hole b')?.textContent==='Hole 1');
 await hole(1);await resume();await hole(1);await settle(1);
 const names=['Brock Duchamp','Ronan McAllister','Ty Woodward','Scotty Shepherd'];
 for(const [i,name] of names.entries()){
   await page.evaluate(k=>localStorage.removeItem(k),k); await page.reload();
   await tap('Bonus');await tap('Pro Tour');await tap(name);
   await hole(1);
   const save=await settle(1);assert.ok(save.id.startsWith('tour-'+i+'-'));
   assert.ok((await page.locator('.arc-goal').innerText()).includes(name));
 }
 assert.deepEqual(errors,[]);
 console.log('PASS Trial and all four Tiger Tees reloads');
} finally {await browser.close();await server.close();}
