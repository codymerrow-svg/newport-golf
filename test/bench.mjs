import fs from 'node:fs'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
const E=createRequire(import.meta.url)('../build-test/src/engine/engine.js')
const rows=file=>fs.readFileSync('test/'+file+'.csv','utf8').trim().split(/\r?\n/).slice(1).map(row=>row.split(','))
const ref=new Map(rows('reference').map(([id,carry,,,side])=>[id,[+carry,+side]]))
const launches=rows('launches')
assert.equal(new Set(launches.map(row=>row[0])).size,15)
assert.equal(ref.size,15)
console.log('shot,game_carry,reference_carry,game_wind_delta,reference_wind_delta,game_side,reference_side')
for(const [id,,,,,,temp,,speed,angle] of launches){
 const club=id.split('_')[0], c=E.DEFAULT_CLUBS.find(x=>x.id===club)
 const rad=angle*Math.PI/180
 // Isolate the stock carry and wind terms without terrain, dispersion or player bias.
 const base=c.carry*E.tempK(+temp)
 const carry=base*E.windK(speed*Math.cos(rad),c.apex)
 const side=speed*Math.sin(rad)*.0044*(.75+.25*c.apex/30)*carry
 const [yards,drift]=ref.get(id)
 const values=[carry,yards,carry-base,yards-ref.get(club+'_calm')[0],side,drift]
 assert.ok(values.every(Number.isFinite))
 console.log([id,...values.map(x=>x.toFixed(2))].join(','))
}
