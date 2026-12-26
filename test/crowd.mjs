// The stadium pulse: claims match the board, tap-ins stay quiet, and the loud moments stay rare.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {build} from 'esbuild'
import {createRequire} from 'node:module'
await build({stdin:{contents:"export * from './src/crowd';export * from './src/tourfield';export {newTag,majorBoard} from './src/major';export {invite,inviteId,inviteState} from './src/invitational';export * from './src/engine/engine'",resolveDir:'.'},bundle:true,platform:'node',format:'cjs',outfile:'/tmp/crowd.cjs',logLevel:'error'})
globalThis.localStorage={getItem:()=>null,setItem(){},removeItem(){}}
const F=createRequire(import.meta.url)('/tmp/crowd.cjs');F.initEngine(JSON.parse(fs.readFileSync('public/course.json','utf8')));F.addAway(JSON.parse(fs.readFileSync('public/away/rosinwood.json','utf8')))
const S=(back,even,left,last=true)=>({back,even,left,last}),putt=(feet,strokes,par=4)=>({putt:true,tee:false,feet,strokes,par}),m=F.moment
assert.deepEqual(m(S(0,0,1),putt(20,2)),{level:3,why:'Putt to win'});assert.deepEqual(m(S(1,1,1),putt(9,2)),{level:3,why:'Putt to tie the lead'});assert.deepEqual(m(S(-9,-9,1),putt(9,3)),{level:1,why:'Putt to win by 9'});assert.equal(m(S(0,-1,1),putt(1,3)).why,'Putt to win','even a tap-in counts when it wins')
assert.equal(m(S(0,0,8),putt(1,2)).level,0);assert.equal(m(S(12,12,8),putt(10,3)).level,0);assert.equal(m(S(12,12,8),putt(10,5)).level,0);assert.equal(m(S(99,0,18),{putt:false,tee:true,feet:1200,strokes:0,par:4}).level,0)
assert(m(S(15,15,9),putt(10,2,5)).level>=1,'an eagle putt always gets noise');assert.match(m(S(2,2,1),{putt:false,tee:true,feet:1300,strokes:0,par:4}).why,/2 back on the last/);assert.notEqual(m(S(0,0,1,false),putt(10,2)).level,3,'no winner before Sunday')
const R=(l,x)=>F.reaction(l,{holed:false,toPar:0,score:4,putt:false,lie:'fairway',feet:300,penalty:0,...x});assert.deepEqual(R(3,{holed:true,putt:true,won:true}),{kind:'roar',big:3});assert.equal(R(0,{holed:true,putt:true,toPar:0}).kind,null);assert.equal(R(0,{holed:true,putt:true,toPar:-1}).kind,'roar');assert.equal(R(2,{putt:true,lie:'green',feet:2}).kind,'groan');assert.equal(R(0,{penalty:1}).kind,'groan');assert.equal(R(0,{}).kind,null)
// Whole events, at four skill levels: how often is each level heard, and is every claim true?
const r=F.mulberry(5),run=(name,pars,stakes,card)=>{for(const skill of [.05,.2,.35]){const n=[0,0,0,0];let shots=0,rounds=0;for(let k=0;k<60;k++){const holes=pars.map(()=>({score:null}));rounds++;const ev=stakes(k);for(let i=0;i<18;i++){const p=pars[i],par=holes.map((h,j)=>j===i?{score:p}:h),st=ev(holes,par),u=r(),sc=p+(u<skill?-1:u<.8?0:1)-(p===5&&r()<skill*.3?1:0),pu=r()<.3?1:2
 for(let q=0;q<sc;q++){const on=q>=sc-pu,look={putt:on,tee:q===0,feet:on?(q===sc-1?(pu===2?1+r()*4:3+r()*18):8+r()*40):p*400*(1-q/(sc-pu))*.9,strokes:q,par:p},x=m(st,look);n[x.level]++;shots++;if(x.why)assert(!/undefined|NaN/.test(x.why)&&x.why.length<=32,x.why)
  if(/to win|to tie the lead|to lead/.test(x.why)&&x.level){const made=holes.map((h,j)=>j===i?{score:q+1}:h),b=ev(made,made),gap=b.back;assert(/tie/.test(x.why)?gap===0:gap<0,`${x.why} but ${gap} after hole ${i+1}`)}}
 holes[i]={score:sc}}}
 console.log(name,'birdies',skill,'per round:',n.map(v=>(v/rounds).toFixed(1)).join(' '));if(skill<=.2)assert((n[2]+n[3])/rounds<14,'too loud too often');if(skill===.35)assert(n[3]/rounds>.2,'never gets loud')}}
F.setCourseMode('tiger');const tp=F.getGeos().map(g=>g.hole.par);run('tour',tp,k=>(h,p)=>F.tourStakes(F.tourBoard('tour-1-x'+k,1,1,h,tp),F.tourBoard('tour-1-x'+k,1,1,p,tp)))
F.setCourseMode('regular');const ap=F.awayGeos('rosinwood').map(g=>g.hole.par);run('final round',ap,k=>{const s={tag:F.newTag(1,1,900+k),cards:[1,2,3].map(()=>ap.map((x,i)=>x-(i%5===0?1:0)))};return (h,p)=>F.majorStakes(F.majorBoard(s,{round:3,holes:h}),F.majorBoard(s,{round:3,holes:p}))})
{F.setCourseMode('regular');const dp=F.dayGeos().map(g=>g.hole.par),cp=dp.reduce((a,b)=>a+b);for(const [kind,ids] of [['stroke',[0,3,5]],['scramble',[50,52,53]]]){const v=F.invite(F.inviteId(ids,18,1,kind)+'x'),lay=dp.map((par,i)=>({n:i+1,par}));assert(v);run('invitational '+kind,dp,k=>(h,p)=>F.inviteStakes(F.inviteState(v,k+1,h,lay,cp),F.inviteState(v,k+1,p,lay,cp),18))}}
console.log('crowd ok');process.exit(0)
