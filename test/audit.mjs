import fs from 'node:fs'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import * as fc from 'fast-check'
import {tourQuality} from '../v2/quality.js'
import {path} from '../v2/camera.js'
const require=createRequire(import.meta.url)
const E={...require('../build-test/src/engine/engine.js'),...require('../build-test/src/game.js')}
E.initEngine(JSON.parse(fs.readFileSync('public/course.json')))
let n=0,diff=0,feet=0,max=0
for(const [i,g] of E.getGeos().entries())for(const ft of [3,6,12,24])for(const [x,y] of [[0,1],[1,0],[-1,0],[0,-1]]){
const p=[g.center[0]+x*ft/3,g.center[1]+y*ft/3];if(!E.inPoly(p,g.green))continue
const h={...E.holeCtx(i,1,0),cup:g.center}, ball={...E.freshBall(h),lie:'green',pos:p,strokes:2}
for(const mult of [.92,1.1]){
const auto=E.autoSetup(h,ball,E.DEFAULT_CLUBS,{v:[0,0],mph:0,tempF:70,greenFrictionMult:mult},'Amateur',false)
if(E.DEFAULT_CLUBS[auto.clubIdx].id!=='P') continue
const aim=E.readPutt(g,p,g.center,E.PUTT_CAP.Amateur,mult),delta=E.dist(aim,auto.aim)*3
n++;if(delta>.01)diff++;if(Math.max(1,Math.round(E.dist(aim,p)*3))!==auto.puttFt)feet++;max=Math.max(max,delta)
}}

console.log({n,diff,feet,max})
assert.ok(n>500)
assert.equal(diff+feet,0)
fc.assert(fc.property(fc.integer({min:-20,max:19}),fc.integer({min:5,max:45}),
 (wind,height)=>E.windK(wind,height)<=E.windK(wind+1,height)),{seed:42,numRuns:10000})
let now=0
const sample=tourQuality()
function frames(count,dt){
 let cap
 while(count--)cap=sample(now+=dt)
 return cap
}
sample(now)
assert.equal(frames(24,16),2)
frames(1,140)
assert.equal(frames(11,16),2)
frames(7,50)
sample(now+=50,true)
assert.equal(frames(6,50),2)
assert.equal(frames(7,50),1.5)
assert.equal(frames(12,50),1)
assert.equal(frames(12,16),1)
assert.equal(tourQuality()(0),2)
for(let hole=1;hole<=18;hole++){
 const camera=path([[0,0],[hole,100],[0,300]],hole)
 for(const [time,expected] of [[0,2.18],[.72,1.53],[1,1]]){
  assert.ok(Math.abs(camera(time).zoom-expected)<.001)
 }
}
console.log('PASS wind, quality and zoom')
