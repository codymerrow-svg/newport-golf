// The Multiplayer page: every match as a live scoreboard, in each player's own color, with the ways to start one underneath.
import { lazy, Suspense, useEffect, useState } from "react";
import { giveUp, PalInput, Nudge, quitAsk, RecordList, type MatchState } from "./DuelPage";
import { dropMatch, matches, patchMatch, records } from "./duelnet";
import { fmtToPar } from "./game";
import { nth } from "./field";
import { loadWeek, ranked, thisWeek, type WeekRow } from "./weeklyOpen";
import { weekPlace } from "./WeekPage";
import { CupCards, LeagueCards } from "./CupCards";
import { myLeagues } from "./league";
import { myBelts } from "./belt";
const BeltCards = lazy(() => import("./BeltPage").then((m) => ({ default: m.BeltCards })));
import { myCups, type CupRow } from "./cup";

// Outlines from Phosphor Icons, fill style. MIT License, Copyright (c) 2023 Phosphor Icons (public/licenses/phosphor.txt).
const ICONS = {
  join: "M116.25,112h31.5l-8,32h-31.5ZM224,48V208a16,16,0,0,1-16,16H48a16,16,0,0,1-16-16V48A16,16,0,0,1,48,32H208A16,16,0,0,1,224,48Zm-16,56a8,8,0,0,0-8-8H168.25l7.51-30.06a8,8,0,0,0-15.52-3.88L151.75,96h-31.5l7.51-30.06a8,8,0,0,0-15.52-3.88L103.75,96H64a8,8,0,0,0,0,16H99.75l-8,32H56a8,8,0,0,0,0,16H87.75l-7.51,30.06a8,8,0,0,0,5.82,9.7,8.13,8.13,0,0,0,2,.24,8,8,0,0,0,7.75-6.06L104.25,160h31.5l-7.51,30.06a8,8,0,0,0,5.82,9.7A8.13,8.13,0,0,0,136,200a8,8,0,0,0,7.75-6.06L152.25,160H192a8,8,0,0,0,0-16H156.25l8-32H200A8,8,0,0,0,208,104Z",
  friends: "M64.12,147.8a4,4,0,0,1-4,4.2H16a8,8,0,0,1-7.8-6.17,8.35,8.35,0,0,1,1.62-6.93A67.79,67.79,0,0,1,37,117.51a40,40,0,1,1,66.46-35.8,3.94,3.94,0,0,1-2.27,4.18A64.08,64.08,0,0,0,64,144C64,145.28,64,146.54,64.12,147.8Zm182-8.91A67.76,67.76,0,0,0,219,117.51a40,40,0,1,0-66.46-35.8,3.94,3.94,0,0,0,2.27,4.18A64.08,64.08,0,0,1,192,144c0,1.28,0,2.54-.12,3.8a4,4,0,0,0,4,4.2H240a8,8,0,0,0,7.8-6.17A8.33,8.33,0,0,0,246.17,138.89Zm-89,43.18a48,48,0,1,0-58.37,0A72.13,72.13,0,0,0,65.07,212,8,8,0,0,0,72,224H184a8,8,0,0,0,6.93-12A72.15,72.15,0,0,0,157.19,182.07Z",
  pass: "M176,16H80A24,24,0,0,0,56,40V216a24,24,0,0,0,24,24h96a24,24,0,0,0,24-24V40A24,24,0,0,0,176,16ZM80,32h96a8,8,0,0,1,8,8v8H72V40A8,8,0,0,1,80,32Zm96,192H80a8,8,0,0,1-8-8v-8H184v8A8,8,0,0,1,176,224Z",
  band: "M200.77,53.89A103.27,103.27,0,0,0,128,24h-1.07A104,104,0,0,0,24,128c0,43,26.58,79.06,69.36,94.17A32,32,0,0,0,136,192a16,16,0,0,1,16-16h46.21a31.81,31.81,0,0,0,31.2-24.88,104.43,104.43,0,0,0,2.59-24A103.28,103.28,0,0,0,200.77,53.89ZM84,168a12,12,0,1,1,12-12A12,12,0,0,1,84,168Zm0-56a12,12,0,1,1,12-12A12,12,0,0,1,84,112Zm44-24a12,12,0,1,1,12-12A12,12,0,0,1,128,88Zm44,24a12,12,0,1,1,12-12A12,12,0,0,1,172,112Z",
  text: "M128,24A104,104,0,0,0,36.18,176.88L24.83,210.93a16,16,0,0,0,20.24,20.24l34.05-11.35A104,104,0,1,0,128,24ZM84,140a12,12,0,1,1,12-12A12,12,0,0,1,84,140Zm44,0a12,12,0,1,1,12-12A12,12,0,0,1,128,140Zm44,0a12,12,0,1,1,12-12A12,12,0,0,1,172,140Z",
  league: "M216,32H40A16,16,0,0,0,24,48v64c0,72,57,108,104,128,47-20,104-56,104-128V48A16,16,0,0,0,216,32ZM112,184V72l64,32-48,24v56Z",
  belt: "M248,88H200L176,56H80L56,88H8a0,0,0,0,0,0,0v80a0,0,0,0,0,0,0H56l24,32h96l24-32h48ZM40,140a12,12,0,1,1,12-12A12,12,0,0,1,40,140Zm120,20H148v12H108V160H96V100l14,8,18-24,18,24,14-8Zm56-20a12,12,0,1,1,12-12A12,12,0,0,1,216,140Z",
  cup: "M232.07,186.76a80,80,0,0,0-62.5-114.17A80,80,0,1,0,23.93,138.76l-7.27,24.71a16,16,0,0,0,19.87,19.87l24.71-7.27a80.39,80.39,0,0,0,25.18,7.35,80,80,0,0,0,108.34,40.65l24.71,7.27a16,16,0,0,0,19.87-19.86Zm-16.25,1.47L224,216l-27.76-8.17a8,8,0,0,0-6,.63,64.05,64.05,0,0,1-85.87-24.88A79.93,79.93,0,0,0,174.7,89.71a64,64,0,0,1,41.75,92.48A8,8,0,0,0,215.82,188.23Z",
  week: "M232,64H208V48a8,8,0,0,0-8-8H56a8,8,0,0,0-8,8V64H24A16,16,0,0,0,8,80V96a40,40,0,0,0,40,40h3.65A80.13,80.13,0,0,0,120,191.61V216H96a8,8,0,0,0,0,16h64a8,8,0,0,0,0-16H136V191.58c31.94-3.23,58.44-25.64,68.08-55.58H208a40,40,0,0,0,40-40V80A16,16,0,0,0,232,64ZM48,120A24,24,0,0,1,24,96V80H48v32q0,4,.39,8ZM232,96a24,24,0,0,1-24,24h-.5a81.81,81.81,0,0,0,.5-8.9V80h24Z",
};
const Icon = ({ k }: { k: keyof typeof ICONS }) => <svg viewBox="0 0 256 256" aria-hidden="true"><path d={ICONS[k]} fill="currentColor" /></svg>;
type To = "cup" | "league" | "belt" | "new" | "join" | "pass" | "friends" | "week" | "band";

export function MatchCenter({ cup, live: cupLive, back, go, asks, states, plays, play, pass, open, gone, busy, rows, me }: { /** Opens a group tournament. */ cup: (code: string) => void; /** The one being played on this phone. */ live: { code: string; rows: CupRow[] | null } | null; back: () => void; go: (to: To) => void; /** Friend requests to answer. */ asks: number; states: MatchState[]; /** Invites from friends. */ plays: { code: string; name: string }[]; play: (code: string) => void; pass: (code: string) => void; open: (code: string) => void; /** A match was quit from here. */ gone: (code: string) => void; busy: boolean; /** The weekly leaderboard, if it's the round in hand. */ rows: WeekRow[] | null; /** Name key, or "" when signed out. */ me: string }) {
  const [, redraw] = useState(0), [fail, setFail] = useState(""), [adding, setAdding] = useState(false), [naming, setNaming] = useState<{ code: string; to: string } | null>(null), [board, setBoard] = useState<WeekRow[] | null>(null);
  useEffect(() => { let on = true; loadWeek(thisWeek()).then((b) => { if (on) setBoard(b.rows); }).catch(() => { /* the week's line stays plain */ }); return () => { on = false; }; }, []);
  const st = new Map(states.map((s) => [s.code, s])), rank = (c: string) => { const s = st.get(c); return s?.wants === "turn" ? 0 : s?.wants === "play" ? 1 : s?.wants === "result" ? 2 : s && !s.done ? 3 : 4; };
  const all = matches().map((m) => ({ m, s: st.get(m.code) })).sort((a, b) => rank(a.m.code) - rank(b.m.code) || b.m.at - a.m.at), live = all.filter(({ m, s }) => !(s?.done ?? m.done) || s?.wants === "result"), past = all.filter((x) => !live.includes(x)), hot = live.filter((x) => x.s?.wants), rest = live.filter((x) => !x.s?.wants);
  const x = async (m: typeof all[number]["m"], s?: MatchState) => {
    setFail(""); if (!(s?.done ?? m.done) && m.vs) { if (!window.confirm(quitAsk({ players: m.vs.split(/, | and /).map((name) => ({ name })) }, s?.free))) return; try { await giveUp(m.code, m.seat); } catch { setFail(m.code); return; } gone(m.code); }
    else { if (!(s?.done ?? m.done) && !window.confirm("Remove this match? You can only get back in with the invite link.")) return; dropMatch(m.code); } redraw((n) => n + 1);
  };
  const X = ({ m, s }: typeof all[number]) => <button type="button" className="mc-x" aria-label={`${s && !s.done && s.joined ? "Quit" : "Remove"} match with ${m.vs || "a friend"}`} onClick={() => { void x(m, s); }}>×</button>;
  const card = ({ m, s }: typeof all[number]) => {
    const vs = m.vs || s?.vs || "", title = s?.belt && s.wants === "play" ? `${vs} wants your belt` : s?.wants === "turn" ? "Your turn" : s?.wants === "play" ? "Your round" : s?.wants === "result" ? "Match over" : vs ? s ? `Waiting on ${vs}` : `vs ${vs}` : m.to ? `Waiting for ${m.to}` : "Waiting for a friend";
    return <li key={m.code} className={s?.wants ? "hot" : ""}><div className="mc-h"><h3>{title}</h3>{s?.wants || !s?.joined ? <button type="button" className={s?.wants ? "mc-go" : "mc-lite"} disabled={busy} onClick={() => open(m.code)}>{s?.wants === "result" ? "See it" : s?.wants ? "Play" : "Open"}</button> : <Nudge code={m.code} own={s.own} className="mc-lite" />}<X m={m} s={s} /></div>
      {s?.joined && <button type="button" className="mc-rows" disabled={busy} aria-label={`Open match with ${vs}. ${s.line}`} onClick={() => open(m.code)}>{s.rows.map((r, i) => <span key={i} className={r.me ? "me" : ""} style={{ background: r.c }}><b>{r.n}</b><em>{r.info}</em><u>{r.s}</u></span>)}</button>}
      <small>{s?.joined ? s.wants === "result" ? s.line : <>{s.about}{s.note && <strong>{s.note}</strong>}</> : s?.line ?? m.line ?? "Checking…"}</small>{s && !s.joined && !s.done && !vs && (naming?.code === m.code ? <PalInput auto value={naming.to} set={(to) => setNaming({ code: m.code, to })} done={(to) => { patchMatch(m.code, { to: to || undefined }); setNaming(null); }} /> : <button type="button" className="mc-name" onClick={() => setNaming({ code: m.code, to: m.to ?? "" })}>{m.to ? "Change name" : "Who's it for? Add a name"}</button>)}{fail === m.code && <p role="alert">No signal, so you're still in. Try again in a moment.</p>}</li>;
  };
  const week = rows ?? board, spots = week ? ranked(week) : [], mine = spots.find((r) => r.r.k === me), out = spots.filter((r) => r.r.t).length, at = mine?.at ? `${mine.at[0] === "T" ? "Tied " : ""}${nth(Number(mine.at.replace("T", "")))} of ${out}` : out ? `${out} on the board` : "Be first on the board";
  const list = (xs: typeof live) => xs.length > 0 && <ul className="mc-list">{xs.map(card)}</ul>;
  if (adding) return <div className="home mc" role="dialog" aria-label="New match"><header><h2>New match</h2><button type="button" className="mc-close" aria-label="Back" onClick={() => setAdding(false)}>×</button></header>
    <div key="new" className="mc-body mc-new">{([["Each on your own phone", [["new", "text", "Private match", "Text or iMessage a friend", "#d81f46", "newport"], ["friends", "friends", "Challenge a friend", "Pick someone from your friends list", "#1565a8", "claremont"], ["cup", "cup", "Group tournament", "One link for a group chat, up to 24", "#0f6b3c", "granitewake"], ["league", "league", "Friends league", "A round a week, points and a champion", "#20387a", "heronbell"], ["belt", "belt", "The belt", "Beat whoever has it and it's yours", "#17573b", "newport"]]], ["All in one place", [["pass", "pass", "Pass one phone", "2 to 4 people", "#7b2fa8", "cathedral"]]], ["Everyone in the game", [["week", "week", "Newport Weekly", "One round, one try", "#8f5b00", "rosinwood"]]]] as const).map(([h, l]) => <section key={h} style={{ flexGrow: l.length }}><h4>{h}</h4>{l.map(([to, k, a, b, c, pic]) => <button key={a} type="button" onClick={() => go(to)} style={{ backgroundImage: `linear-gradient(90deg, ${c} 42%, ${c}b0 72%, ${c}40), url(./road/hero/${pic}.webp)`, backgroundColor: c }}><Icon k={k} /><span><b>{a}</b><small>{b}</small></span><i aria-hidden="true">›</i></button>)}</section>)}</div></div>;
  return <div className="home mc" role="dialog" aria-label="Multiplayer"><header><h2>Match Center</h2><button type="button" className="mc-close" aria-label="Back" onClick={back}>×</button></header>
    <div key="list" className="mc-body">
      {plays.length > 0 && <ul className="mc-list">{plays.map((p) => <li key={p.code} className="hot"><div className="mc-h"><h3>{p.name}</h3><button type="button" className="mc-go" disabled={busy} onClick={() => play(p.code)}>Play</button><button type="button" className="mc-x" aria-label={`Turn down ${p.name}`} onClick={() => pass(p.code)}>×</button></div><small>Challenged you to a match</small></li>)}</ul>}
      {list(hot)}
      {myBelts().length > 0 && <Suspense fallback={null}><BeltCards open={cup} /></Suspense>}
      <LeagueCards open={cup} />
      <CupCards open={cup} live={cupLive} />
      <button type="button" className="mc-week" onClick={() => go("week")}><Icon k="week" /><span><b>Newport Weekly</b><small>{at}, ends Sunday</small><small>{mine?.r.t ? mine.r.t < 18 ? `You've played ${mine.r.t} holes` : "Your round is in" : `At ${weekPlace(thisWeek())}`}</small></span>{mine?.r.t ? <u>{fmtToPar(mine.r.p)}</u> : null}</button>
      {list(rest)}
      {!live.length && !plays.length && !myCups().length && !myLeagues().length && !myBelts().length && <p className="mc-none">No matches yet. Start one and it shows up here, live.</p>}
      {past.length > 0 && <details><summary>Finished matches ({past.length})</summary><ul className="mc-list mc-past">{past.map(({ m, s }) => <li key={m.code}><button type="button" disabled={busy} onClick={() => open(m.code)}><b>{m.vs ? `vs ${m.vs}` : m.to ? `Invite to ${m.to}` : "Unused invite"}</b><small>{s?.line ?? m.line ?? "Finished"}</small></button><X m={m} s={s} /></li>)}</ul></details>}
      <RecordList rows={records()} />
    </div>
    <footer><button type="button" className="mc-big" onClick={() => setAdding(true)}>New match</button>
      <nav>{([["join", "Join"], ["friends", "Friends"], ["pass", "One phone"], ["band", "Call sign"]] as const).map(([to, l]) => <button key={to} type="button" aria-label={to === "friends" && asks ? `Friends, ${asks} waiting for your answer` : l} onClick={() => go(to)}><Icon k={to} /><span>{l}</span>{to === "friends" && asks > 0 && <i>{asks}</i>}</button>)}</nav></footer></div>;
}
