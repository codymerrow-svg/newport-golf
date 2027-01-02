// Friends league on screen: setting one up, joining, this week's round, the season table, and the championship.
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { myBelts } from "./belt";
import type { Seen } from "./duelnet";
import { awayCourse } from "./away";
import { bandHex, myBand } from "./bands";
import { MAX_CUP, myCups, playerId, type CupBoard, type CupRow, type Entry } from "./cup";
import { CUP_URL, CupPage, cupPlace, cupWinners, CupTable } from "./CupPage";
import { DIFFS, teeLabel, TEES } from "./engine/engine";
import { Seg } from "./DuelPage";
import { claimPin, serverNow } from "./duelnet";
import { fmtToPar } from "./game";
import { counted, champions, endOf, enterWeek, finalists, firstMonday, groupAt, joinLeague, leagueOf, LEAGUE_WEEKS, loadLeague, loadWeeks, makeLeague, myLeagues, NAME_MAX, noteLeague, settled, table, weekCupOf, weekNow, type Kind, type League, type LeagueBook, type Line } from "./league";

const list = (l: string[]) => l.length < 2 ? l[0] ?? "" : l.slice(0, -1).join(", ") + " and " + l[l.length - 1];
const leftOf = (ends: number): string => { const h = (ends - serverNow()) / 36e5; return h <= 0 ? "Closed" : h < 1 ? "Closes within the hour" : h < 48 ? `${Math.round(h)} hours left` : `${Math.round(h / 24)} days left`; };
const at = (x: Line) => (x.tied ? "T" : "") + x.at;
export const Shield = ({ size = 46 }: { size?: number }) => <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true"><path d="M5 4h38v22c0 11-9 16-19 19C14 42 5 37 5 26z" fill="#f2c14e" /><path d="M20 35V11l14 6-14 6" fill="#0a1530" stroke="#0a1530" strokeWidth="3" strokeLinejoin="round" /></svg>;

export interface Season { b: LeagueBook; boards: (CupBoard | null)[]; now: number; t: Line[]; }
/** Loads a league and its weeks, and keeps looking while it's on screen. */
export function useSeason(code: string, every = 30_000): { s: Season | null; gone: boolean; off: boolean; look: () => void } {
  const [s, setS] = useState<Season | null>(null), [gone, setGone] = useState(false), [off, setOff] = useState(false), go = useRef(() => {});
  useEffect(() => {
    let live = true; setS(null); setGone(false);
    go.current = () => { if (document.hidden) return; void (async () => { try { const b = await loadLeague(code); if (!live) return; if (!b) { setGone(true); return; } const boards = await loadWeeks(code, b.league), now = weekNow(b.league); if (!live) return; setOff(false); setS({ b, boards, now, t: table(b.league, b.members, boards, (i) => i < now || i === now && settled(boards[i], b.members, false)) }); const mine = myLeagues().find((m) => m.code === code); if (mine) noteLeague({ ...mine, l: b.league }); } catch { if (live) setOff(true); } })(); };
    const f = () => go.current(); f(); const t = window.setInterval(f, every); document.addEventListener("visibilitychange", f); window.addEventListener("online", f); return () => { live = false; window.clearInterval(t); document.removeEventListener("visibilitychange", f); window.removeEventListener("online", f); };
  }, [code, every]);
  return { s, gone, off, look: () => go.current() };
}

const inviteText = (l: League) => `${l.name}: ${l.wk} weeks, one ${l.n === 9 ? "9-hole" : "18-hole"} round a week, whenever you like. Tap the link to join.`;
function LeagueInvite({ code, l, plain }: { code: string; l: League; plain?: boolean }) {
  const [said, setSaid] = useState(""), url = CUP_URL + code;
  const send = async () => {
    if (typeof navigator.share === "function") { try { await navigator.share({ text: inviteText(l), url }); return; } catch (e) { if ((e as Error)?.name === "AbortError") return; } }
    try { await navigator.clipboard.writeText(`${inviteText(l)}\n${url}`); setSaid("Copied. Paste it in your group chat"); } catch { setSaid(url); }
  };
  return <button type="button" className={plain ? "cup-share" : "primary duel-go"} onClick={() => void send()}>{said || (plain ? "Invite more people" : "Send to a group chat")}</button>;
}
function LeagueTable({ s, me, cut }: { s: Season; me: string; /** Mark who is in line for the championship. */ cut: boolean }) {
  const shown = Math.min(s.b.league.wk, Math.max(s.now + 1, 1)), from = Math.max(0, shown - 4), wks = Array.from({ length: shown - from }, (_, i) => from + i), top = cut ? finalists(s.t) : [];
  return <table className="week-table league-table"><thead><tr><th>Place</th><th>Player</th>{wks.map((i) => <th key={i} className="lw" aria-label={`Week ${i + 1}`}>W{i + 1}</th>)}<th>Points</th></tr></thead><tbody>{s.t.map((x) => <tr key={x.m.k} className={(x.m.k === me ? "you" : "") + (top.includes(x) ? " in-cut" : "")}><td>{x.pts ? at(x) : "–"}</td><td style={x.m.b ? { boxShadow: `inset 7px 0 0 ${bandHex(x.m.b[0])}` } : undefined}>{x.m.n}</td>{wks.map((i) => <td key={i} className="lw">{x.p[i] ? <i className={x.p[i] === 1 ? "won" : ""}>{x.p[i]}</i> : <i className="no">–</i>}</td>)}<td>{x.pts}</td></tr>)}
    {!s.t.length && <tr><td colSpan={3 + wks.length} className="week-none">Nobody is in yet.</td></tr>}</tbody></table>;
}
type Me = { name: string; tee: number; diff: number };
export interface GroupProps { code: string; me: Me; login?: string; rows: CupRow[] | null; /** The week's round that is open on this phone, by its code. */ playing: string; busy: boolean; msg: string; play: (e: Entry, b: CupBoard) => void; saveCard?: React.ReactNode; seen?: (b: Peek | null) => void; }
/** What the invite screens need to know, for a tournament or a league. */
export type Peek = CupBoard & { league?: true; /** Who has it. */ belt?: string; full?: boolean };
const BeltPage = lazy(() => import("./BeltPage").then((m) => ({ default: m.BeltPage })));

export function LeaguePage({ code, me, login, rows, playing, busy, msg, play, saveCard, seen }: GroupProps) {
  const { s, gone, off, look } = useSeason(code), [note, setNote] = useState(""), [going, setGoing] = useState(false), [name, setName] = useState(me.name.slice(0, 14)), mine = myLeagues().find((m) => m.code === code);
  useEffect(() => { if (s) seen?.({ cup: { ...weekCupOf(s.b.league, Math.min(s.now, s.b.league.wk)), name: s.b.league.name, ends: endOf(s.b.league, s.b.league.wk - 1), pin: s.b.league.pin }, rows: s.b.members.map((m) => ({ k: m.k, n: m.n, p: 0, t: 0, tee: 0, diff: 0 })), ver: s.b.ver, league: true }); else if (gone) seen?.(null); }, [s?.b.ver, gone]); // eslint-disable-line react-hooks/exhaustive-deps
  if (gone) return <div className="week"><p>That league isn't there anymore. Ask for a new link.</p></div>;
  if (!s) return <div className="week"><p>{off ? "No signal. It loads when you're back." : "Loading…"}</p></div>;
  const l = s.b.league, inIt = s.b.members.find((m) => m.k === mine?.k), over = s.now > l.wk, final = s.now === l.wk, top = final || over ? finalists(s.t) : [], playsNow = !!inIt && !over && (!final || top.some((x) => x.m.k === inIt.k)), wc = weekCupOf(l, Math.min(s.now, l.wk)), course = wc.course ? awayCourse(wc.course) : null;
  const e = myCups().find((x) => x.league === code && x.ends === wc.ends), b0 = s.boards[s.now] ?? null, b = b0 && rows ? { ...b0, rows: b0.rows.map((r) => rows.find((x) => x.k === r.k && x.t > r.t) ?? r) } : b0, row = b && inIt ? b.rows.find((r) => r.n.toLowerCase() === inIt.n.toLowerCase()) : undefined, need = final ? top.map((x) => x.m) : s.b.members, still = need.filter((m) => !b?.rows.some((r) => r.f && r.n.toLowerCase() === m.n.toLowerCase())).length;
  const go = async (join: boolean) => {
    if (going || busy) return; setGoing(true); setNote("");
    try {
      let bk = s.b; if (join) { const r = await joinLeague(code, { id: playerId(login), name: name.trim(), band: myBand() }); if (r === "full" || r === "over") { setNote(r === "full" ? `This league is full. ${MAX_CUP} players is the most.` : "This season has finished its regular weeks, so nobody new can join."); setGoing(false); return; } bk = r; look(); }
      const who = myLeagues().find((m) => m.code === code); if (!who) throw new Error("not in it"); const r = await enterWeek(code, bk, who, weekNow(bk.league)); if (r === "over") { setNote("That week just closed. The next one is opening."); look(); } else play(r.e, r.b);
    } catch { setNote("Couldn't open your round. Check your signal and try again."); }
    setGoing(false);
  };
  const champs = over ? champions(s.t, s.boards[l.wk] ?? null) : [], past = s.boards.slice(0, Math.min(s.now, l.wk)).map((x, i) => ({ i, x })).reverse(), lead = s.t.filter((x) => x.at === 1 && x.pts > 0);
  const pin = l.pin ? <p className="cup-pin">Or they can tap Join in Multiplayer and type <b>{l.pin}</b>. The number works for a day.</p> : null;
  const nine = wc.n === 18 ? "18 holes" : wc.layout === "back" ? "Back 9" : "Front 9";
  return <div className="week cup league">
    <div className="week-top"><Shield /><div><b>{l.name}</b><small>{over ? "Season over" : final ? "Championship week" : `Week ${s.now + 1} of ${l.wk}`}, {s.b.members.length} {s.b.members.length === 1 ? "player" : "players"}</small></div></div>
    {over ? <section className="lg-now won"><small>League champion{champs.length > 1 ? "s" : ""}</small><b>{champs.length ? list(champs) : "Nobody finished a round"}</b></section>
      : <section className="lg-now" style={course ? { "--lg": course.c1, "--lh": course.ink } as React.CSSProperties : undefined}><small>{final ? "Championship" : "This week"}</small><b>{cupPlace(wc)}</b><p>{nine}, any time before Sunday night. {leftOf(wc.ends)}.</p>
        {!inIt ? <div className="cup-join"><label>Your name<input value={name} maxLength={14} aria-label="Your name" autoComplete="nickname" onChange={(x) => setName(x.target.value)} /></label><button type="button" className="primary week-go" disabled={going || busy || !name.trim() || final} onClick={() => void go(true)}>{going || busy ? "Joining…" : final ? "Closed to new players" : name.trim() ? "Join and tee off" : "Add your name first"}</button></div>
          : row?.f ? <p className="lg-in" role="status">You're in at {fmtToPar(row.p)}. {still ? `${still} ${still === 1 ? "player hasn't" : "players haven't"} finished.` : "Everyone is in."}</p>
          : playsNow ? <><button type="button" className="primary week-go" disabled={going || busy} onClick={() => void go(false)}>{going || busy ? "Opening…" : row?.t || playing && playing === e?.code ? "Finish my round" : "Play my round"}</button>{still > 0 && s.b.members.length > 1 && <small>{still} of {need.length} still have to finish</small>}</>
          : <p className="lg-in">The championship is between {list(top.map((x) => x.m.n))}. Watch it here.</p>}</section>}
    {(note || msg) && <p role="alert">{note || msg}</p>}
    {!over && inIt && s.b.members.length < 2 && <><LeagueInvite code={code} l={l} />{pin}</>}
    {b && b.rows.some((r) => r.t) && <><h4>{over || final ? "Championship" : `Week ${s.now + 1}`} scores</h4><CupTable b={b} me={row?.k ?? ""} all /></>}
    {over && s.boards[l.wk]?.rows.some((r) => r.t) && <><h4>Championship scores</h4><CupTable b={s.boards[l.wk]!} me={s.boards[l.wk]!.rows.find((r) => r.n.toLowerCase() === inIt?.n.toLowerCase())?.k ?? ""} all /></>}
    <h4>Season table</h4><LeagueTable s={s} me={inIt?.k ?? ""} cut={!over && lead.length > 0} />
    {!over && lead.length > 0 && <p className="lg-key">Gold line: in the championship as it stands</p>}
    {saveCard}
    {!over && !final && inIt && s.b.members.length > 1 && s.b.members.length < MAX_CUP && <><LeagueInvite code={code} l={l} plain />{pin}</>}
    {past.some((x) => x.x?.rows.some((r) => r.f)) && <details className="lg-past"><summary>Past weeks</summary><ul>{past.map(({ i, x }) => { const w = x ? cupWinners(x.rows) : [], c = weekCupOf(l, i); return <li key={i}><b>Week {i + 1}, {cupPlace(c)}</b><span>{w.length ? `${list(w.map((r) => r.n))} ${w.length > 1 ? "tied" : "won"} at ${fmtToPar(w[0].p)}` : "Nobody finished"}</span></li>; })}</ul></details>}
    <p className="muted small">First place gets 10 points, then 8, 6, 4 and 2. Everyone else who finishes gets 1. Ties each get the full points. A week counts once it closes or everyone is in. Your best {counted(l.wk)} of {l.wk} weeks count, so you can miss {l.wk - counted(l.wk)}. Everyone plays {TEES[l.lock[0]]} tees at {DIFFS[l.lock[1]]} level. After week {l.wk}, the leaders play one 18-hole championship round at Newport for the title.</p>
  </div>;
}

/** A tournament or a league, whichever the code belongs to. */
export function GroupPage(p: GroupProps & { match: (m: Seen | string) => void }) {
  const known = leagueOf(p.code), [kind, setKind] = useState<"cup" | "league" | "belt" | "gone" | "off" | "">(known ? "league" : myBelts().some((m) => m.code === p.code) ? "belt" : myCups().some((e) => e.code === p.code) ? "cup" : "");
  useEffect(() => { if (kind && kind !== "off") return; let live = true; const look = () => { groupAt(p.code).then((k) => { if (live) { setKind(k ?? "gone"); if (!k) p.seen?.(null); } }).catch(() => { if (live) setKind("off"); }); }; look(); const again = () => { if (!document.hidden) look(); }, t = window.setInterval(again, 10_000); document.addEventListener("visibilitychange", again); window.addEventListener("online", again); return () => { live = false; window.clearInterval(t); document.removeEventListener("visibilitychange", again); window.removeEventListener("online", again); }; }, [kind]); // eslint-disable-line react-hooks/exhaustive-deps
  if (kind === "league") return <LeaguePage {...p} code={known || p.code} />;
  if (kind === "belt") return <Suspense fallback={<div className="week"><p>Loading…</p></div>}><BeltPage {...p} /></Suspense>;
  if (kind === "cup") return <CupPage {...p} playing={p.playing === p.code} />;
  return <div className="week"><p>{kind === "gone" ? "That tournament isn't there anymore. Ask for a new link." : kind === "off" ? "No signal. It loads when you're back." : "Loading…"}</p></div>;
}
export const groupTitle = (code: string, peek?: Peek | null): string => leagueOf(code) || peek?.league ? "Friends league" : peek?.belt || myBelts().some((m) => m.code === code) ? "The belt" : "Group tournament";
export const inviteLine = (b: Peek): string => { const n = b.rows.length, p = `${n} ${n === 1 ? "player" : "players"} in so far.`; return b.belt ? `${b.belt} has the belt. Win one match and it's yours. ${p}` : b.league ? `${b.cup.by} invited you to a league: one round a week, whenever you like. ${p}` : `${b.cup.by} invited you to play ${cupPlace(b.cup)}. ${p}`; };

/** The host's side. */
export function LeagueSetup({ me, login, made }: { login?: string; me: Me; made: (code: string) => void }) {
  const [by, setBy] = useState(me.name.slice(0, 14)), [title, setTitle] = useState(""), [wk, setWk] = useState<number>(8), [n, setN] = useState<9 | 18>(9), [kind, setKind] = useState<Kind>("mix"), [tee, setTee] = useState(me.tee), [diff, setDiff] = useState(me.diff), [busy, setBusy] = useState(false), [note, setNote] = useState("");
  const host = by.trim(), auto = "Sugar River League", first = firstMonday(new Date(serverNow())), days = Math.round((endOf({ first }, 0) - serverNow()) / 864e5);
  const make = async () => {
    if (busy || !host) return; setBusy(true); setNote("");
    try { const l: League = { name: (title.trim() || auto).slice(0, NAME_MAX), by: host, wk, n, kind, first, lock: [tee, diff], seed: crypto.getRandomValues(new Uint32Array(1))[0] % 1e9 }, code = await makeLeague(l, claimPin); await joinLeague(code, { id: playerId(login), name: host, band: myBand() }); made(code); } catch { setNote("Couldn't set it up. Check your signal and try again."); }
    setBusy(false);
  };
  return <div className="duel cup-new"><p className="small">A season for your group chat. One round a week at your own pace, points for where you finish, and a championship for the leaders. Up to {MAX_CUP} people.</p>
    <h4>Your name</h4><input value={by} maxLength={14} aria-label="Your name" onChange={(e) => setBy(e.target.value)} />
    <h4>League name</h4><input value={title} maxLength={NAME_MAX} placeholder={auto} aria-label="League name" onChange={(e) => setTitle(e.target.value)} />
    <h4>Season</h4><Seg label="Season" value={wk} set={setWk} options={LEAGUE_WEEKS.map((w) => [w as number, `${w} weeks`] as const)} />
    <h4>Each week</h4><Seg label="Each week" value={n} set={setN} options={[[9, "9 holes"], [18, "18 holes"]]} />
    <h4>Courses</h4><Seg label="Courses" value={kind} set={setKind} options={[["mix", "Mix"], ["home", "Newport"], ["away", "All away"]]} /><p className="muted small">{kind === "mix" ? "Newport one week, a different course the next." : kind === "home" ? "Newport every week, with new pins and wind." : "A different course every week."}</p>
    <p className="cup-lab">Everyone's tees and level</p><Seg label="Tees" value={tee} set={setTee} options={TEES.map((_, i) => [i, teeLabel(i)] as const)} /><Seg label="Level" value={diff} set={setDiff} options={DIFFS.map((d, i) => [i, d] as const)} />
    <p className="muted small">Week 1 starts now and closes Sunday night, {days} days from now.</p>
    {note && <p role="alert">{note}</p>}
    <button type="button" className="primary duel-go" disabled={busy || !host} onClick={() => void make()}>{busy ? "Setting up…" : host ? "Start the league" : "Add your name first"}</button></div>;
}
