import fs from 'node:fs'
import {createRequire} from 'node:module'
import assert from 'node:assert/strict'
const E=createRequire(import.meta.url)('../build-test/src/engine/engine.js')
E.initEngine(JSON.parse(fs.readFileSync('public/course.json','utf8')),E.mulberry(17))
const g=E.dayGeos()[0],cup=g.center
const flat={...g,hole:{...g.hole,gk:Array(10).fill(0)}}
const offset=(x,y)=>[cup[0]+x,cup[1]+y]
const putt=(edge,pace,cap)=>E.rollPutt(flat,offset(-2,edge),offset(pace,edge),cup,1,0,cap)
for(const cap of Object.values(E.PUTT_CAP))assert.ok(putt(0,.2,cap).holed)
const fast=putt(.065,3.6,[.07,2.2])
assert.ok(!fast.holed && fast.path.some(p=>Math.abs(E.dist(p,cup)-.0714)<1e-6),'rim deflection')
assert.ok(putt(.065,.1,[.07,2.2]).holed,'dying edge')
assert.ok(!putt(0,6,[.07,2.2]).holed,'too fast')
const calm={v:[0,0],mph:0,tempF:70}
const club=id=>E.DEFAULT_CLUBS.find(c=>c.id===id)
const land=offset(0,2)
const preview=(source)=>E.rolloutInfo(flat,offset(-110,2),{center:land,apex:29,bulge:0,rx:1,source},club('PW'),'Straight',calm,cup)
assert.ok(preview('fairway').end[0]<land[0],'clean wedge checks')
const tee=E.teeSpot(g,0)
const info=(shape,w)=>E.dispersionInfo(g,tee,cup,'tee',club('D'),100,w,shape,'Amateur',false)
assert.ok(info('Fade',calm).bulge*info('Draw',calm).bulge<0)
assert.ok(E.sideWind(10,30,150)>E.sideWind(10,12,150))
assert.ok(E.windK(-10,30,150)<E.windK(-10,12,150))
console.log('PASS flat cup speed, rim, assisted cups, wedge check, shaping and wind')

// Isolate surface response using a fairway landing on the real course.
let tested=false
for(const h of E.dayGeos()){
 const start=E.teeSpot(h,0)
 for(const p of h.line){
  if(E.lieAt(h,p)!=='fairway'||E.dist(start,p)<90||E.dist(p,h.center)<45)continue
  const result=k=>E.rolloutInfo(h,start,{center:p,apex:28,bulge:0,rx:1,source:'tee'},club('D'),'Straight',{...calm,fairwayRollMult:k},h.center)
  assert.ok(E.dist(p,result(.7).end)<E.dist(p,result(1.2).end))
  tested=true;break
 }
 if(tested)break
}
assert.ok(tested)
const course=JSON.parse(fs.readFileSync('public/course.json','utf8'))
function rough(t,wet){
 const seq=[Math.exp(-t*t/2),t>0?1:.5,.5,.25,.5]
 E.initEngine(course,()=>seq.shift()??.5)
 const h=E.dayGeos()[0], from=E.teeSpot(h,0)
 return E.simulate(h,from,'rough',club('7i'),100,h.center,{...calm,roughCarryMult:wet},h.center,'Straight').carry
}
assert.ok(rough(1.6,1)>rough(1.6,.95)*1.06)
assert.ok(rough(-1.6,1)<rough(.01,1)*.9)
console.log('PASS firmness, flyer and buried lies')
