import assert from 'node:assert/strict';
import {build} from 'esbuild';
await build({entryPoints:['src/resume.ts'],bundle:true,platform:'node',format:'esm',outfile:'/tmp/resume-test.mjs',logLevel:'error'});
const {readCheckpoint,writeCheckpoint,RESUME_KEY,checkpointEvent,checkpointCompletedId}=await import('file:///tmp/resume-test.mjs');
const m=new Map(); const st={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};
const holes=n=>Array.from({length:n},()=>({score:null,putts:null,fir:null,gir:null}));
const base={v:1, owner:"", id:"round-demo", seed:7, mode:"day", backNine:false, tee:1,
diff:"Amateur", gimme:true, ladies:false, weatherMode:"live", seasonId:null, dailyDate:null,preEvent:null,
holeIdx:0,holes:holes(18),pin:2,
ball:{pos:[10,23],lie:"fairway",strokes:1,putts:0,holed:false,log:[],trails:[],fir:true,gir:false,sg:{ott:0,app:0,arg:0,putt:0,total:0}},
setup:{clubIdx:1,power:90,aim:[12,72],puttFt:15,manualClub:false},
cond:{wind:{v:[-5,9],mph:11,tempF:39,greenFrictionMult:1.15},mph:11,tempF:39,label:"Saved conditions",hudShort:"11 mph"}};
for(const x of [base,{...base,holes:holes(9)},{...base,backNine:true,holes:holes(9)},
{...base,mode:"glow",holes:holes(9)},{...base,mode:"frozen",holes:holes(9)},
{...base,seasonId:"weekly-2026-12-21",preEvent:{tee:2,diff:"Tour",gimme:false}},
{...base,seasonId:"twilight",preEvent:{tee:2,diff:"Tour",gimme:false}},
{...base,dailyDate:"2026-12-19",holes:holes(3),preEvent:{tee:2,diff:"Tour",gimme:false}}]){
  writeCheckpoint(st,x);
  assert.deepEqual(readCheckpoint(st,"",[]),x);
  assert.equal(readCheckpoint(st,"another profile",[]),null);
  assert.equal(readCheckpoint(st,"",[{id:checkpointCompletedId(x)}]),null);
}
const d = readCheckpoint(st,"",[]);
assert.equal(checkpointEvent(d).dateKey,"2026-12-19");
const next={...base, holeIdx:1, holes:holes(18),ball:{...base.ball,strokes:0,lie:"tee"}};
next.holes[0].score=4;
writeCheckpoint(st,next); assert.equal(readCheckpoint(st,"",[]).holeIdx,1);
writeCheckpoint(st,{...next,holeIdx:0}); assert.equal(readCheckpoint(st,"",[]),null);
st.setItem(RESUME_KEY,'broken JSON'); assert.equal(readCheckpoint(st,"",[]),null);
writeCheckpoint(st,null); assert.equal(st.getItem(RESUME_KEY),null);
console.log("Resume fixtures pass for 7 modes, preserved Daily identity, next unscored hole, completed-ID deduplication, owner isolation and malformed storage");

for(const [id,n] of [['arcade-0-t',6],['arcade-1-t',4],['arcade-2-t',6],['arcade-3-t',9],['sugar-7-t',9],['nwp28-2-t',18]]){
  writeCheckpoint(st,{...base,id,holes:holes(n)})
  assert.equal(readCheckpoint(st,"",[])?.id,id)
}
writeCheckpoint(st,{...base,id:'arcade-1-wrong',holes:holes(9)})
assert.equal(readCheckpoint(st,"",[]),null)
console.log('PASS bonus resume lengths')
for(const id of ['tour-4-invalid','tour-9-invalid','tour-0-','tour-10-invalid']){
  writeCheckpoint(st,{...base,id})
  assert.equal(readCheckpoint(st,"",[]),null,id)
}
for(let i=0;i<4;i++){
  const id='tour-'+i+'-valid'
  writeCheckpoint(st,{...base,id})
  assert.equal(readCheckpoint(st,"",[])?.id,id)
}
console.log('PASS tour checkpoint bounds')
