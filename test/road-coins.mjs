import {buildSync} from 'esbuild';import {createRequire} from 'node:module';import assert from 'node:assert/strict'
buildSync({stdin:{contents:"export * from './src/road/rules'",resolveDir:process.cwd()},bundle:true,platform:'node',format:'cjs',outfile:'/tmp/rc.cjs',logLevel:'error'})
const F=createRequire(import.meta.url)('/tmp/rc.cjs')
let r=F.newRoad('A',0,5);assert.deepEqual(F.roadCoins(r),[]);const R=(ev,place,x={})=>({ev,toPar:0,place,of:24,pts:1,date:'2026-12-29',...x})
r={...r,results:F.HIGH_SCHOOL.map(e=>R(e.id,1,{gap:1,goal:true,toPar:-6}))};console.log(F.roadCoins(r))
const all={...r,past:{seasons:9,kept:4,backs:0,no1:1,best:1,rp:0,vs:[0,0],deals:2,log:[],t:{n:200,pts:0,wins:100,top5:99,beat:60,goals:50,bonus:0,under:0,low:-14,money:9e7,tour:90,majors:30,rosin:4,cups:2,sides:5,sideWins:3}}}
console.log(F.roadCoins(all).join());const f=F.newRoad('B',0,6);console.log(F.roadCoins({...f,fresh:true,fame:[{name:'A',college:'',seasons:5,wins:12,majors:2,money:3e7,hof:900}]}).join())
