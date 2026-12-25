import { createRequire } from 'node:module'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const q = createRequire(import.meta.url), B = '../build-test/src/'
const E = q(B + 'engine/engine.js'), V = q(B + 'versus.js'), W = q(B + 'weekly.js'), G = q(B + 'badges.js'), R = q(B + 'resume.js')
E.initEngine(JSON.parse(fs.readFileSync('public/course.json', 'utf8')))
const day = E.dayGeos(), lay = day.slice(0, 9).map(g => ({ n: g.hole.n, par: g.hole.par })), rec = s => ({ score: s, putts: 2, fir: true, gir: true })
// weeks: Monday to Sunday share one key, next Monday changes it, local dates only
assert.equal(W.weekKey(new Date(2026, 11, 21, 0, 5)), '2026-12-21'); assert.equal(W.weekKey(new Date(2026, 11, 27, 23, 59)), '2026-12-21'); assert.equal(W.weekKey(new Date(2026, 11, 28)), '2026-12-28')
assert.deepEqual(W.weeklyEvent('2026-12-21'), W.weeklyEvent('2026-12-21')); assert.notEqual(W.weeklyEvent('2026-12-21').seed, W.weeklyEvent('2026-12-28').seed)
assert.equal(W.weeklyBag(E.DEFAULT_CLUBS, 'ev-club3-2026-12-21-abc').length, 3); assert.equal(W.weeklyBag(E.DEFAULT_CLUBS, 'x').length, E.DEFAULT_CLUBS.length)
assert.equal(W.weeklyById('weekly-2026-12-21').holes, 18)
// match scoring
let m = V.match([3, 3, 3, 3, 3, null, null, null, null], [4, 4, 4, 4, 4, 4, 4, 4, 4], [1, 2, 3, 4, 5, 6, 7, 8, 9]); assert.equal(m.text, 'You won 5&4')
m = V.match([4, 4, 4], [4, 4, 4], [1, 2, 3]); assert.equal(m.text, 'Match halved'); m = V.match([5, 4, null], [4, 4, 4], [1, 2, 3]); assert.equal(m.text, '1 down')
m = V.match([3, 3, 9], [4, 4, 4], [1, 2, 3]); assert.equal(m.text, 'You won 2&1'); m = V.match([5, 5, 5, 3, 3], [4, 4, 4, 4, 4], [1, 2, 3, 4, 5]); assert.equal(m.text, 'You lost 3&2'); assert.equal(V.match([5, 4, 5], [4, 4, 4], [1, 2, 3]).text, 'You lost 2 down')
// opponents: repeatable, and each rival chapter is harder
const avg = f => { let t = 0; for (let s = 0; s < 3000; s++) lay.forEach((l, i) => t += V.foeScore(f, s * 7717, i, l.par) - l.par); return t / 3000 }
const rv = V.RIVAL_CHAPTERS.map(avg); console.log('rival avg to par over 9', rv.map(x => x.toFixed(1)).join(' '), '| pros', [0, 1, 2, 3].map(i => avg(V.proFoe(i)).toFixed(1)).join(' '))
rv.slice(1).forEach((x, i) => assert(x < rv[i]))
// cup: always 10 points once finished
let w = 0, n = 3000; for (let s = 0; s < n; s++) { const st = V.versusState(V.versus('cup-0-a'), s * 7919, lay.map(l => rec(l.par)), lay); assert.equal(st.cup.us + st.cup.them, 10); assert(st.done); if (st.won) w++ } console.log('cup win rate at even par', (w / n).toFixed(2))
// badges ignore tour-pro rounds
const pars = day.map(g => g.hole.par), rd = (id, f) => ({ id, date: '2026-12-21', player: 'x', tee: 1, holes: pars.map((p, i) => f(p, i)) })
assert.deepEqual(G.earned([rd('tour-1-abc', p => rec(p - 1))], [], '2026-12-21'), ['m_tourpro'])
const g1 = G.earned([rd('abc', p => rec(p - 1))], [], '2026-12-21'); for (const b of ['first18', 'fair5', 'no3putt', 'bird3', 'clean9', 'gir12', 'under', 'allbird']) assert(g1.includes(b), b); assert(!g1.includes('ace') && !g1.includes('eagle'))
const st = G.playStreak(['2026-12-19', '2026-12-20', '2026-12-21'].map((date, i) => ({ ...rd('d' + i, rec), date })), '2026-12-21'); assert.equal(st.current, 3)
assert(G.BADGES.every(b => typeof b.how === 'string')); assert(R.checkpointEvent({ seasonId: 'club3-2026-12-21', dailyDate: null }).holes === 9)
console.log('compete ok')
