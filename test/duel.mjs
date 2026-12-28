// Rounds with friends: turn order, scoring for all three games, saving, and refusing damaged data.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {build} from 'esbuild'
import {createRequire} from 'node:module'
await build({stdin:{contents:"export * from './src/duel';export * from './src/duelnet';export * from './src/game';export * from './src/weather';export * from './src/resume';export {initEngine,mulberry,setRng,getGeos,DEFAULT_CLUBS,GOLFER0} from './src/engine/engine'",resolveDir:'.'},bundle:true,platform:'node',format:'cjs',outfile:'/tmp/duel-test.cjs',logLevel:'error'})
const F=createRequire(import.meta.url)('/tmp/duel-test.cjs');F.initEngine(JSON.parse(fs.readFileSync('public/course.json','utf8')));F.setRng(F.mulberry(3))
const geos=F.getGeos(),mk=(k,n,game,by,i=0)=>F.newDuel({id:(i%2?'h2h-':'pass-')+'t'+i,game,seed:1234567+i*999,course:'',back:false,by,players:Array.from({length:k},(_,j)=>F.newPlayer('P'+j,j%3,(j+1)%4,0,n))})
// Scores fed straight in: known results.
const set=(d,rows)=>({...d,players:d.players.map((p,i)=>({...p,holes:p.holes.map((h,k)=>({...h,score:rows[i][k]??null}))}))}),par4=Array(9).fill(4)
{let t=F.tally(set(mk(2,9,'match','hole'),[[3,3,3,3,3],[4,4,4,4,4]]),par4);assert.equal(t.line,'P0 wins 5&4');assert(t.over)
 t=F.tally(set(mk(2,9,'match','hole'),[[4,4,5],[4,4,4]]),par4);assert.equal(t.line,'P1 1 up');assert(!t.over);t=F.tally(set(mk(2,9,'match','hole'),[Array(9).fill(4),Array(9).fill(4)]),par4);assert.equal(t.line,'Match halved');assert.deepEqual(t.winners,[0,1])
 t=F.tally(set(mk(3,9,'skins','hole'),[[4,4,3],[4,4,4],[5,5,5]]),par4);assert.deepEqual(t.skins,[3,0,0]);assert.equal(F.holeLine(set(mk(3,9,'skins','hole'),[[4,4,3],[4,4,4],[5,5,5]]),t,2),'P0 takes 3 skins')
 t=F.tally(set(mk(3,9,'stroke','hole'),[Array(9).fill(4),[...Array(8).fill(4),3],Array(9).fill(5)]),par4);assert.equal(t.line,'P1 wins by 1');assert.deepEqual(t.winners,[1])
 t=F.tally(set(mk(3,9,'stroke','hole'),[[4,3],[4],[4]]),par4);assert.equal(t.line,'All tied','an unfinished hole never counts')}
// Whole rounds, really played, in every shape.
let i=0,shots=0
for(const [k,n,game,by] of [[2,9,'stroke','hole'],[2,9,'match','shot'],[3,9,'skins','shot'],[4,9,'stroke','shot'],[4,18,'skins','hole'],[2,18,'match','hole'],[2,18,'stroke','shot']]){let d=mk(k,n,game,by,i++),pars=geos.slice(0,n).map(g=>g.hole.par),guard=0
 while(!d.done){assert(guard++<2000);const g=geos[d.hole],p=d.players[d.turn],h=F.holeCtx(d.hole,p.tee,F.duelPin(d,d.hole,g.hole.pins.length)),c=F.conditionsFor(g,d.seed,d.hole,false,'simulated'),b=p.ball??F.freshBall(h),D=F.DIFFS[p.diff]
  if(by==='shot'){const on=d.players.map((q,j)=>j).filter(j=>d.players[j].holes[d.hole].score===null);if(on.some(j=>!d.players[j].ball))assert(!p.ball,'everyone tees off first');else{const dd=j=>Math.hypot(d.players[j].ball.pos[0]-h.cup[0],d.players[j].ball.pos[1]-h.cup[1]);assert(on.every(j=>dd(j)<=dd(d.turn)+1e-3),'farthest plays')}}
  const o=F.takeShot({h,ball:b,clubs:F.DEFAULT_CLUBS,s:F.autoSetup(h,b,F.DEFAULT_CLUBS,c.wind,D,b.strokes>0),shape:'Straight',boost:false,wind:c.wind,diff:D,gimme:p.diff<2,golfer:F.GOLFER0,awardHoleXp:false}),was=d.turn,wasHole=d.hole;shots++
  const x=F.afterShot(d,{r:o.r,text:o.chip,ball:o.ball,rec:o.holeRec??null},h.cup,pars);if(by==='hole'&&!o.holeRec)assert.equal(x.d.turn,was,'keeps the phone until the hole is done');assert.equal(x.holeOver,x.d.done||x.d.hole!==wasHole)
  const j=F.packDuel(x.d),back=F.readDuel(JSON.parse(j));assert(back,'survives the trip');assert(j.length<59000,String(j.length));assert.equal(back.n,x.d.n);d=back}
 const t=F.tally(d,pars);assert(t.over&&t.winners.length);assert(d.players.every(p=>new Set(p.holes.slice(0,t.holes.length).map(h=>h.score===null)).size<2));assert(F.shareLine(d,t,pars,'Newport').length<260)}
// Same seed, same pins and wind on any phone
assert.deepEqual(F.conditionsFor(geos[3],55,3,false,'simulated'),F.conditionsFor(geos[3],55,3,false,'simulated'))
// Damage is refused whole
const good=mk(2,9,'match','shot',1);assert(F.readDuel(good));for(const [k,v] of Object.entries({v:2,id:'x',game:'poker',seed:-1,course:'../x',back:1,by:'x',players:[],hole:9,turn:2,order:[0,0],pass:-1,n:1.5,shots:[{}],done:'no',code:'abc',seat:4}))assert.equal(F.readDuel({...good,[k]:v}),null,k)
assert.equal(F.readDuel({...good,players:[{...good.players[0],name:'x'.repeat(15)},good.players[1]]}),null);assert.equal(F.readDuel(null),null);assert.equal(F.readDuel({...good,players:[{...good.players[0],ball:{pos:['a',1]}},good.players[1]]}),null)
// Codes
for(let k=0;k<500;k++){const c=F.newCode();assert(F.okCode(c),c);assert.equal(F.cleanCode(F.showCode(c).toLowerCase()),c);assert.equal(F.cleanCode('https://codymerrow-svg.github.io/newport-golf/#play='+c),c)}
console.log('duel ok',shots,'shots')
