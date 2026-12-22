import { createRequire } from 'node:module'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const q = createRequire(import.meta.url), B = '../build-test/src/', E = q(B + 'engine/engine.js'), I = q(B + 'invitational.js'), S = q(B + 'scramble.js'), G = q(B + 'game.js'), R = q(B + 'resume.js'), C = q(B + 'career.js'), T = q(B + 'tempo.js')
E.initEngine(JSON.parse(fs.readFileSync('public/course.json', 'utf8')))
const lay = E.dayGeos().map(g => ({ n: g.hole.n, par: g.hole.par })), par = lay.reduce((t, l) => t + l.par, 0), wind = { mph: 0, v: [0, 0], tempF: 70 }, cl = E.DEFAULT_CLUBS
// --- aim styles: safe is safer, bold leaves less, and neither is a dead end
const sum = { normal: [0, 0], safe: [0, 0], bold: [0, 0] }; let n = 0; const diffs = { safe: 0, bold: 0 }
for (const g of E.dayGeos()) if (g.hole.par > 3) for (const t of [0, 1, 2]) { n++; const tee = E.teeSpot(g, t)
  for (const st of ['normal', 'safe', 'bold']) { const a = E.styledAim(g, tee, cl, g.center, st) ?? E.styledAim(g, tee, cl, g.center, 'normal'), k = E.pickClub(cl, E.dist(tee, a), 'tee'); if (st !== 'normal' && E.dist(a, E.styledAim(g, tee, cl, g.center, 'normal')) >= 7) diffs[st]++; E.setRng(E.mulberry(5)); let bad = 0, left = 0
    for (let i = 0; i < 80; i++) { const r = E.simulate(g, tee, 'tee', cl[k.idx], k.power, a, wind, g.center, 'Straight'); if (r.penalty || r.impact || r.lie === 'trees') bad++; left += E.dist(r.final, g.center) } sum[st][0] += bad / .8; sum[st][1] += left / 80 } }
console.log('tees with a different line', diffs, 'of', n); for (const k in sum) console.log(k, 'trouble', (sum[k][0] / n).toFixed(1) + '%', 'left', (sum[k][1] / n).toFixed(0), 'yd')
assert.ok(sum.safe[0] <= sum.normal[0] && sum.bold[1] < sum.normal[1] && sum.safe[1] > sum.normal[1])
const g15 = E.dayGeos()[14], t15 = E.teeSpot(g15, 0), a15 = E.defaultAim(g15, t15, 'tee', cl, g15.center), k15 = E.pickClub(cl, E.dist(t15, a15), 'tee'); console.log('15 Blue:', cl[k15.idx].name, '-', E.teeReason(g15, t15, a15, cl, k15.idx))
// --- roll-out sits past the landing, within what really happens
{ const g = E.dayGeos()[0], tee = E.teeSpot(g, 1), aim = E.defaultAim(g, tee, 'tee', cl, g.center), di = E.dispersionInfo(g, tee, aim, 'tee', cl[0], 100, wind, 'Straight', 'Pro', false), ro = E.rolloutInfo(g, tee, di, cl[0], 'Straight', wind, g.center); E.setRng(E.mulberry(3)); let tot = 0; for (let i = 0; i < 300; i++) tot += E.simulate(g, tee, 'tee', cl[0], 100, aim, wind, g.center, 'Straight').total
  console.log('driver on 1: shaded middle', E.dist(tee, ro.end).toFixed(0), 'real average', (tot / 300).toFixed(0)); assert.ok(Math.abs(E.dist(tee, ro.end) - tot / 300) < 8) }
// --- season
const tag = 'abcd12', rnd = (r, par_) => { const id = I.inviteId([3, 50, 99], 18, 1, 'season', tag, r) + 'x' + r; return { id, tee: 1, date: '2026-12-22', holes: lay.map(l => ({ score: l.par + par_, putts: 2, fir: true, gir: true })) } }
const v = I.invite(rnd(1, 0).id); assert.equal(v.season.round, 1); assert.equal(I.inviteSeed(v), I.inviteSeed(I.invite(rnd(1, 0).id))); assert.notEqual(I.inviteSeed(v), I.inviteSeed(I.invite(rnd(2, 0).id)))
let st = I.seasonState(v, [rnd(1, -1)], lay, par); assert.equal(st.played, 1); assert.equal(st.next, 2); assert.equal(st.rows.reduce((t, r) => t + r.pts, 0), 22); assert.ok(!st.champion)
st = I.seasonState(v, [1, 2, 3, 4].map(r => rnd(r, -1)), lay, par); assert.equal(st.champion.you, true); assert.equal(st.champion.pts, 40); assert.equal(st.rows.reduce((t, r) => t + r.pts, 0), 88)
assert.equal(I.currentSeason(null, [rnd(1, 0)]).season.tag, tag); assert.equal(I.currentSeason(null, [1, 2, 3, 4].map(r => rnd(r, 0))), null); assert.equal(I.currentSeason('-', [rnd(1, 0)]), null)
assert.deepEqual(I.shortNames([57, 63, 3]).length, 3); const br = I.GUESTS.map((x, i) => [x.name, i]).filter(x => / Bryan$/.test(x[0])).map(x => x[1]); assert.equal(new Set(I.shortNames([...br, 0])).size, 3)
// --- scramble: a real played-out team round, with you as an average amateur-level swing
const id = I.inviteId([0, 5, 20], 18, 1, 'scramble') + 'zz', sv = I.invite(id); assert.equal(sv.kind, 'scramble'); assert.equal(C.fullRounds([{ id, tee: 1, date: '2026-12-22', holes: lay.map(l => ({ score: l.par })) }]).length, 0); assert.equal(C.completedRounds([{ id, tee: 1, date: '2026-12-22', holes: lay.map(l => ({ score: l.par, putts: 2 })) }])[0].label, 'Two-Man Scramble')
const play = (mate, seed) => { E.setRng(E.mulberry(seed)); let tot = 0; for (let i = 0; i < 18; i++) { const h = G.holeCtx(i, 1); let b = G.freshBall(h); while (!b.holed) { const s = G.autoSetup(h, b, cl, wind, 'Amateur', true), x = { h, ball: b, clubs: cl, s, shape: 'Straight', boost: false, wind, diff: 'Amateur', gimme: true, golfer: { xp: 0, done: [] } }; let o = G.takeShot(x); if (mate !== null) { const m = S.mateShot(mate, h, b, wind); if (S.worth(m.r, h.cup) < S.worth(o.r, h.cup)) o = G.finishShot({ ...x, clubs: S.mateBag(mate), s: m.s }, m.r) } b = o.ball } tot += b.strokes } return tot }
const avg = m => { let t = 0; for (let i = 0; i < 8; i++) t += play(m, 100 + i); return t / 8 }; const solo = avg(null), good = avg(50), mid = avg(20), weak = avg(49); console.log('alone', solo, '| with', I.GUESTS[50].name, good, '| with', I.GUESTS[20].name, mid, '| with', I.GUESTS[49].name, weak); assert.ok(good < mid && good < weak && mid < solo)
console.log('opposing teams average', [[0, 1], [20, 40], [50, 51], [48, 49]].map(([a, b]) => I.GUESTS[a].name + '/' + I.GUESTS[b].name + ' ' + I.teamExpected(a, b, 1).toFixed(1)).join(', '))
// --- a struck shot survives a reload; junk doesn't
const h = G.holeCtx(0, 1), b = G.freshBall(h), s = G.autoSetup(h, b, cl, wind, 'Pro'), r = E.simulate(h.g, b.pos, 'tee', cl[0], 100, s.aim, wind, h.cup, 'Straight'), mem = {}, kv = { getItem: k => mem[k] ?? null, setItem: (k, x) => { mem[k] = x }, removeItem: k => { delete mem[k] } }
const cp = { v: 1, owner: '', id: 'abc', seed: 5, mode: 'day', backNine: false, tee: 1, diff: 'Pro', gimme: true, ladies: false, weatherMode: 'calm', seasonId: null, dailyDate: null, preEvent: null, holeIdx: 0, holes: lay.map(() => ({ score: null, putts: null, fir: null, gir: null })), pin: 0, ball: b, setup: s, cond: { wind, mph: 0, tempF: 70, label: '', hudShort: '' }, shot: { r, s, note: 'pure strike' } }
R.writeCheckpoint(kv, cp); const back = R.readCheckpoint(kv, '', []); assert.ok(back?.shot); assert.ok(Math.abs(back.shot.r.final[1] - r.final[1]) < .001)
R.writeCheckpoint(kv, { ...cp, shot: { r: { ...r, final: ['x', 1] }, s } }); const junk = R.readCheckpoint(kv, '', []); assert.ok(junk && !junk.shot)
assert.equal(T.tempoText(1, .333, { back: 1, down: .333, ratio: 3 }), '3.0 to 1, on tempo'); assert.match(T.tempoText(.7, .333, { back: 1, down: .333, ratio: 3 }), /quick going back/)
console.log('upgrades ok')
