// The belt on screen: starting one, playing for it, the page before a title match, how it came out, and everyone who has held it.
import { useEffect, useRef, useState } from "react";
import { bandHex, myBand } from "./bands";
import { Seg } from "./DuelPage";
import { BELT_NAME, challenge, days, daysText, daysToPlay, holder, joinBelt, KEEP_DAYS, loadBelt, makeBelt, myBelts, nameIn, outcome, type BeltBook } from "./belt";
import { MAX_CUP, playerId } from "./cup";
import { CUP_URL } from "./CupPage";
import type { Duel } from "./duel";
import { claimPin, type Seen } from "./duelnet";
import { DIFFS, teeLabel, TEES } from "./engine/engine";
import type { GroupProps } from "./LeaguePage";
import "./belt.css";

export const BeltPic = ({ small }: { small?: boolean }) => <img className="belt-pic" src={small ? "./belt/small.webp" : "./belt/big.webp"} width="1000" height="465" alt="" />;
const away = (n: number) => n < 1 ? "since today" : `for ${daysText(n)}`, times = (n: number) => n === 1 ? "once" : n === 2 ? "twice" : `${n} times`;

function Invite({ code, name, plain }: { code: string; name: string; plain?: boolean }) {
  const [said, setSaid] = useState(""), url = CUP_URL + code, text = `${name}: one belt for all of us. Beat whoever has it and it's yours. Tap the link to get in.`;
  const send = async () => { if (typeof navigator.share === "function") { try { await navigator.share({ text, url }); return; } catch (e) { if ((e as Error)?.name === "AbortError") return; } } try { await navigator.clipboard.writeText(`${text}\n${url}`); setSaid("Copied. Paste it in your group chat"); } catch { setSaid(url); } };
  return <button type="button" className={plain ? "cup-share" : "primary duel-go"} onClick={() => void send()}>{said || (plain ? "Invite more people" : "Send to a group chat")}</button>;
}

export function BeltPage({ code, me, login, busy, msg, saveCard, seen, match }: GroupProps & { /** Opens a title match: a new one, or one already on this phone. */ match: (m: Seen | string) => void }) {
  const [b, setB] = useState<BeltBook | null>(null), [gone, setGone] = useState(false), [off, setOff] = useState(false), [going, setGoing] = useState(false), [note, setNote] = useState(""), [name, setName] = useState(me.name.slice(0, 14)), look = useRef(() => {});
  useEffect(() => { let live = true; look.current = () => { if (!document.hidden) loadBelt(code).then((x) => { if (!live) return; setOff(false); if (x) setB(x); else setGone(true); }).catch(() => { if (live) setOff(true); }); }; const f = () => look.current(); f(); const t = window.setInterval(f, 20_000); document.addEventListener("visibilitychange", f); window.addEventListener("online", f); return () => { live = false; window.clearInterval(t); document.removeEventListener("visibilitychange", f); window.removeEventListener("online", f); }; }, [code]);
  useEffect(() => { if (b) seen?.({ cup: { name: b.belt.name, by: b.belt.by, course: "", layout: b.belt.n === 18 ? "all" : "front", back: false, n: b.belt.n, seed: 1, ends: Date.now() + 1e10, lock: b.belt.lock, ...(b.belt.pin ? { pin: b.belt.pin } : {}) }, rows: b.members.map((m) => ({ k: m.k, n: m.n, p: 0, t: 0, tee: 0, diff: 0 })), ver: b.ver, belt: holder(b)?.n ?? b.belt.by }); else if (gone) seen?.(null); }, [b?.ver, gone]); // eslint-disable-line react-hooks/exhaustive-deps
  if (gone) return <div className="week"><p>That belt isn't there anymore. Ask for a new link.</p></div>;
  if (!b) return <div className="week"><p>{off ? "No signal. It loads when you're back." : "Loading…"}</p></div>;
  const mine = myBelts().find((m) => m.code === code), inIt = b.members.find((m) => m.k === mine?.k), h = holder(b)!, r = b.log[b.log.length - 1], yours = !!inIt && h.k === inIt.k, n = days(r.at), bt = b.bout, rival = bt ? nameIn(b, bt.k) : "", left = daysToPlay(b), wait = going || busy;
  const act = async (f: () => Promise<void>) => { if (wait) return; setGoing(true); setNote(""); try { await f(); } catch { setNote("That didn't go through. Check your signal and try again."); } setGoing(false); };
  const join = () => act(async () => { const x = await joinBelt(code, { id: playerId(login), name: name.trim(), band: myBand() }); if (x === "full") setNote(`This belt already has ${MAX_CUP} people, and that's the most.`); else setB(x); });
  const play = () => act(async () => { const x = await challenge(code); if (x === "busy") { setNote("Somebody got there first. You're next."); look.current(); } else if (x === "yours") look.current(); else match(x); });
  const pin = b.belt.pin ? <p className="cup-pin">Or they can tap Join in Multiplayer and type <b>{b.belt.pin}</b>. The number works for a day.</p> : null;
  return <div className="week cup belt">
    <section className="belt-top"><h3>{yours ? "You have the belt" : `${h.n} has the belt`}</h3><p>{n < 1 ? "Since today" : daysText(n)}.{r.d ? yours ? ` You've kept it ${times(r.d)}.` : ` Kept it ${times(r.d)}.` : ""}</p><BeltPic />
      {!inIt ? <div className="cup-join"><label>Your name<input value={name} maxLength={14} aria-label="Your name" autoComplete="nickname" onChange={(x) => setName(x.target.value)} /></label><button type="button" className="primary week-go" disabled={wait || !name.trim()} onClick={() => void join()}>{wait ? "Joining…" : name.trim() ? "I want that belt" : "Add your name first"}</button></div>
        : bt && (yours || bt.k === inIt.k) ? <><p className="belt-say">{yours ? `${rival} wants your belt.` : `You're playing ${h.n} for it.`}</p><button type="button" className="primary week-go" disabled={wait} onClick={() => match(bt.code)}>{wait ? "Opening…" : yours ? "Defend it" : "Open the match"}</button></>
        : bt ? <p className="belt-say" role="status">{rival} is playing {h.n} for it right now. You can go next.</p>
        : yours ? b.members.length < 2 ? <p className="belt-say">Nobody can take it until somebody joins.</p> : <p className="belt-say">{left !== null ? left > 0 ? `${nameIn(b, b.duck!.k)} is waiting on you. Play somebody in the next ${daysText(left).toLowerCase()} or lose it.` : "Somebody is about to take it from you." : "It's yours until somebody beats you."}</p>
        : <button type="button" className="primary week-go" disabled={wait} onClick={() => void play()}>{wait ? "Setting it up…" : `Play ${h.n} for it`}</button>}</section>
    {(note || msg) && <p role="alert">{note || msg}</p>}
    {inIt && b.members.length < 2 && <><Invite code={code} name={b.belt.name} />{pin}</>}
    <dl className="belt-facts"><div><dt>Where</dt><dd>Newport Golf Club</dd></div><div><dt>Holes</dt><dd>{b.belt.n === 18 ? "18" : "Front 9"}</dd></div><div><dt>Everybody plays</dt><dd>{teeLabel(b.belt.lock[0])}, {DIFFS[b.belt.lock[1]]}</dd></div><div><dt>A tie</dt><dd>{yours ? "You keep" : `${h.n} keeps`} it</dd></div></dl>
    <h4>Who's held it</h4><ol className="belt-log">{[...b.log].reverse().map((x, i, all) => { const m = b.members.find((y) => y.k === x.k)!, to = i ? all[i - 1].at : undefined; return <li key={x.at + x.k} className={i ? "" : "now"} style={{ boxShadow: `inset 7px 0 0 ${m.b ? bandHex(m.b[0]) : "#f2c14e"}` }}><b>{m.n}</b><span>{daysText(days(x.at, to))}</span><small>{x.how}{x.d ? `, kept it ${times(x.d)}` : ""}</small></li>; })}</ol>
    {saveCard}
    {inIt && b.members.length > 1 && <><p className="belt-in">{b.members.length} people are in: {b.members.map((m) => m.n).join(", ")}.</p>{b.members.length < MAX_CUP && <><Invite code={code} name={b.belt.name} plain />{pin}</>}</>}
    <p className="muted small">Lowest score takes the belt, and a tie means the holder keeps it. You each play on your own time. Once a challenger finishes, the holder has a day to tee off or the match doesn't count. If the holder goes {KEEP_DAYS} days without playing anybody, it goes to the last person they left waiting. Title matches stay off the leaderboard and your handicap.</p>
  </div>;
}

/** The page both players see before they tee off. */
export function BeltIntro({ d, go }: { d: Duel; go: () => void }) {
  const mine = myBelts().find((m) => m.code === d.belt), [c, h] = d.players, me = d.seat ?? 0, n = mine?.since ? days(mine.since) : 0, ref = useRef<HTMLButtonElement>(null); useEffect(() => { ref.current?.focus({ preventScroll: true }); }, []);
  return <div className="belt-intro" role="dialog" aria-modal="true" aria-label={`For the belt: ${c.name} against ${h.name}`}><img className="belt-bg" src="./road/gear/launch.webp" alt="" /><h2>For the belt</h2><BeltPic />
    <div className="belt-vs"><div style={{ background: bandHex(h.band?.[0] ?? 0) }}><small>Champion</small><b>{h.name}</b><span>{n < 1 ? "Got it today" : `Held it ${daysText(n)}`}</span></div><div style={{ background: bandHex(c.band && c.band[0] !== (h.band?.[0] ?? 0) ? c.band[0] : 4) }}><small>Challenger</small><b>{c.name}</b><span>{d.players[0].holes.length} holes, low score</span></div></div>
    <button ref={ref} type="button" className="primary" onClick={go}>{me === 1 ? "Defend it" : "Tee off"}</button></div>;
}
/** On the result: who has it now. */
export function BeltEnd({ d }: { d: Duel }) {
  const r = outcome(d), [c, h] = d.players, me = d.seat ?? 0; useEffect(() => { void loadBelt(d.belt!).catch(() => { /* the next look settles it */ }); }, [d.code]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!r) return <section className="belt-end"><BeltPic /><h3>{h.name} still has the belt</h3><p>That match doesn't count.</p></section>;
  return <section className={"belt-end" + (r.won === (me === 0) ? " won" : "")}><BeltPic /><h3>{r.won ? me === 0 ? "You took the belt" : `${c.name} took your belt` : me === 1 ? "You kept the belt" : `${h.name} keeps the belt`}</h3><p>{r.won ? me === 0 ? `${r.how}. It's on your card now.` : "Go get it back." : me === 1 ? "Next." : `${h.name} turned you back. You can try again any time.`}</p></section>;
}
/** In the Match Center. */
export function BeltCards({ open }: { open: (code: string) => void }) { const l = myBelts(); return l.length ? <ul className="mc-list">{l.map((m) => <li key={m.code} className="belt-card"><button type="button" onClick={() => open(m.code)}><BeltPic small /><span><b>{m.name}</b><small>{m.held ? `Yours ${away(days(m.held))}` : m.who ? `${m.who} has had it ${away(days(m.since))}` : "Tap to look"}</small></span></button></li>)}</ul> : null; }

/** Starting one. */
export function BeltSetup({ me, login, made }: { login?: string; me: { name: string; tee: number; diff: number }; made: (code: string) => void }) {
  const [by, setBy] = useState(me.name.slice(0, 14)), [title, setTitle] = useState(""), [n, setN] = useState<9 | 18>(18), [tee, setTee] = useState(me.tee), [diff, setDiff] = useState(me.diff), [busy, setBusy] = useState(false), [note, setNote] = useState(""), host = by.trim(), auto = "The Newport Belt";
  const make = async () => { if (busy || !host) return; setBusy(true); setNote(""); try { made(await makeBelt({ name: (title.trim() || auto).slice(0, BELT_NAME), by: host, n, lock: [tee, diff] }, { id: playerId(login), band: myBand() }, claimPin)); } catch { setNote("Couldn't set it up. Check your signal and try again."); } setBusy(false); };
  return <div className="duel cup-new belt-new"><BeltPic /><p>One belt for your whole group chat. Beat whoever has it and it's yours. Somebody has to start with it, so that's you.</p>
    <h4>Your name</h4><input value={by} maxLength={14} aria-label="Your name" onChange={(e) => setBy(e.target.value)} />
    <h4>Belt name</h4><input value={title} maxLength={BELT_NAME} placeholder={auto} aria-label="Belt name" onChange={(e) => setTitle(e.target.value)} />
    <h4>Title matches</h4><Seg label="Title matches" value={n} set={setN} options={[[9, "Front 9"], [18, "18 holes"]]} />
    <p className="cup-lab">Everyone's tees and level</p><Seg label="Tees" value={tee} set={setTee} options={TEES.map((_, i) => [i, teeLabel(i)] as const)} /><Seg label="Level" value={diff} set={setDiff} options={DIFFS.map((x, i) => [i, x] as const)} />
    {note && <p role="alert">{note}</p>}<button type="button" className="primary duel-go" disabled={busy || !host} onClick={() => void make()}>{busy ? "Setting up…" : host ? "Start the belt" : "Add your name first"}</button></div>;
}
