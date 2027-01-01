// The big announcer bank: every line fits, matches what happened, and doesn't repeat.
import {build} from 'esbuild'
import assert from 'node:assert/strict'
await build({stdin:{contents:"export * from './src/booth';export {default as data} from './src/booth-bank.json';export {default as weekly} from './src/booth-weekly.json';export {mulberry} from './src/engine/engine'",resolveDir:'.'},bundle:true,platform:'node',format:'esm',outfile:'/tmp/booth-test.mjs',logLevel:'error'})
const M=await import('file:///tmp/booth-test.mjs'),{bank,rare}=M.data,norm=s=>s.toLowerCase().replace(/[^a-z0-9]/g,''),lines=new Map
for(const [e,[heads,...v]] of Object.entries(bank)){assert.equal(v.length,5,e);v.forEach((t,i)=>{for(const h of heads)for(const x of t){const s=h+' '+x;assert(s.length<=80&&!/undefined|null|NaN|[<>{}]/.test(s),s);assert(!lines.has(norm(s)),'twice: '+s);lines.set(norm(s),[e,M.VOICES[i]])}})}
for(const [e,v,s] of rare){assert(bank[e]&&M.VOICES.includes(v)&&s.length<=80,s);lines.set(norm(s),[e,v])}
let wk=0;for(const [e,v] of Object.entries(M.weekly)){assert(bank[e]&&v.length===5,e);v.forEach((t,i)=>{assert(t.length>=7,e);for(const s of t){assert(s.length<=40&&!/[<>{}]/.test(s),s);assert(!lines.has(norm(s)),'twice: '+s);lines.set(norm(s),[e,M.VOICES[i]]);wk++}})}assert.equal(wk,1000)
assert(lines.size>=11900)
const base={tee:false,putt:false,holed:false,gimme:false,picked:false,score:3,par:4,lie:'green',penalty:0,ob:false,toCupFt:20,total:150,clipped:false,last:false,roundToPar:0,at:'Away'}
const cases={ace:{holed:true,score:1,par:3},pickup:{holed:true,picked:true,score:10},albatross:{holed:true,score:2,par:5},off:{holed:true},eagle:{holed:true,putt:true,score:2},birdie:{holed:true,putt:true},par:{holed:true,putt:true,score:4},bogey:{holed:true,putt:true,score:5},big:{holed:true,putt:true,score:6},ob:{penalty:1,ob:true,lie:'fairway'},water:{penalty:1,lie:'rough'},branch:{clipped:true,lie:'rough'},lip:{putt:true,toCupFt:1.4},tester:{putt:true,toCupFt:4},longputt:{putt:true,toCupFt:24},tight:{toCupFt:5},look:{toCupFt:19},lag:{toCupFt:20},sand:{lie:'sand'},woods:{lie:'trees'},fringe:{lie:'fringe'},bomb:{tee:true,lie:'fairway',total:260},drive:{tee:true,lie:'fairway',total:240},lay:{lie:'fairway'},roughtee:{tee:true,lie:'rough'},rough:{lie:'rough'}}
assert.deepEqual(Object.keys(cases).sort(),Object.keys(bank).sort())
for(const c of [{holed:true,gimme:true},{holed:true,score:1,par:5},{lie:'nowhere'}])assert.equal(M.eventFor({...base,...c}),c.score===1?'ace':null)
const r=M.mulberry(8),say=M.createBooth(r),last=[],tones={};for(let k=0;k<60000;k++){const e=Object.keys(cases)[Math.floor(r()*26)],s=say({...base,...cases[e]}),hit=lines.get(norm(s));assert.equal(hit?.[0],e,s);assert(!last.includes(s),'repeat '+s);assert(!rare.some(x=>x[2]===s),'Newport line away');last.push(s);if(last.length>40)last.shift();tones[hit[1]]=(tones[hit[1]]||0)+1}
for(const v of M.VOICES)assert(tones[v]>10000,v)
// Same result over and over (the hardest case for repeats)
{const s=M.createBooth(r);let p=[];for(let k=0;k<2000;k++){const x=s({...base,...cases.par});assert(!p.slice(-12).includes(x),x);p.push(x)}}
// Newport specials: once each, remembered; broken storage is fine
{let mem='[]';const st={getItem:()=>mem,setItem:(_,x)=>mem=x},seen=[];for(let k=0;k<40;k++){const s=M.createBooth(r,st);for(let i=0;i<300;i++){const e=Object.keys(cases)[i%26],x=s({...base,...cases[e],at:undefined});if(rare.some(y=>y[2]===x))seen.push(x)}}assert.equal(new Set(seen).size,seen.length);assert(seen.length>=24,String(seen.length));M.createBooth(r,{getItem:()=>'{bad',setItem(){throw 1}})({...base,...cases.par,at:undefined})}
console.log('booth ok',lines.size,'lines',tones)
