// Prints a week of Newport Golf activity as JSON, read from the public leaderboards plus four shared pages: course ideas,
// survey answers, trouble reports and the round counter. What players typed is in there, so keep the output private. No profiles, matches or saves.
//   node scripts/weekly-stats.mjs [days=7]
import { createHash } from 'node:crypto'
import { execFile } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
const HOST = 'https://firestore.googleapis.com/v1/', DOCS = 'projects/newport-golf/databases/(default)/documents', BASE = HOST + DOCS
const days = +process.argv[2] || 7, now = Date.now(), since = now - days * 864e5, prior = since - days * 864e5, failed = []
// curl, so it works behind the same proxy settings as everything else
const get = url => new Promise(ok => execFile('curl', ['-s', '-g', '-m', '25', '--retry', '2', '-w', '\n%{http_code}', url], { maxBuffer: 5e7 }, (e, out) => { const i = (out || '').lastIndexOf('\n'), code = (out || '').slice(i + 1); if (e || (code !== '200' && code !== '404')) { failed.push(code || 'network'); return ok(null) } try { ok(code === '404' ? null : JSON.parse(out.slice(0, i))) } catch { failed.push('bad'); ok(null) } }))
const val = v => v == null ? null : v.stringValue ?? v.timestampValue ?? (v.integerValue != null ? +v.integerValue : v.doubleValue ?? null)
const row = d => ({ ...Object.fromEntries(Object.entries(d.fields || {}).map(([k, v]) => [k, val(v)])), id: d.name.split('/').pop() })
const all = async p => { const out = []; let t = ''; do { const j = await get(`${BASE}/${p}?pageSize=300${t ? '&pageToken=' + encodeURIComponent(t) : ''}`); for (const d of j?.documents || []) out.push(row(d)); t = j?.nextPageToken || '' } while (t && out.length < 6000); return out }
const page = async code => { const j = await get(`${BASE}/social/${createHash('sha256').update('newport-head-to-head|' + code).digest('hex')}`); try { return JSON.parse(j?.fields?.data?.stringValue || 'null') } catch { return null } }
const pool = async (list, fn, n = 16) => { const out = []; let i = 0; await Promise.all(Array.from({ length: n }, async () => { while (i < list.length) { const k = i++; out[k] = await fn(list[k]) } })); return out }
const T = ['Blue', 'White', 'Gold'], D = ['Beginner', 'Amateur', 'Pro', 'Tour'], setups = T.flatMap((_, t) => D.map((_, d) => [t, d]))
const monday = ms => { const x = new Date(ms); x.setUTCDate(x.getUTCDate() - (x.getUTCDay() + 6) % 7); return x.toISOString().slice(0, 10) }, months = [...new Set([since, now].map(m => new Date(m).toISOString().slice(0, 7)))], weeks = [monday(now), monday(now - 7 * 864e5)]
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), src = fs.readFileSync(path.join(root, 'src/away.ts'), 'utf8'), ids = fs.readdirSync(path.join(root, 'public/away')).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5))
const courseName = id => new RegExp(`id: ?"${id}"[^\\n]*?name: ?"([^"]+)"`).exec(src)?.[1] || id
const holesIn = id => +(new RegExp(`id: ?"${id}"[^\\n]*?holes: ?(\\d+)`).exec(src)?.[1] || 18)
const boards = [['aces', 'Holes in one'], ...setups.map(([t, d]) => [`r18-${t}-${d}`, `Newport 18, ${T[t]} tees, ${D[d]}`]), ...setups.map(([t, d]) => [`island-${t}-${d}`, 'Island Green']), ...weeks.flatMap(w => [['wk-' + w, 'Weekly Tournament'], ['c3-' + w, 'Three-Club Week']]),
  ...months.flatMap(m => setups.flatMap(([t, d]) => [...[4, 7, 11, 16].map(h => [`ctp-${h}-${t}-${d}-${m}`, `Closest to the pin, hole ${h}`]), ...[1, 10, 18].map(h => [`ld-${h}-${t}-${d}-${m}`, `Long drive, hole ${h}`])])),
  ...ids.flatMap(id => (holesIn(id) === 9 ? ['all', 'twice'] : ['all', 'front', 'back']).flatMap(l => setups.map(([t, d]) => [`away-${id}-${l}-${t}-${d}`, courseName(id)])))]
const rows = (await pool(boards, async ([b, what]) => (await all(`boards/${b}/entries`)).map(r => ({ ...r, board: b, what })))).flat()
const old = (await all('scores')).map(r => ({ ...r, board: 'scores', what: 'Newport 18 (first board)', value: r.toPar })), recs = await all('records'), every = [...rows, ...old], at = r => Date.parse(r.at || r.date || 0)
const nice = r => ({ name: r.name, what: r.what, value: r.value, note: r.note || '', date: r.date, ...(/^(r18|away|island)-/.test(r.board) ? { tee: T[+r.board.split('-').at(-2)], level: D[+r.board.split('-').at(-1)] } : {}) })
const key = n => String(n || '').trim().toLowerCase(), first = new Map(); for (const r of every) { const k = key(r.name), a = at(r); if (k && (!first.has(k) || a < first.get(k))) first.set(k, a) }
const week = every.filter(r => at(r) >= since), last = every.filter(r => at(r) >= prior && at(r) < since), tally = (l, f) => Object.fromEntries(Object.entries(l.reduce((m, r) => { const k = f(r); m[k] = (m[k] || 0) + 1; return m }, {})).sort((a, b) => b[1] - a[1]))
const people = l => [...new Map(l.map(r => [key(r.name), r.name])).values()], rounds = l => l.filter(r => /^(r18|away|scores|wk|c3)/.test(r.board))
const [playNow, playLast, ideas, survey, reports, open, openLast] = await Promise.all([page('play-tally|' + weeks[0]), page('play-tally|' + weeks[1]), page('course-ideas'), page('player-survey'), page('trouble-reports'), ...weeks.map(w => page('weekly-board|' + w))]), fresh = p => (p?.rows || []).filter(r => r.at >= since)
// Only full 18s, one best per level, so an easy nine never outranks a hard eighteen.
const full = r => /^r18-/.test(r.board) || /-twice-/.test(r.board) || /^away-.*-all-/.test(r.board) && holesIn(r.board.split('-')[1]) === 18
const best = l => D.map(d => l.filter(r => full(r) && nice(r).level === d).sort((a, b) => a.value - b.value)[0]).filter(Boolean).map(nice)
const MODE = { newport18: 'Newport, 18 holes', newport9: 'Newport, 9 holes', friend: 'Friend matches', pass: 'Pass one phone', weekly: 'Newport Weekly', cup: 'Group tournaments', road: 'Road to the Tour', tour: 'Pro Tour', night: 'Glow Golf', frozen: 'Frozen Open', hz27: '2027 Trial', nwp28: 'Horizon 2028', hz30: 'Horizon 2030', sugar: 'Sugar River schools', major: 'Rosinwood Invitational', celeb: 'Celebrity Invitational', match: 'Match play', nassau: 'Nassau', skins: 'Skins', points: 'Points', daily: 'Daily 3', rival: 'Rival match', teamcup: 'Team cup', arcade: 'Arcade challenges', tourney: 'Weekly Tournament', club3: 'Three-Club Week', ev: 'Local Legend events' }
const num = n => Number.isInteger(n) && n > 0 && n < 1e6 ? n : 0, sum = o => Object.values(o || {}).reduce((t, n) => t + num(n), 0)
const play = (p, w) => p && { weekOf: w, started: sum(p.s), finished: sum(p.f), phones: num(p.p), newPhones: num(p.n), byMode: Object.fromEntries(Object.entries(p.s || {}).filter(([k, n]) => /^[a-z0-9:]{2,32}$/.test(k) && num(n)).map(([k, n]) => [k.startsWith('away:') ? courseName(k.slice(5)) : MODE[k] || 'Other', { started: n, finished: num(p.f?.[k]) }]).sort((a, b) => b[1].started - a[1].started)) }
console.log(JSON.stringify({
  roundCounter: { note: 'Weeks run Monday to Sunday. Counting began December 31, 2026. No names.', thisWeek: play(playNow, weeks[0]), lastWeek: play(playLast, weeks[1]) },
  from: new Date(since).toISOString().slice(0, 10), to: new Date(now).toISOString().slice(0, 10), boardsRead: boards.length, readsFailed: failed.length,
  thisWeek: { postedScores: rounds(week).length, skillEntries: week.length - rounds(week).length, players: people(week), newPlayers: people(week.filter(r => first.get(key(r.name)) >= since)), byPlayer: tally(rounds(week), r => people(week).find(n => key(n) === key(r.name))), byGame: tally(rounds(week), r => r.what), byLevel: tally(week.filter(r => nice(r).level), r => nice(r).level), byTee: tally(week.filter(r => nice(r).tee), r => nice(r).tee), bestRounds: best(week), aces: week.filter(r => r.board === 'aces').map(nice), longest: week.filter(r => /^ld-/.test(r.board)).sort((a, b) => b.value - a.value).slice(0, 3).map(nice), holeRecordsSet: recs.filter(r => at(r) >= since).length },
  weekBefore: { postedScores: rounds(last).length, players: people(last).length },
  allTime: { postedScores: rounds(every).length, players: first.size, courses: tally(every.filter(r => /^away-/.test(r.board)), r => r.what), aces: every.filter(r => r.board === 'aces').length, holeRecordHolders: tally(recs, r => r.name) },
  newportWeekly: { thisWeek: open?.rows ?? null, lastWeek: openLast?.rows ?? null },
  courseIdeas: { new: fresh(ideas), waiting: (ideas?.rows || []).filter(r => !r.s).length }, survey: { new: fresh(survey), total: (survey?.rows || []).length }, troubleReports: { new: fresh(reports), total: (reports?.rows || []).length }
}, null, 1))
