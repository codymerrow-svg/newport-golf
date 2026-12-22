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
