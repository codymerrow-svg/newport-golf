// Skins, Nassau, Stableford, shot reasons, announcer, caddie habits and hole stats.
import assert from 'node:assert/strict'
import {build} from 'esbuild'
globalThis.localStorage={d:{},getItem(k){return this.d[k]??null},setItem(k,v){this.d[k]=v}}
await build({stdin:{contents:"export * from './src/versus';export * from './src/why';export * from './src/announcer';export * from './src/misses';export * from './src/holestats';export * from './src/field';export {EVENTS} from './src/season';export {DEFAULT_CLUBS,initEngine,mulberry,setRng,simulate,dayGeos} from './src/engine/engine'",resolveDir:'.'},bundle:true,platform:'node',format:'esm',outfile:'/tmp/games-test.mjs',logLevel:'error'})
const M=await import('/tmp/games-test.mjs?'+Date.now()),fs=await import('node:fs');M.initEngine(JSON.parse(fs.readFileSync('public/course.json','utf8')))
const pars=[5,4,4,3,4,4,3,4,4,5,3,4,4,4,4,3,4,5],lay=n=>pars.slice(0,n).map((par,i)=>({n:i+1,par})),H=a=>a.map(score=>({score}))
// Stableford
assert.deepEqual([-3,-2,-1,0,1,2,5].map(d=>M.pointsFor(4+d,4)),[5,4,3,2,1,0,0])
{const v=M.versus('points-0-x'),lv=lay(9);assert.equal(v.holes,9);let s=M.versusState(v,1,H(pars.slice(0,9)),lv);assert(s.done&&s.halved&&!s.won&&/18 points/.test(s.line));s=M.versusState(v,1,H([4,...pars.slice(1,9)]),lv);assert(s.won);s=M.versusState(v,1,H([5,4,...Array(7).fill(null)]),lv);assert.equal(s.line,'4 points · on pace');assert(!s.done);assert.equal(M.versusState(v,1,H(Array(9).fill(null)),lv).line,'0 points · 18 to beat')}
// Skins: every skin is accounted for, ties carry
for(let seed=0;seed<300;seed++)for(const i of [0,1]){const v=M.versus(`skins-${i}-x`),n=v.holes,r=M.mulberry(seed),sc=pars.slice(0,n).map(p=>p+Math.floor(r()*3)-1),s=M.versusState(v,seed,H(sc),lay(n));let pot=1,won={};
 s.table.rows.forEach((q,k)=>{const xs=q.cells.slice(1,5),low=Math.min(...xs),w=xs.filter(x=>x===low).length===1;if(w){const who=q.cells[5].split(' ');assert.equal(+who[1],pot);won[who[0]]=(won[who[0]]||0)+pot;pot=1}else{assert.equal(q.cells[5],'–');pot++}})
 const me=won.You||0,best=Math.max(0,...Object.entries(won).filter(([k])=>k!=='You').map(x=>x[1]));assert.equal(s.won,me>best);assert.equal(s.halved,me===best);assert(s.done);assert(s.note.every(Boolean))
 const part=M.versusState(v,seed,H(sc.map((x,k)=>k<4?x:null)),lay(n));assert.deepEqual(part.table.rows,s.table.rows.slice(0,4),'reloading never rerolls')}
// Nassau: three points, consistent with the three matches
for(let seed=0;seed<300;seed++){const v=M.versus(`nassau-${seed%4}-x`),r=M.mulberry(seed+9),sc=pars.map(p=>p+Math.floor(r()*3)-1),s=M.versusState(v,seed,H(sc),lay(18)),pts=s.matches.map(x=>x.m.up>0?1:x.m.up<0?0:.5).reduce((a,b)=>a+b);assert.equal(s.won,pts>1.5);assert.equal(s.halved,pts===1.5);assert(s.matches.every(x=>x.m.over))}
for(const id of ['skins-2-x','points-4-x','nassau-4-x','skins--x'])assert.equal(M.versus(id),null)
assert(/Front 1 up · Total 1 up/.test(M.versusState(M.versus('nassau-0-x'),5,H([2,...Array(17).fill(null)]),lay(18)).line))
// Reasons add up: sideways parts equal where the ball landed against the aim line
{const g=M.dayGeos()[0],c=M.DEFAULT_CLUBS.find(c=>c.id==='7i'),from=[0,60];let seen=new Set();for(let k=0;k<1500;k++){M.setRng(M.mulberry(k));const w=[(k%25)-12,(k%17)-8],ang=((k%7)-3)*.03,r=M.simulate(g,from,k%3?'fairway':'rough',c,100,[0,210],{mph:Math.hypot(...w),v:w,tempF:70},g.center??[0,400],'Straight',{pm:1,ang,dm:1});if(r.fx.clipped||r.penalty)continue;const f=r.fx,side=r.land[0]-from[0];assert(Math.abs(side-(f.push+f.stray*Math.cos(ang)+(f.slope+f.wind)*Math.cos(ang)))<4,`${side} vs ${JSON.stringify(f)}`);const t=M.whyShot(r,[0,400],[0,210]);assert(!/NaN|undefined/.test(t));seen.add(t.replace(/\d+/g,'#'));if(ang<-.08)assert(f.push>3)}
 assert(seen.size>12);console.log([...seen].slice(0,9))}
// Announcer: no blanks or bad words for any result
{const base={tee:false,putt:false,holed:false,gimme:false,picked:false,score:3,par:4,lie:'fairway',penalty:0,ob:false,toCupFt:20,total:150,clipped:false,last:false,roundToPar:2},r=M.mulberry(3),all=new Set()
 for(let k=0;k<6000;k++){const p=a=>a[Math.floor(r()*a.length)],x=M.callShot({...base,tee:r()<.3,putt:r()<.4,holed:r()<.3,picked:r()<.05,score:1+Math.floor(r()*9),par:p([3,4,5]),lie:p(['fairway','rough','sand','trees','green','fringe']),penalty:r()<.1?1:0,ob:r()<.5,toCupFt:p([.6,1.6,5,12,45]),total:p([90,230,280]),clipped:r()<.05,last:r()<.1,roundToPar:p([-3,0,5])},r);assert(x&&!/undefined|NaN|null/.test(x),x);assert(x.length<135,x);all.add(x)}console.log(all.size,'calls')
 assert.equal(M.callHole(7,3,148,0,0,9,()=>0),'Hole 7, par 3, 148 yards. Here we go.');{const tones=new Set();for(let k=0;k<400;k++)tones.add(M.callHole(7,3,148,0,0,9,M.mulberry(k)).slice(29));assert(tones.size>=5,'the booth changes its mood')}}
// Caddie: finds a real lean, ignores noise, corrects the other way
{const c=M.DEFAULT_CLUBS,i7=c.findIndex(x=>x.id==='7i'),shot=(side,past)=>({from:[0,0],end:[side,150+past],final:[side,150+past],putt:false,penalty:0,fx:{push:side,stray:0,carry:150,clipped:false}});let b={};const r=M.mulberry(4)
 for(let k=0;k<7;k++)b=M.noteMiss(b,'Tap',c[i7],shot(9,-8),[0,150],[0,150]);assert(/Still learning, 7 of 8/.test(M.habitText(M.habit(b,'Tap','irons'))))
 for(let k=0;k<10;k++)b=M.noteMiss(b,'Tap',c[i7],shot(9+r()*4-2,-8+r()*4-2),[0,150],[0,150]);const h=M.habit(b,'Tap','irons');assert(h.side>.04&&h.len<-.03);assert.equal(M.habitText(h),'Misses 6 yd right and 5 yd short per 100 yd')
 const a={aim:[0,150],idx:i7,power:100,text:''},f=M.adjust(a,h,c,[0,0],[0,150],'fairway');assert(f.a.aim[0]<-6,'aims left');assert(c[f.a.idx].carry*f.a.power>150*100,'more club');console.log(f.say)
 let q={};for(let k=0;k<30;k++)q=M.noteMiss(q,'Tap',c[i7],shot((r()-.5)*20,(r()-.5)*20),[0,150],[0,150]);assert.equal(M.adjust(a,M.habit(q,'Tap','irons'),c,[0,0],[0,150],'fairway'),null);assert.equal(M.habit(b,'Meter','irons').n,0)
 assert.deepEqual(['D','3W','4H','7i','PW','SW','P'].map(M.groupOf),['driver','woods','woods','irons','wedges','wedges',null])}
// Worst holes: course hole numbers are right for back nines, special courses stay out
{const hr=(s,p=2)=>({score:s,putts:p,fir:null,gir:false}),b9=pars.slice(9),R=[0,1].map(k=>({id:'back9-'+k,date:'2026-12-01',player:'',tee:1,holes:b9.map((p,i)=>hr(p+(i===2?3:0),i===2?3:2))})),x=M.holeStats([...R,{id:'tour-0-a',date:'',player:'',tee:1,holes:pars.map(p=>hr(9))},{id:'scr-0-1-2-3-a',date:'',player:'',tee:1,holes:pars.map(p=>hr(9))}])
 assert.equal(x.length,9);assert.equal(x[0].n,10);const w=M.worstHoles(x);assert.equal(w[0].n,12);assert.equal(w[0].avg,3);assert(/3\.0 putts/.test(w[0].why));assert.equal(w.length,1)}
// Retuned events: old rounds keep their medal, new rounds face the new target
{const e=M.EVENTS.find(e=>e.id==='memberguest'),rd=(date,tp)=>[{id:'ev-memberguest-a',date,player:'',tee:1,holes:pars.map((p,i)=>({score:p+(i<tp?1:0)}))}];assert.equal(M.medalFor(e,[],rd('2026-12-24',6),pars),1);assert.equal(M.medalFor(e,[],rd('2026-12-24',10),pars),3);assert.equal(M.medalFor(e,[],rd('2026-12-25',10),pars),null);assert.equal(M.medalFor(e,[],rd('2026-12-25',0),pars),3)}
console.log('games ok')
