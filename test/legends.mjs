// The 25 legend coins: each feat is counted from the card it happened on, kept through saving, and never given early.
import {buildSync} from 'esbuild';import {createRequire} from 'node:module';import assert from 'node:assert/strict'
buildSync({stdin:{contents:"export * from './src/road/rules';export {LEGENDS,legendSVG} from './src/legends'",resolveDir:process.cwd()},bundle:true,platform:'node',format:'cjs',outfile:'/tmp/lg.cjs',logLevel:'error',loader:{'.css':'empty'}})
const F=createRequire(import.meta.url)('/tmp/lg.cjs');assert.equal(F.LEGENDS.length,25);assert.equal(F.MAJORS.length,4);assert.equal(new Set(F.LEGENDS.map(x=>x[0])).size,25);for(let i=0;i<25;i++)assert(F.legendSVG(i).startsWith('<svg')&&!/undefined|NaN/.test(F.legendSVG(i)),'art '+i)
const pars=[4,4,3,5,4,4,3,4,5,4,4,3,5,4,4,3,4,5],card=(d,x={})=>pars.map((p,i)=>({score:Math.max(1,p+(d[i]??0)),putts:2,fir:true,gir:true,...(x[i]??x.all??{})})),legends=r=>F.roadCoins(r).filter(k=>k>=25).map(k=>F.LEGENDS[k-25][0])
// play a real career forward to the tour with par rounds, then try things
const go=(r,n)=>{for(let k=0;k<n;k++){const e=F.nextEvent(r);if(!e)return r;const len=e.nat?18:e.layout==='tryout'?3:e.layout==='all'?18:9,ps=pars.slice(0,len),h=card(e.stage==='tour'?[]:pars.map(()=>e.nat?-9:-1)).slice(0,len);const q=F.finish(r,e,h,ps,'2026-12-30');assert(e.nat||q.results.length===r.results.length+1,'finished '+e.id);r=q;if(F.offers(r).length)r=F.sign(r,F.offers(r)[0].key);if(F.portalOpen(r))r=F.stayPut(r);if(F.crossroads(r))r=F.turnPro(r)}return r}
let r=F.newRoad('A',0,5);r=go(r,5);for(let k=0;k<90&&F.nextEvent(r)?.stage!=='tour';k++)r=go(r,1);assert.equal(F.nextEvent(r)?.stage,'tour');r={...r,feats:{got:[],run:0,rival:0,tight:0,maj:[]}};console.log('start',legends(r))
const at=id=>{let q=r;for(let k=0;k<20&&F.nextEvent(q)&&F.nextEvent(q).id!==id;k++)q=go(q,1);assert.equal(F.nextEvent(q).id,id);return q},play=(q,h)=>F.finish(q,F.nextEvent(q),h,pars,'2026-12-30')
const big=F.MAJORS[1],m={...at(big),feats:{got:[],run:0,rival:0,tight:0,maj:[]}},win=pars.map(()=>-1),W=play(m,card(win));assert.equal(W.results.at(-1).place,1);for(const n of ['Ice Veins','Diamond Skull','The Machine','King Cobra','Lionheart','Eruption'])assert(legends(W).includes(n),n+' '+legends(W));assert(!legends(W).includes('Kraken')&&!legends(W).includes('Event Horizon')&&!legends(W).includes('Samurai'))
const K=play(m,card(win.map((x,i)=>i===4?2:-1)));assert(legends(K).includes('Kraken'));assert(!legends(K).includes('Diamond Skull'))
const A=play(m,card([,,-2]));assert(legends(A).includes('Event Horizon'),'ace');assert(!legends(A).includes('The GOAT'))
assert(legends(play(m,card([-2,-2,,-2]))).includes('Storm God'));assert(!legends(play(m,card([-2,-2]))).includes('Storm God'))
assert(!legends(play(m,card(win,{0:{putts:3}}))).includes('Ice Veins'));assert(legends(play(m,card(win,{all:{putts:1}}))).includes('Black Widow'))
assert(legends(play(m,card(win.map((x,i)=>i===17?-2:-1)))).includes('Silverback'))
// streaks run across events and start over after a loss
let s=at('t1');for(let k=0;k<5;k++)s=play(s,card(win));assert(legends(s).includes('The Reaper'));let u=at('t1');for(let k=0;k<4;k++)u=play(u,card(win));u=play(u,card(pars.map(()=>1)));u=play(u,card(win));assert(!legends(u).includes('The Reaper'));assert.equal(F.featsOf(u).run,1)
// all four in one season, and in a career
let g=at('t1');while(F.nextEvent(g)?.stage==='tour'&&g.results.filter(x=>x.ev[0]==='t'&&F.MAJORS.includes(x.ev)).length<4)g=play(g,card(win));for(const n of ['Grand Slam','Supernova','Samurai'])assert(legends(g).includes(n),n)
// kept through saving, and nonsense in a save is dropped
const c=F.cleanRoad(JSON.parse(JSON.stringify(g)));assert.deepEqual(F.roadCoins(c),F.roadCoins(g));assert.deepEqual(F.cleanRoad({...JSON.parse(JSON.stringify(r)),feats:{got:[1,99,'x',1],run:-4,maj:['zz']}}).feats,{got:[1],run:0,rival:0,tight:0,maj:[]})
const old=JSON.parse(JSON.stringify(g));delete old.feats;assert(F.featsOf(old).run>=4,'careers from before are picked up');console.log('legends ok',legends(g).join(', '))
