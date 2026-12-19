import fs from 'node:fs'
const file='src/MapCanvas.tsx'
let src=fs.readFileSync(file,'utf8')
function patch(a,b){if(!src.includes(a))throw Error('MapCanvas changed: '+a);src=src.replace(a,b)}
patch('// static course layer', 'const readOn = P.showRead && P.clubs[P.s.clubIdx].id === "P" && dist(P.ball.pos,P.h.cup)<32;\n    // static course layer')
patch('const key = `','const key = `'+ '${readOn}|${dpr}|')
patch('v.s, W, H); }','v.s, W, H); if(readOn) drawRead(bx,P.h.g,X,Y); }')
fs.writeFileSync(file,"import { drawRead } from './greenRead';\n"+src)
