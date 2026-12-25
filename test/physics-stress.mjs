import {createRequire} from 'node:module'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const E=createRequire(import.meta.url)('../build-test/src/engine/engine.js')
const random=E.mulberry(2301)
E.initEngine(JSON.parse(fs.readFileSync('public/course.json','utf8')),E.mulberry(238))
const geos=E.dayGeos(), clubs=E.DEFAULT_CLUBS.filter(c=>c.id!=='P')
const count=Number(process.argv[2]||100000)
let checks=0, penalties=0
const start=performance.now()
for(let i=0;i<count;i++){
 const g=geos[i%18], cup=g.center, tee=E.teeSpot(g,Math.floor(i/18)%3)
 const club=clubs[Math.floor(random()*clubs.length)]
 const from=i%5===0?[cup[0]+2,cup[1]+2]:tee
 const mph=random()*24, a=random()*Math.PI*2
 const w={mph,v:[mph*Math.cos(a),mph*Math.sin(a)],tempF:35+random()*60,fairwayRollMult:i%2?1.2:.75,greenFrictionMult:i%2?.9:1.1}
 const r=E.simulate(g,from,i%5===0?'green':'tee',i%5===0?E.DEFAULT_CLUBS.find(c=>c.id==='P'):club,55+45*random(),cup,w,cup,['Straight','Fade','Draw','Punch'][i%4])
 for(const p of [r.land,r.final,r.end,...r.path||[],...r.roll||[]]) assert.ok(p.every(Number.isFinite))
 assert.ok([r.total,r.carry,r.apex,r.bulge].every(Number.isFinite))
 assert.ok((r.path?.length||0)<1550 && (r.roll?.length||0)<1550)
 penalties+=r.penalty
 if(r.roll?.length)checks++
 if(i%10000===9999) console.log(i+1,Math.round(performance.now()-start))
}
console.log({count,checks,penalties,ms:performance.now()-start})
