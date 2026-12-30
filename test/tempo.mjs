import { createRequire } from 'node:module'
import assert from 'node:assert/strict'
const T = createRequire(import.meta.url)('../build-test/src/tempo.js')
for (const d of ['Beginner', 'Amateur', 'Pro', 'Tour']) for (const shot of ['full', 'short', 'putt']) {
  const { back, down, ratio } = T.tempo(d, shot); assert.ok(Math.abs(back / down - (shot === 'full' ? 3 : 2)) < 1e-9 && ratio === (shot === 'full' ? 3 : 2)); assert.ok(down >= .23 && down <= .46 && back <= 1.21)
  for (const g of [.05, .3, .8, 1, 1.1]) { // reaches the target at exactly the top, and the ball at exactly impact
    assert.ok(Math.abs(T.backPos(back, back, g) - Math.min(1.1, g)) < 1e-9); assert.ok(Math.abs(T.downPos(0, down, g) - g) < 1e-9); assert.ok(Math.abs(T.downPos(down, down, g)) < 1e-9)
    let p = -1; for (let t = 0; t < back * 2; t += .005) { const q = T.backPos(t, back, g); assert.ok(q >= p - 1e-9); p = q }
    p = 9; for (let t = 0; t < down + .5; t += .005) { const q = T.downPos(t, down, g); assert.ok(q <= p + 1e-9 && q >= T.LO); p = q }
  }
}
console.log('tempo: 3:1 full, 2:1 short and putts')
{ // three tour tempos, and the clock the circle is drawn on
  const { build } = await import('esbuild'), { createRequire } = await import('node:module'); await build({ stdin: { contents: "export * from './src/MeterCircle';export * from './src/tempo'", resolveDir: '.', loader: 'tsx' }, bundle: true, platform: 'node', format: 'cjs', jsx: 'automatic', outfile: '/tmp/_mc.cjs', logLevel: 'error' }); const M = createRequire(import.meta.url)('/tmp/_mc.cjs');
  for (const [k, b, d] of [['quick', 21, 7], ['medium', 24, 8], ['smooth', 27, 9]]) { const f = M.tempo('Amateur', 'full', k), p = M.tempo('Tour', 'putt', k); assert.ok(Math.abs(f.back - b / 30) < 1e-9 && Math.abs(f.down - d / 30) < 1e-9); assert.ok(Math.abs(p.back / p.down - 2) < 1e-9) }
  for (const [p, t] of [[.5, '7:30'], [.75, '9:00'], [.9, '10:30'], [1, '12:00']]) assert.equal(M.clockOf(M.armAt(p)), t); let was = -99; for (let p = -.25; p <= 1.2; p += .01) { const x = M.armAt(p); assert.ok(x > was); was = x } assert.equal(M.armAt(0), 0); console.log('clock and tempos ok')
}
