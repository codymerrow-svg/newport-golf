// Every Play Away course, and Newport, has its own card picture in the right shape, and none is oversized.
import fs from 'node:fs';import assert from 'node:assert/strict';import {createRequire} from 'node:module';import {buildSync} from 'esbuild'
globalThis.localStorage={getItem:()=>null,setItem(){},removeItem(){}};buildSync({entryPoints:['src/away.ts'],bundle:true,format:'cjs',platform:'node',outfile:'/tmp/away-cards.cjs',logLevel:'error'});const A=createRequire(import.meta.url)('/tmp/away-cards.cjs')
const seen=new Set();for(const id of ['newport',...A.AWAY.map(c=>c.id)]){const f=`public/cards/${id}.webp`;assert(fs.existsSync(f),'no card for '+id);const b=fs.readFileSync(f);assert.equal(b.toString('latin1',12,16),'VP8 ');assert.equal(b.readUInt16LE(26)&0x3fff,1080,id);assert.equal(b.readUInt16LE(28)&0x3fff,270,id);assert(b.length<60000,id+' is '+b.length);const h=b.toString('base64');assert(!seen.has(h),id+' repeats a picture');seen.add(h)}
console.log('course cards ok',seen.size)
