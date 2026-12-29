// Group tournament on screen: setting one up, joining from the group chat's link, and the live leaderboard.
import { useEffect, useState } from "react";
import { awayCourse } from "./away";
import { bandHex, myBand } from "./bands";
import { enterCup, loadCup, makeCup, MAX_CUP, myCups, OPEN_DAYS, over, playerId, type Cup, type CupBoard, type CupRow, type Entry } from "./cup";
import { DIFFS, teeLabel, TEES } from "./engine/engine";
import { Browse, count, Seg, WherePick, whereOf, backOf, duelPlace, type Where } from "./DuelPage";
import { claimPin, serverNow } from "./duelnet";
import { nth } from "./field";
import { fmtToPar } from "./game";
import { ranked, type Placed } from "./weeklyOpen";

export const CUP_URL = "https://codymerrow-svg.github.io/newport-golf/cup/#cup=";
const holesOf = (c: Cup) => c.n === 9 && !c.course ? (c.back ? "Back 9" : "Front 9") : `${c.n} holes`;
export const cupPlace = (c: Pick<Cup, "course" | "map">): string => duelPlace(c);
const leftOf = (ends: number): string => { const h = (ends - serverNow()) / 3600e3; return h <= 0 ? "Closed" : h < 1 ? "Closes within the hour" : h < 48 ? `${Math.round(h)} hours left` : `${Math.round(h / 24)} days left`; };
/** Everyone tied for the lead among the finished rounds. */
export const cupWinners = (rows: CupRow[]): CupRow[] => { const f = rows.filter((r) => r.f), low = Math.min(...f.map((r) => r.p)); return f.filter((r) => r.p === low); };
export const cupDone = (b: Pick<CupBoard, "cup" | "rows">): boolean => over(b.cup);
const names = (l: { n: string }[]) => l.length < 2 ? l[0]?.n ?? "" : l.slice(0, -1).map((r) => r.n).join(", ") + " and " + l[l.length - 1].n;

/** Drops the link in a group chat through the phone's own share sheet. */
export function CupInvite({ code, c, plain }: { code: string; c: Cup; plain?: boolean }) {
  const [said, setSaid] = useState(""), url = CUP_URL + code, text = `${c.name}: ${cupPlace(c)}, ${holesOf(c)}. Tap the link, play your round, and see who wins.`;
  const send = async () => {
    if (typeof navigator.share === "function") { try { await navigator.share({ text, url }); return; } catch (e) { if ((e as Error)?.name === "AbortError") return; } }
    try { await navigator.clipboard.writeText(`${text}\n${url}`); setSaid("Copied. Paste it in your group chat"); } catch { setSaid(url); }
  };
  return <button type="button" className={plain ? "cup-share" : "primary duel-go"} onClick={() => void send()}>{said || (plain ? "Invite more people" : "Send to a group chat")}</button>;
}
export function CupTable({ b, me, all }: { b: Pick<CupBoard, "cup" | "rows">; me: string; all?: boolean }) {
  const l = ranked(b.rows) as (Placed & { r: CupRow })[], show = all ? l : l.slice(0, 8);
  return <table className="week-table cup-table"><thead><tr><th>Place</th><th>Player</th><th>Thru</th><th>Score</th></tr></thead><tbody>{show.map(({ r, at }) => <tr key={r.k} className={r.k === me ? "you" : ""}><td>{at || "–"}</td><td style={r.b ? { boxShadow: `inset 7px 0 0 ${bandHex(r.b[0])}` } : undefined}>{r.n}{!b.cup.lock && <small>{TEES[r.tee]}, {DIFFS[r.diff]}</small>}</td><td>{r.f ? "F" : r.t || "–"}</td><td>{r.t ? fmtToPar(r.p) : "–"}</td></tr>)}
    {!l.length && <tr><td colSpan={4} className="week-none">Nobody is in yet.</td></tr>}</tbody></table>;
}

/** One tournament: join it, play it, watch it. */
export function CupPage({ code, me, login, rows, playing, busy, msg, play, saveCard, seen }: { code: string; /** This golfer's name, tees and level. */ me: { name: string; tee: number; diff: number }; login?: string; /** Newest lines this phone has mid-round. */ rows: CupRow[] | null; /** The round is open on this phone. */ playing: boolean; busy: boolean; msg: string; play: (e: Entry, b: CupBoard) => void; /** Offered to guests once their round is in. */ seen?: (b: CupBoard | null) => void; saveCard?: React.ReactNode }) {
  const [b, setB] = useState<CupBoard | null>(null), [gone, setGone] = useState(false), [off, setOff] = useState(false), [note, setNote] = useState(""), [going, setGoing] = useState(false), [name, setName] = useState(me.name.slice(0, 14)), [tee, setTee] = useState(me.tee), [diff, setDiff] = useState(me.diff), [, tick] = useState(0);
  const e = myCups().find((x) => x.code === code), board = b && rows ? { ...b, rows: b.rows.map((r) => rows.find((x) => x.k === r.k && x.t > r.t) ?? r) } : b, mine = board?.rows.find((r) => r.k === e?.k), shut = !!b && over(b.cup);
  useEffect(() => {
    let live = true; const look = () => { if (document.hidden) return; loadCup(code).then((x) => { if (!live) return; if (x) setB(x); else setGone(true); setOff(false); seen?.(x); }).catch(() => { if (live) setOff(true); }); };
    look(); const t = window.setInterval(look, 20_000); document.addEventListener("visibilitychange", look); return () => { live = false; window.clearInterval(t); document.removeEventListener("visibilitychange", look); };
  }, [code]);
  const join = async () => {
    if (going || !name.trim()) return; setGoing(true); setNote("");
    try { const r = await enterCup(code, { id: playerId(login), name: name.trim(), tee, diff, band: myBand() }); if (r === "full") setNote(`This one is full. ${MAX_CUP} players is the most.`); else if (r === "over") setNote("This tournament has closed."); else { setB(r.b); tick((n) => n + 1); play(r.e, r.b); } } catch { setNote("Couldn't join. Check your signal and try again."); }
    setGoing(false);
  };
  if (gone) return <div className="week"><p>That tournament isn't there anymore. Ask for a new link.</p></div>;
  if (!b || !board) return <div className="week"><p>{off ? "No signal. It loads when you're back." : "Loading…"}</p></div>;
  const c = b.cup, course = c.course ? awayCourse(c.course) : null, l = ranked(board.rows), spot = l.find((x) => x.r.k === e?.k), won = cupWinners(board.rows), inIt = board.rows.length, still = board.rows.filter((r) => !r.f).length;
  const pin = c.pin ? <p className="cup-pin">Or they can tap Join in Multiplayer and type <b>{c.pin}</b>. The number works for a day.</p> : null;
  return <div className="week cup">
    <div className="week-top" style={course ? { background: `linear-gradient(120deg, ${course.c1}, #0b0b0c)` } : undefined}><div><b>{c.name}</b><small>{cupPlace(c)}, {holesOf(c)}</small><small>Set up by {c.by}. {leftOf(c.ends)}</small></div></div>
    {shut ? <p className="week-in" role="status">{won.length ? `${names(won)} ${won.length > 1 ? "tied" : "won"} at ${fmtToPar(won[0].p)}` : "Closed before anyone finished"}</p>
      : mine?.f ? <p className="week-in" role="status">You're in at {fmtToPar(mine.p)}{spot?.at ? `, ${spot.at[0] === "T" ? `tied for ${nth(+spot.at.slice(1))}` : nth(+spot.at)}` : ""}{still ? ". " + (still === 1 ? "1 player is" : `${still} players are`) + " still out" : ""}</p>
      : mine && e ? <button type="button" className="primary week-go" disabled={busy} onClick={() => play(e, b)}>{busy ? "Opening…" : mine.t || playing ? "Finish my round" : "Tee off"}</button>
      : inIt >= MAX_CUP ? <p className="week-in">This one is full</p>
      : <section className="cup-join"><label>Your name<input value={name} maxLength={14} aria-label="Your name" autoComplete="nickname" onChange={(x) => setName(x.target.value)} /></label>
        {c.lock ? <p>Everyone plays {TEES[c.lock[0]]} tees at {DIFFS[c.lock[1]]} level.</p> : <><label>Tees<Seg label="Tees" value={tee} set={setTee} options={TEES.map((t, i) => [i, t] as const)} /></label><label>Level<Seg label="Level" value={diff} set={setDiff} options={DIFFS.map((d, i) => [i, d] as const)} /></label></>}
        <button type="button" className="primary week-go" disabled={going || busy || !name.trim()} onClick={() => void join()}>{going || busy ? "Joining…" : name.trim() ? "Join and tee off" : "Add your name first"}</button></section>}
    {(note || msg) && <p role="alert">{note || msg}</p>}
    {mine?.f && saveCard}
    {!shut && e && inIt <= 1 && <><CupInvite code={code} c={c} />{pin}</>}
    <CupTable b={board} me={e?.k ?? ""} all />
    {!shut && e && inIt > 1 && inIt < MAX_CUP && <><CupInvite code={code} c={c} plain />{pin}</>}
    <p className="muted small">Everyone gets the same course, pins and wind, and one round. Play at your own pace, stop any time, and finish before it closes. Up to {MAX_CUP} players. It stays off the regular leaderboard and your handicap.</p>
  </div>;
}

/** The host's side. */
export function CupSetup({ me, login, made }: { login?: string; me: { name: string; tee: number; diff: number }; made: (code: string) => void }) {
  const [by, setBy] = useState(me.name.slice(0, 14)), [title, setTitle] = useState(""), [w, setW] = useState<Where>({ course: "", layout: "front" }), [browsing, setBrowsing] = useState(false), [days, setDays] = useState<number>(3), [same, setSame] = useState(false), [tee, setTee] = useState(me.tee), [diff, setDiff] = useState(me.diff), [busy, setBusy] = useState(false), [note, setNote] = useState("");
  const host = by.trim(), auto = host ? `${host}${/s$/i.test(host) ? "'" : "'s"} Open` : "The Group Open";
  const make = async () => {
    if (busy || !host) return; setBusy(true); setNote("");
    try { const c: Cup = { name: (title.trim() || auto).slice(0, 24), by: host, ...whereOf(w), layout: w.layout, back: backOf(w), n: count(w), seed: Math.floor(Math.random() * 1e9), ends: Math.round(serverNow() + days * 864e5), ...(same ? { lock: [tee, diff] as [number, number] } : {}) }, r = await makeCup(c, claimPin); await enterCup(r.code, { id: playerId(login), name: host, tee, diff, band: myBand() }); made(r.code); } catch { setNote("Couldn't set it up. Check your signal and try again."); }
    setBusy(false);
  };
  if (browsing) return <Browse w={w} set={setW} back={() => setBrowsing(false)} />;
  return <div className="duel cup-new"><p className="small">One link for the whole group chat. Up to {MAX_CUP} people play the same course at their own pace, on one live leaderboard.</p>
    <h4>Your name</h4><input value={by} maxLength={14} aria-label="Your name" onChange={(e) => setBy(e.target.value)} />
    <h4>Tournament name</h4><input value={title} maxLength={24} placeholder={auto.slice(0, 24)} aria-label="Tournament name" onChange={(e) => setTitle(e.target.value)} />
    <WherePick w={w} set={setW} browse={() => setBrowsing(true)} />
    <h4>Open for</h4><Seg label="Open for" value={days} set={setDays} options={OPEN_DAYS.map((d) => [d as number, d === 1 ? "1 day" : `${d} days`] as const)} />
    <h4>Tees and level</h4><Seg label="Tees and level" value={same ? "same" : "own"} set={(x) => setSame(x === "same")} options={[["own", "Everyone picks"], ["same", "Same for all"]]} />
    <p className="cup-lab">{same ? "Everyone's tees and level" : "Your tees and level"}</p><><Seg label="Tees" value={tee} set={setTee} options={TEES.map((t, i) => [i, teeLabel(i)] as const)} /><Seg label="Level" value={diff} set={setDiff} options={DIFFS.map((d, i) => [i, d] as const)} /></>
    {note && <p role="alert">{note}</p>}
    <button type="button" className="primary duel-go" disabled={busy || !host} onClick={() => void make()}>{busy ? "Setting up…" : host ? "Create tournament" : "Add your name first"}</button></div>;
}
