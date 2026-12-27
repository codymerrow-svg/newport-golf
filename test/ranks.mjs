// Leaderboard places: ties count over everyone, not just the five on screen. Old "PGA Tour" rounds keep their black tees.
import {build} from 'esbuild'
import assert from 'node:assert/strict'
await build({stdin:{contents:"export {rankEntries,cutoffDateKey} from './src/leaderboard';export {playerKey} from './src/feats';export {teesText} from './src/scorecard'",resolveDir:'.'},bundle:true,platform:'node',format:'esm',outfile:'/tmp/ranks.mjs',logLevel:'error'});globalThis.localStorage={getItem:()=>null,setItem(){},removeItem(){}};const R=await import('/tmp/ranks.mjs')
const l=(a,h,n)=>R.rankEntries(a,x=>x,h,n).map(x=>x.label);assert.deepEqual(l([-3,-1,2,2,5,5,5],false,5),['1','2','T3','T3','T5']);assert.deepEqual(l([10,30,30],true),['T1','T1','3']);assert.deepEqual(l([]),[])
assert.equal(R.cutoffDateKey(30,new Date(2026,11,27,22)),'2026-11-27');assert.equal(R.playerKey({name:' Sam '}),R.playerKey({name:'sam'}))
for(const n of ['PGA Tour · Ty','Pro Tour · Ty'])assert.equal(R.teesText(n,1),'Black tees');assert.equal(R.teesText('18 holes',1),'White tees');console.log('ranks ok')
