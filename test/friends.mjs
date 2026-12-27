// Friend notes are private and can't be faked.
import {build} from 'esbuild'
import assert from 'node:assert/strict'
await build({entryPoints:['src/friends.ts'],bundle:true,platform:'node',format:'esm',outfile:'/tmp/friends.mjs',logLevel:'error'});globalThis.localStorage={getItem:()=>null,setItem(){},removeItem(){}};const F=await import('/tmp/friends.mjs?'+Date.now())
const mk=async()=>{const k=await crypto.subtle.generateKey({name:'ECDH',namedCurve:'P-256'},true,['deriveKey']);return{priv:await crypto.subtle.exportKey('jwk',k.privateKey),pub:await crypto.subtle.exportKey('jwk',k.publicKey)}},[sam,riley,eve]=await Promise.all([mk(),mk(),mk()]),book={sam:sam.pub,riley:riley.pub,eve:eve.pub},keyOf=async k=>book[k]??null,card='a'.repeat(64),note={t:'ask',name:'Sam',card}
const s=await F.seal({key:'sam',priv:sam.priv},riley.pub,note);assert.deepEqual(await F.unseal(riley.priv,s,keyOf),{from:'sam',note});assert.equal(await F.unseal(eve.priv,s,keyOf),null,'only Riley can open it')
assert.equal(await F.unseal(riley.priv,await F.seal({key:'sam',priv:eve.priv},riley.pub,note),keyOf),null,'Eve cannot sign as Sam');assert.equal(await F.unseal(riley.priv,await F.seal({key:'eve',priv:eve.priv},riley.pub,note),keyOf),null,'nor show up under his name')
for(const bad of ['','x','a.b.c.d',s.slice(0,-6)+'AAAAAA'])assert.equal(await F.unseal(riley.priv,bad,keyOf),null);assert.ok(s.length<2000)
assert.deepEqual([1,30,300,2000,9000].map(m=>F.seenText(1e12-m*6e4,1e12)),['Playing now','Active 30 min ago','Active 5 hr ago','Active yesterday','Active 6 days ago']);console.log('friends ok')
