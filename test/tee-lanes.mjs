// A well-aimed drive should not keep finding trees, and the suggested line must follow the hole, not skip the corner.
import { createRequire } from 'node:module'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const E = createRequire(import.meta.url)('../build-test/src/engine/engine.js'); E.initEngine(JSON.parse(fs.readFileSync('public/course.json', 'utf8')))
let sum = 0, n = 0
for (const g of E.dayGeos()) for (const t of [0, 1, 2]) for (const c of [200, 230, 250]) {
  const cl = E.DEFAULT_CLUBS.map(x => ({ ...x, carry: x.carry * c / 230 })), tee = E.teeSpot(g, t), aim = E.defaultAim(g, tee, 'tee', cl, g.center), pk = E.pickClub(cl, E.dist(tee, aim), 'tee'); E.setRng(E.mulberry(99))
  if (g.hole.par > 3) { assert.ok(['fairway', 'rough'].includes(E.lieAt(g, aim)), `hole ${g.hole.n} tee ${t} aim`); assert.ok(!E.cutsCorner(g, tee, aim), `hole ${g.hole.n} tee ${t} cuts the corner`) }
  let hit = 0; for (let i = 0; i < 300; i++) if (E.simulate(g, tee, 'tee', cl[pk.idx], pk.power, aim, { mph: 0, v: [0, 0], tempF: 70 }, g.center, 'Straight').impact) hit++
  assert.ok(hit / 3 < 28, `hole ${g.hole.n} tee ${t} carry ${c}: ${hit / 3}% trees`); sum += hit / 3; n++
}
console.log('average tree hits', (sum / n).toFixed(1) + '%'); assert.ok(sum / n < 4)
// the measured woods are all there, nothing is carved out of them, and a tree only stops a ball flying lower than it stands
const T = E.landTrees(); assert.ok(T && T.n > 15000); assert.equal([...T.r].filter(r => r < 1.4).length < 12, true)
{ const g = E.dayGeos()[2], k = [...T.h].findIndex((h, i) => h > 20 && T.r[i] > 5 && E.lieAt(g, E.toFrame(g, [T.x[i], T.y[i]])) === 'trees'), p = E.toFrame(g, [T.x[k], T.y[k]]); assert.ok(E.treeTop(g, p) >= 18); assert.equal(E.lieAt(g, p), 'trees'); const a = [p[0], p[1] - 100], b = [p[0], p[1] + 100]; assert.ok(E.hitsTree(g, p, .5, 5, a, b)); assert.ok(!E.hitsTree(g, p, .5, 60, a, b)) }
// hole 9: the open ditch between the cart paths is water, the fairway above the buried pipe is not
{ const g = E.dayGeos()[8]; assert.equal(E.lieAt(g, E.toFrame(g, [225, -39])), 'water'); assert.equal(E.lieAt(g, E.toFrame(g, [180, -40])), 'fairway') }
// a bad miss (20 degrees off line) is still in the woods often enough to hurt
let miss = 0, m = 0; for (const g of E.dayGeos()) if (g.hole.par > 3) for (const t of [0, 1, 2]) for (const deg of [-20, 20]) { const tee = E.teeSpot(g, t), aim = E.defaultAim(g, tee, 'tee', E.DEFAULT_CLUBS, g.center), r = deg * Math.PI / 180, d = [aim[0] - tee[0], aim[1] - tee[1]], off = [tee[0] + d[0] * Math.cos(r) - d[1] * Math.sin(r), tee[1] + d[0] * Math.sin(r) + d[1] * Math.cos(r)]
  for (let i = 0; i < 60; i++) { const x = E.simulate(g, tee, 'tee', E.DEFAULT_CLUBS[0], 100, off, { mph: 0, v: [0, 0], tempF: 70 }, g.center, 'Straight'); if (x.impact || x.lie === 'trees' || x.penalty) miss++; m++ } }
console.log('20 degree miss in trouble', (100 * miss / m).toFixed(0) + '%'); assert.ok(miss / m > .4)
