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
for(let k=0;k<500;k++){const c=F.newCode();assert(F.okCode(c),c);assert.equal(F.cleanCode('https://codymerrow-svg.github.io/newport-golf/#play='+c),c)}
// Three-digit invites, against a pretend database
{const docs=new Map();let v=0;globalThis.fetch=async(u,o)=>{const J=(status,j)=>({ok:status<300,status,json:async()=>j});if(!o?.method){const d=docs.get(u.split('/documents/')[1]);return d?J(200,{fields:{data:{stringValue:d.data}},updateTime:d.ver}):J(404,{})}
  const x=JSON.parse(o.body).writes[0],n=x.update.name.split('/documents/')[1],cur=docs.get(n),pre=x.currentDocument;assert(/^social\/[0-9a-f]{64}$/.test(n));if(pre.exists===false?cur:cur?.ver!==pre.updateTime)return J(400,{});docs.set(n,{data:x.update.fields.data.stringValue,ver:'v'+ ++v});return J(200,{writeResults:[{updateTime:'v'+v}]})}
 for(let k=0;k<300;k++)assert(F.okPin(F.newPin()));for(const x of ['012','12','1234','abc',''])assert(!F.okPin(x),x)
 const host=async(c,name='')=>{const d={...mk(2,9,'match','shot',1),code:c,pin:'555'};d.players[1].name=name;assert.notEqual(await F.push(d,null),'moved');return d},five=()=>'555';let q=['555','556'],seq=()=>q.shift()??'557'
 assert.equal(await F.claimPin('AAAAAA',five),'555');await host('AAAAAA');assert.equal(await F.findPin('555'),'AAAAAA');assert.equal(await F.findPin('700'),null)
 assert.equal(await F.claimPin('BBBBBB',seq),'556','an open invite keeps its number');await host('BBBBBB');await assert.rejects(F.claimPin('CCCCCC',five))
 const s=await F.pull('AAAAAA');s.d.players[1].name='Dad';assert.notEqual(await F.push(s.d,s.ver),'moved');assert.equal(await F.claimPin('CCCCCC',five),'555','free once a friend joins');assert.equal(await F.findPin('555'),'CCCCCC');await host('CCCCCC')
 const now=Date.now;Date.now=()=>now()+25*3600e3;assert.equal(await F.findPin('555'),null,'a day old');assert.equal(await F.claimPin('DDDDDD',five),'555');Date.now=now
 docs.clear();const two=await Promise.all([F.claimPin('EEEEEE',(l=>()=>l.shift()??'802')(['801'])),F.claimPin('FFFFFF',(l=>()=>l.shift()??'802')(['801']))]);await 0;assert.equal(new Set(two).size,2,'two hosts at once never share: '+two)}
// Own pace: each phone keeps its own round and takes everyone else's
{const n=9,fill=(p,k,s)=>({...p,holes:p.holes.map((h,i)=>({...h,score:i<k?s:null}))}),base={...mk(3,n,'stroke','shot',1),by:'own',code:'AAAAAA'},pars=Array(n).fill(4);base.players[2].name='';
 const srv={...base,players:[fill(base.players[0],2,4),fill(base.players[1],5,5),base.players[2]]},me=F.place({...base,seat:0,players:[fill(base.players[0],3,3),base.players[1],base.players[2]]},0);assert.equal(me.hole,3);assert.equal(me.turn,0)
 const m=F.mergeOwn(me,srv,0);assert(m.ahead);assert.equal(m.d.players[0].holes[2].score,3);assert.equal(m.d.players[1].holes[4].score,5);assert.equal(m.d.seat,0);const grew=F.mergeOwn({...me,players:me.players.slice(0,2),order:[0,1]},srv,0).d;assert.equal(grew.players.length,3);assert(F.readDuel(JSON.parse(JSON.stringify(grew))),'a late friend does not break the save');const back=F.mergeOwn(m.d,{...srv,players:m.d.players},0);assert(!back.ahead,'nothing left to send')
 assert.equal(F.freeSeat(srv),2);const four={...srv,players:[...srv.players,srv.players[2]].map((p,i)=>({...p,name:'N'+i}))};assert.equal(F.freeSeat(four),-1);assert.equal(F.freeSeat({...srv,players:srv.players.slice(0,2)}),2);assert.equal(F.freeSeat({...srv,game:'match',players:srv.players.slice(0,2)}),-1)
 const hid=F.visible({...m.d,hide:true});assert(hid.players[1].holes.every(h=>h.score===null));assert.equal(hid.players[0].holes[0].score,3);const end=F.place({...m.d,hide:true,players:m.d.players.map((p,i)=>({...fill(p,9,4+i),name:'N'+i}))},0);assert(end.done);assert.equal(F.visible(end),end);assert.equal(F.tally(end,pars).line,'N0 wins by 9');assert(F.imIn(end))
 assert(!F.place({...m.d,players:m.d.players.map(p=>fill(p,9,4))},0).done,'an empty seat is still out there');assert(F.readDuel(JSON.parse(F.packDuel(m.d))))
 let d=F.place({...base,seat:1,players:base.players.map(p=>({...p,name:p.name||'Z'}))},1);const x=F.afterShot(d,{r:null,text:'',ball:null,rec:{score:4,putts:2,fir:true,gir:true}},[0,0],pars).d;assert.equal(x.turn,1);assert.equal(x.hole,1);assert.equal(x.players[0].holes[0].score,null)}
// Rematch: same seats, other player first, one new match however many tap it; and the running record
{const docs=new Map();let v=0;const mem=new Map();globalThis.localStorage={getItem:k=>mem.get(k)??null,setItem:(k,x)=>mem.set(k,x),removeItem:k=>mem.delete(k)}
 globalThis.fetch=async(u,o)=>{await new Promise(r=>setTimeout(r,Math.random()*4));const J=(status,j)=>({ok:status<300,status,json:async()=>j});if(!o?.method){const d=docs.get(u.split('/documents/')[1]);return d?J(200,{fields:{data:{stringValue:d.data}},updateTime:d.ver}):J(404,{})}const x=JSON.parse(o.body).writes[0],n=x.update.name.split('/documents/')[1],cur=docs.get(n),pre=x.currentDocument;if(pre.exists===false?cur:cur?.ver!==pre.updateTime)return J(400,{});docs.set(n,{data:x.update.fields.data.stringValue,ver:'v'+ ++v});return J(200,{writeResults:[{updateTime:'v'+v}]})}
 for(const [id,by] of [['h2h-AAAAAA','shot'],['away-claremont-stroke0-twice-h2hAAAAAA','own']]){docs.clear();const old={...mk(2,9,'match','shot',1),id,by,code:'AAAAAA',done:true,...(by==='own'?{hide:true}:{})};await F.push(old,null);const got=await Promise.all([F.rematch('AAAAAA'),F.rematch('AAAAAA'),F.rematch('AAAAAA')]);assert.equal(new Set(got.map(g=>g.d.code)).size,1,'everyone lands in one match');const d=got[0].d;assert(F.readDuel(d)&&F.duelId(d.id)&&d.id.endsWith(d.code)&&d.id!==id);assert.equal(d.turn,1);assert.equal(d.by,by);assert.equal(d.hide,old.hide);assert.deepEqual(d.players.map(p=>p.name),['P0','P1']);assert(!d.done&&d.n===0);assert.equal((await F.rematch('AAAAAA')).d.code,d.code)}
 const fin=(rows,game,seat)=>({...set(mk(rows.length,9,game,'shot',1),rows),seat}),R=(...s)=>s.map(x=>Array(9).fill(x));assert.deepEqual(F.resultsFor(fin(R(4,5),'stroke',0),par4),{P1:'w'});assert.deepEqual(F.resultsFor(fin(R(4,5),'match',1),par4),{P0:'l'});assert.deepEqual(F.resultsFor(fin(R(4,4,5),'stroke',0),par4),{P1:'t',P2:'w'})
 F.noteResult('AAAAAA',{Dad:'w'});F.noteResult('AAAAAA',{Dad:'l'});F.noteResult('BBBBBB',{dad:'w',Al:'t'});F.noteResult('CCCCCC',{Dad:'l'});assert.deepEqual(F.records()[0],{name:F.records()[0].name,w:2,l:1,t:0});assert.equal(F.recordLine({name:'Dad',w:2,l:1,t:0}),'You lead Dad 2–1');assert.equal(F.recordLine({name:'Dad',w:1,l:2,t:1}),'Dad leads you 2–1, 1 tied');assert.equal(F.recordLine({name:'Al',w:0,l:0,t:1}),'You and Al have tied once')}
console.log('duel ok',shots,'shots')
