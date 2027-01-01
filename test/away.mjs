// Play Away: every course loads, every tee plays to every green, and nothing can reach Newport's records.
import { createRequire } from 'node:module'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const mem = {}; globalThis.localStorage = { getItem: k => mem[k] ?? null, setItem: (k, v) => { mem[k] = String(v) }, removeItem: k => { delete mem[k] } }
const q = createRequire(import.meta.url), B = '../build-test/src/', E = q(B + 'engine/engine.js'), A = q(B + 'away.js'), V = q(B + 'versus.js'), G = q(B + 'game.js'), R = q(B + 'resume.js'), C = q(B + 'career.js'), S = q(B + 'scorecard.js'), W = q(B + 'weather.js')
E.initEngine(JSON.parse(fs.readFileSync('public/course.json', 'utf8')))
const day = JSON.stringify(E.dayGeos().map(g => [g.hole, E.elevHole(g, [0, 0]), E.treeTop(g, [40, 200])]))
// ONLY=id,id checks just those courses. These courses are open, with few mapped trees; Burr Meadow's 4th has no mapped Gold tee closer than 387 yards.
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean), OPEN = { juniperbench: 150, burrmeadow: 300, copperbackridge: 700, aurorameadow: 130, milehighpark: 500, goldenmesatrace: 900, hobesoundpines: 1000, barrierisland: 250, coosridge: 600, burlcoast: 400, driftlesslido: 100 }, LONG = ['burrmeadow 4 Gold'], CARD = ['goldenmesatrace 5 White'] /* its card lists Blue 95, White 99 */
for (const c of A.AWAY) { if (ONLY.length && !ONLY.includes(c.id)) continue
  const raw = JSON.parse(fs.readFileSync(`public/away/${c.id}.json`, 'utf8')), geos = E.addAway(raw)
  assert.equal(geos.length, c.holes); assert.equal(geos.reduce((t, g) => t + g.hole.par, 0), c.par); assert.deepEqual([0, 1, 2].map(t => geos.reduce((s, g) => s + g.hole.yd[t], 0)), c.yards)
  assert.ok(E.landTrees(geos[0].w).n > (OPEN[c.id] ?? 1100) && geos[0].w.land.img === `away/${c.id}.webp` && fs.existsSync('public/' + geos[0].w.land.img))
  const si = geos.map(g => g.hole.si); assert.equal(new Set(si).size, c.holes, 'stroke index')
  for (const g of geos) for (const t of [0, 1, 2]) {
    const tee = E.teeSpot(g, t), at = `${c.id} ${g.hole.n} ${E.TEES[t]}`, l = E.lieAt(g, tee); assert.ok(['tee', 'fairway', 'rough'].includes(l), at + ' tee is ' + l); assert.ok(!E.treeAt(g, tee), at + ' tee in a tree')
    if (t) assert.ok(CARD.includes(at) || g.hole.yd[t] <= g.hole.yd[t - 1], at + ' longer than the tee behind'); const d = E.dist(tee, g.center); assert.ok((LONG.includes(at) || d <= g.hole.yd[t] * 1.04 + 9) && d >= g.hole.yd[t] * .62, `${at} ${Math.round(d)} vs ${g.hole.yd[t]}`)
  }
  for (const g of geos) { assert.ok(g.hole.pins.length >= 3, `${c.id} ${g.hole.n} pins ${g.hole.pins.length}`); for (const p of g.hole.pins) assert.ok(E.inPoly([p[1], p[2]], g.green), `${c.id} ${g.hole.n} ${p[0]} pin is off the green`); for (const p of g.hole.pins) assert.ok(E.pinLegal(g, [p[1], p[2]]), `${c.id} ${g.hole.n} ${p[0]} pin ${E.pinSlope(g, [p[1], p[2]])}`) }
  // autopilot rounds: finish every hole from every tee without silly scores
  E.setRng(E.mulberry(7)); assert.ok(E.setAwayCourse(c.id, geos.map((_, i) => i)))
  const wind = { mph: 4, v: [2, 3], tempF: 60 }, golfer = { attrs: { pow: 70, acc: 70, sg: 70, putt: 70 }, xp: 0, done: [] }
  for (const t of [0, 1, 2]) { const per = geos.map(() => 0), N = 12; let ob = 0, wet = 0, trees = 0, shots = 0
    for (let n = 0; n < N; n++) geos.forEach((g, i) => { const h = G.holeCtx(i, t, n % g.hole.pins.length); let b = G.freshBall(h), rec = null
      for (let k = 0; k < 14 && !rec; k++) { const s = G.autoSetup(h, b, E.DEFAULT_CLUBS, wind, 'Amateur'), out = G.takeShot({ h, ball: b, clubs: E.DEFAULT_CLUBS, s, shape: 'Straight', boost: false, wind, diff: 'Amateur', gimme: true, golfer, awardHoleXp: false }); shots++; if (out.r.lie === 'ob' || /out of bounds/i.test(out.r.note)) ob++; if (out.r.lie === 'water') wet++; if (out.r.lie === 'trees') trees++; b = out.ball; rec = out.holeRec }
      assert.ok(rec, `${c.id} ${i + 1} never finished`); per[i] += rec.score / N })
    const tot = per.reduce((a, b) => a + b, 0); console.log(c.id, E.TEES[t], 'avg', tot.toFixed(1), 'par', c.par, per.map(x => x.toFixed(1)).join(' '), 'ob', ob, 'wet', wet, 'trees', trees); assert.ok(tot > c.par - c.holes * (t === 2 ? 1.1 : .9) && tot < c.par + c.holes * 1.6, 'scoring ' + tot) }
  // ids, layouts, games
  for (const g of A.AWAY_GAMES) for (const l of ['all', c.holes === 9 ? 'twice' : 'front', 'nope', 'p1']) { const r = A.awayRound(A.awayId(c.id, g.id, 2, l) + 'abc'); const want = l === 'nope' || l === 'p1' ? false : g.id !== 'nassau' || l === 'twice' || (c.holes === 18 && l === 'all'); assert.equal(!!r, want, g.id + l)
    if (!r) continue; assert.ok(A.teeOffAway(r)); const lay = E.getGeos().map(x => ({ n: x.hole.n, par: x.hole.par })); assert.equal(new Set(lay.map(x => x.n)).size, lay.length, 'every hole on the card has its own number')
    const id = A.awayId(c.id, g.id, 2, l) + 'abc', vs = V.versus(id), full = lay.map(x => ({ score: x.par, putts: 2, fir: true, gir: true })); if (g.id === 'stroke') assert.equal(vs, null); else { assert.equal(vs.holes, lay.length); const st = V.versusState(vs, 5, full, lay); assert.ok(st.done || g.id === 'match', st.line); assert.ok(!/NaN|undefined/.test(JSON.stringify(st))) }
    const h = G.holeCtx(0, 1), b = G.freshBall(h), cond = W.conditionsFor(h.g, 5, 0, false, 'simulated'), cp = { v: 1, owner: '', id, seed: 5, mode: 'day', backNine: false, tee: 1, diff: 'Pro', gimme: false, ladies: false, weatherMode: 'simulated', seasonId: null, dailyDate: null, preEvent: null, holeIdx: 0, holes: E.emptyHoles(), pin: 0, ball: b, setup: G.autoSetup(h, b, E.DEFAULT_CLUBS, cond.wind, 'Pro'), cond }
    R.writeCheckpoint(localStorage, cp); assert.ok(R.readCheckpoint(localStorage, '', []), 'resume ' + id); R.writeCheckpoint(localStorage, { ...cp, holes: cp.holes.slice(1) }); assert.equal(R.readCheckpoint(localStorage, '', []), null)
    const before = C.playerCard(0, []); assert.equal(before.rounds, 0) } }
E.setCourseMode(false); assert.equal(E.awayNow(), ''); assert.equal(E.getGeos(), E.dayGeos())
assert.equal(JSON.stringify(E.dayGeos().map(g => [g.hole, E.elevHole(g, [0, 0]), E.treeTop(g, [40, 200])])), day, 'Newport changed')
const nine = [0, 2, 4, 6, 8, 10, 12, 14, 17], c18 = { ...A.AWAY[0], holes: 18 }; assert.deepEqual(A.orderOf(c18, A.pickCode(nine)), nine); assert.equal(A.orderOf(c18, A.pickCode([1, 2])), null); assert.equal(A.orderOf(c18, 'pzzzz'), null)
A.saveAway({ id: 'away-claremont-stroke0-all-q', tee: 1, diff: 2, date: '2026-12-25', toPar: 3, total: 37, won: false }); A.saveAway({ id: 'away-claremont-stroke0-all-r', tee: 1, diff: 2, date: '2026-12-25', toPar: -1, total: 33, won: false }); A.saveAway({ id: 'away-claremont-stroke0-all-r', tee: 1, diff: 2, date: '2026-12-25', toPar: -9, total: 20, won: false })
assert.equal(A.awayBest('claremont', 'all', 1, 2), -1); assert.equal(A.awayBest('claremont', 'twice', 1, 2), null); assert.equal(A.awayBoard('claremont', 'all', 1, 2), 'away-claremont-all-1-2')
// Island Green Challenge: fair at every skill, wind climbs, scores add up
const I = q(B + 'island.js'), EW = q(B + 'engine/weather.js'), ig = E.addAway(JSON.parse(fs.readFileSync('public/away/island.json', 'utf8')))[0]
for (const p of ig.hole.pins) assert.ok(E.pinLegal(ig, [p[1], p[2]]), 'island pin ' + p[0]); for (const t of [0, 1, 2]) assert.equal(E.lieAt(ig, E.teeSpot(ig, t)), 'tee'); assert.equal(E.lieAt(ig, [0, 60]), 'water'); assert.equal(E.lieAt(ig, [0, 108]), 'water')
assert.deepEqual(Array.from({ length: 10 }, (_, k) => I.islandWind(5, k).mph), [2, 4, 6, 8, 10, 12, 14, 16, 18, 20]); assert.equal(I.islandScore(true, 0, 9, true), 1325); assert.equal(I.islandScore(false, 0, 9, false), 0); assert.equal(I.islandScore(true, 25, 2, false), 150)
for (const d of G.DIFFS) for (const t of [0, 2]) { let hits = 0, pts = 0, dry = 0; const N = 60; E.setRng(E.mulberry(3)); for (let n = 0; n < N; n++) { const shots = []; for (let k = 0; k < 10; k++) { const w = I.islandWind(n * 7717, k), wd = EW.compassWindForHole(w.from, w.mph, 72, ig), pin = ig.hole.pins[I.islandPin(n * 7717, k, ig.hole.pins.length)], h = { g: ig, holeIdx: 0, tee: E.teeSpot(ig, t), cup: [pin[1], pin[2]], par: 3 }, b = G.freshBall(h), s = G.autoSetup(h, b, E.DEFAULT_CLUBS, wd, d)
  const r = G.takeShot({ h, ball: b, clubs: E.DEFAULT_CLUBS, s, shape: 'Straight', boost: false, wind: wd, diff: d, gimme: false, golfer: { attrs: { pow: 70, acc: 70, sg: 70, putt: 70 }, xp: 0, done: [] }, awardHoleXp: false }).r; const x = I.islandShot(r.final, h.cup, !r.penalty && r.lie === 'green', r.holed, !!r.penalty, I.totals(shots).streak); if (!x.hit && !r.penalty) dry++; shots.push(x) } const T = I.totals(shots); hits += T.hits; pts += T.pts } console.log('island', d, 'tee', t, 'hits', (hits / N).toFixed(1), 'pts', Math.round(pts / N), 'dry misses', (dry / N).toFixed(1)) }
for (const c of A.AWAY) { const local = ['claremont', 'windsor', 'grantham', 'springfield', 'patchwork'].includes(c.id); assert.equal(!c.like, local, c.id + ' inspired by'); if (c.like) assert.ok(A.awayTip(c).startsWith('Inspired by ' + c.like)); assert.ok(!/made-up/i.test(c.about)) }
assert.equal(A.ROTATION.length,58,'the weekly rotation never changes length');assert.equal(A.ROTATION.at(-1).id,'slotcanyon','new courses go at the end of the list');
console.log('away ok')
