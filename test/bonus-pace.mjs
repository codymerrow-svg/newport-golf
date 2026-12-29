import fs from 'node:fs';
import assert from 'node:assert/strict';
import {build} from 'esbuild'
await build({entryPoints:['src/engine/engine.ts'],bundle:true,platform:'node',format:'esm',outfile:'/tmp/eng-bonus-pace.mjs',logLevel:'error'})
const E=await import('/tmp/eng-bonus-pace.mjs')
E.initEngine(JSON.parse(fs.readFileSync('public/course.json')));
E.setCourseMode(2);
const mode=E.getGeos()[16], day=E.dayGeos()[16];
const from=[-7.5,401.0096189432334], cup=[0,414];
for (const weather of [1, 0.93, 1.08]) {
  const normal=E.puttElevationInfo(day,from,cup,weather);
  assert.equal(E.puttElevationInfo(mode,from,cup,weather).inches,normal.inches);
  assert.deepEqual(E.puttElevationInfo(mode,from,cup,weather),E.puttElevationInfo(day,from,cup,weather*0.88));
  assert.deepEqual(E.rollPutt(mode,from,cup,cup,1,0,E.PUTT_CAP.Tour,weather),E.rollPutt(day,from,cup,cup,1,0,E.PUTT_CAP.Tour,weather*0.88));
}
assert.equal(Math.round(E.puttElevationInfo(day,from,cup).playsFt),62);
assert.equal(Math.round(E.puttElevationInfo(mode,from,cup).playsFt),65);
console.log('PASS day unchanged, 2028 pace matches roll and compounds weather friction once');
