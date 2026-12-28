import { createRequire } from 'node:module'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const q = createRequire(import.meta.url), B = '../build-test/src/', E = q(B + 'engine/engine.js'), I = q(B + 'invitational.js'), C = q(B + 'career.js')
E.initEngine(JSON.parse(fs.readFileSync('public/course.json', 'utf8')))
const lay = E.dayGeos().map(g => ({ n: g.hole.n, par: g.hole.par })), par = lay.reduce((t, l) => t + l.par, 0)
assert.equal(I.GUESTS.length, 103); assert.equal(new Set(I.GUESTS.map(g => g.name)).size, 103)
let worst = 0; for (const tee of [0, 1, 2]) for (let i = 0; i < 103; i++) { let t = 0; const N = 600; for (let s = 0; s < N; s++) lay.forEach((l, h) => t += I.guestScore(i, s * 7717, h, l.par, tee, par)); worst = Math.max(worst, Math.abs(t / N - I.expected(I.GUESTS[i], tee))); if (tee === 1 && [0, 49, 50, 25].includes(i)) console.log(I.GUESTS[i].name, (t / N).toFixed(1), 'expected', I.expected(I.GUESTS[i], tee).toFixed(1)) }
console.log('worst average error', worst.toFixed(2)); assert.ok(worst < 1.6)
const id = I.inviteId([3, 50, 99], 18, 2) + 'abc', v = I.invite(id); assert.deepEqual([v.tee, v.ids, v.holes], [2, [3, 50, 99], 18]); assert.equal(I.invite('inv-1-3-3-4-x'), null); assert.equal(I.invite('front9-a'), null)
for (const [n, h] of [['Ian Machado Garry', 4], ['Jon Anik', 15], ['Daniel Cormier', 22]]) { const k = I.GUESTS.findIndex(g => g.name === n); assert.ok(k > 99 && I.isCeleb(k) && I.GUESTS[k].hcp === h) } for (const k of ['stroke', 'season', 'scramble']) assert.deepEqual(I.invite(I.inviteId([102, 100, 101], 9, 1, k, 'abcd1', 2) + 'xyz').ids, [102, 100, 101]); assert.ok(I.isCeleb(0) && !I.isCeleb(50))
const none = lay.map(() => ({ score: null })), full = lay.map(l => ({ score: l.par, putts: 2, fir: true, gir: true }))
assert.equal(I.inviteState(v, 5, none, lay, par).line, 'Four players, stroke play')
const st = I.inviteState(v, 5, full, lay, par); assert.ok(st.done && st.rows.length === 4 && st.you.toPar === 0); assert.deepEqual(st, I.inviteState(v, 5, full, lay, par)); console.log(st.line)
const part = I.inviteState(v, 5, full.map((h, i) => i < 5 ? h : { score: null }), lay, par); assert.equal(part.played, 5); assert.ok(part.rows.every(r => r.cards.length === 5))
const nine = I.inviteId([1, 2, 60], 9, 1) + 'z', done = C.completedRounds([{ id, holes: full, tee: 2, date: '2026-12-22' }, { id: nine, holes: full.slice(0, 9), tee: 1, date: '2026-12-22' }]); assert.deepEqual(done.map(d => [d.label, d.r.holes.length]), [['Celebrity Invitational', 18], ['Celebrity Invitational', 9]])
console.log('invitational ok')
