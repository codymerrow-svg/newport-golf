// node scripts/newcourse/add.mjs id : puts specs/<id>.json's course in the game (list, map pin, emblem, wind bite). Safe to run again.
import fs from 'node:fs';import {fileURLToPath} from 'node:url';import path from 'node:path'
const H=path.dirname(fileURLToPath(import.meta.url)),G=path.join(H,'../..'),id=process.argv[2],s=JSON.parse(fs.readFileSync(`${H}/specs/${id}.json`,'utf8')),q=JSON.stringify,sum=a=>a.reduce((x,y)=>x+y,0)
for(const k of ['name','real','place','state','line','about','c1','c2','ink','hi','font','emblem'])if(!s[k])throw Error('the spec has no '+k)
const W=JSON.parse(fs.readFileSync(`${G}/public/away/${id}.json`,'utf8')).H // yards as packed: a tee with no pad in the photo can move a little
const lum=h=>{const c=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=.03928?v/12.92:((v+.055)/1.055)**2.4);return .2126*c[0]+.7152*c[1]+.0722*c[2]},con=(a,b)=>{const[x,y]=[lum(a),lum(b)].sort((m,n)=>n-m);return(x+.05)/(y+.05)}
if(con(s.c1,s.ink)<7||con(s.c1,s.hi)<4.5)throw Error('text is too faint on c1')
const edit=(f,fn)=>{const p=path.join(G,f),a=fs.readFileSync(p,'utf8'),b=fn(a);if(a!==b){fs.writeFileSync(p,b);console.log('edited',f)}else console.log('no change',f)}
const CR='Holes © OpenStreetMap contributors (ODbL). Elevation: USGS 3DEP. Trees: estimated from USDA NAIP canopy. Some tee positions, estimated tee pads, and all daily pin positions are estimated. Photo: USDA NAIP.'
edit('src/away.ts',a=>{if(new RegExp(`name: ${q(s.name)}|like: ${q(s.real)}`).test(a)&&!a.includes(`{ id: "${id}"`))throw Error('that name or that real course is already in the game')
 const e=`  { id: ${q(id)}, name: ${q(s.name)}, like: ${q(s.real)}, place: ${q(s.place)}, line: ${q(s.line)}, holes: 18, par: ${sum(W.map(h=>h.par))}, yards: [${[0,1,2].map(t=>sum(W.map(h=>h.yd[t])))}], c1: ${q(s.c1)}, c2: ${q(s.c2)}, ink: ${q(s.ink)}, hi: ${q(s.hi)}, font: ${q(s.font)},\n    about: ${q(s.about)}, credit: ${q(CR)}, short: "© OpenStreetMap contributors · USGS 3DEP · USDA NAIP" },\n`
 const old=new RegExp(`  \\{ id: "${id}"[^\\n]*\\n[^\\n]*\\n`);if(old.test(a))a=a.replace(old,()=>e);else{const i=a.indexOf('\n  { id: "coosridge"'),j=a.indexOf('\n];',i);if(i<0||j<0)throw Error('course list not found');a=a.slice(0,j+1)+e+a.slice(j+1)}
 a=a.replace(new RegExp(` ${id}: [.\\d]+,`),'');return s.bite?a.replace('const BITE: Record<string, number> = {',m=>`${m} ${id}: ${s.bite},`):a})
edit('src/places.ts',a=>a.replace(new RegExp(` ${id}: \\[[^\\]]*\\],`),'').replace(' patchwork: [',` ${id}: [${s.lat}, ${s.lon}, ${q(s.state)}], patchwork: [`));if(!fs.readFileSync('src/places.ts','utf8').includes(` ${id}: [`))throw Error('the map pin was not added to src/places.ts')
edit('src/Emblems.tsx',a=>{a=a.replace(new RegExp(`  ${id}: [^\\n]*\\n`),'');return a.replace('  coosridge: ',()=>`  ${id}: ${s.emblem},\n  coosridge: `)})
if(s.ground)edit('src/landscape-draw.ts',a=>a.includes(`${id} `)||a.includes(` ${id}"`)?a:a.replace(new RegExp(`"([^"]*)"(\\.split\\(" "\\)\\.map\\(\\(k\\) => \\[k, "${s.ground}"\\])`),`"$1 ${id}"$2`)) // "coast" or "desert"; woods and parkland need nothing
