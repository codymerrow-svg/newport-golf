// The managers' pricing simulator opens from Horizon Golf, stays shut without the code, and hands back to the game.
import {chromium} from 'playwright-core'
import {preview} from 'vite'
import assert from 'node:assert/strict'
const U='http://127.0.0.1:4391/',server=await preview({preview:{host:'127.0.0.1',port:4391,strictPort:true,open:false}}),browser=await chromium.launch({channel:'chrome'})
try{for(const [w,h] of [[320,568],[393,852]]){const c=await browser.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true}),p=await c.newPage(),errors=[];p.setDefaultTimeout(9000);p.on('pageerror',e=>errors.push(String(e)));await p.route('**/*',r=>r.request().url().startsWith(U)?r.continue():r.abort());await p.goto(U)
 for(const t of ['Bonus','Horizon Golf'])await p.locator('.home-btn',{hasText:t}).tap();await p.screenshot({path:`/tmp/ts-${w}-menu.png`});await p.locator('.home-btn',{hasText:'Tee sheet simulator'}).tap()
 const f=p.frameLocator('.tee-sheet');await f.locator('#code').waitFor();await p.screenshot({path:`/tmp/ts-${w}-lock.png`});assert.equal(await f.locator('#main').isVisible(),false);await f.locator('#code').fill('604');await f.getByRole('button',{name:'Open'}).tap();await f.getByText(/code isn.t right/).waitFor();assert.equal(await f.locator('#main').isVisible(),false)
 await f.locator('#code').fill('603');await f.getByRole('button',{name:'Open'}).tap();await f.locator('#main').waitFor();await p.waitForTimeout(200);await p.screenshot({path:`/tmp/ts-${w}-open.png`});const was=await f.locator('#fg').innerText();await f.locator('[data-k=gap][data-by="1"]').tap();assert.notEqual(await f.locator('#fg').innerText(),was)
 await f.locator('#close').tap();await p.locator('.tee-sheet').waitFor({state:'detached'});assert.ok(await p.locator('.home-btn',{hasText:'2028'}).isVisible());await p.locator('.home-btn',{hasText:'Tee sheet simulator'}).tap();await f.locator('#main').waitFor();assert.equal(await f.locator('#code').isVisible(),false,'the code is asked once per phone')
 assert.deepEqual(errors,[]);await c.close();console.log('ok',w)}console.log('teesheet-ui ok')}finally{await browser.close();await new Promise(r=>server.httpServer.close(r))}
