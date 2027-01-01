// This phone's group tournaments on the Multiplayer page, each with its leaders in their own colors.
import { useEffect, useState } from "react";
import { bandHex } from "./bands";
import { dropCup, loadCup, myCups, over, patchCup, type CupBoard, type CupRow } from "./cup";
import { cupPlace, cupWinners } from "./CupPage";
import { fmtToPar } from "./game";
import { dropLeague, endOf, myLeagues, patchLeague, weekNow } from "./league";
import { Shield, useSeason } from "./LeaguePage";
import { ranked, type Placed } from "./weeklyOpen";

const SPARE = ["#3b4654", "#55606d"];
export function CupCards({ open, live }: { open: (code: string) => void; live: { code: string; rows: CupRow[] | null } | null }) {
  const [boards, setBoards] = useState<Record<string, CupBoard>>({}), [, redraw] = useState(0), l = myCups().filter((e) => !e.league && Date.now() < e.ends + 7 * 864e5).slice(0, 6), codes = l.map((e) => e.code).join();
  useEffect(() => { let on = true; const look = () => { if (document.hidden) return; for (const c of codes.split(",").filter(Boolean)) void loadCup(c).then((b) => { if (on && b) setBoards((x) => ({ ...x, [c]: b })); }).catch(() => { /* the card stays plain */ }); }; look(); const t = window.setInterval(look, 30_000); return () => { on = false; window.clearInterval(t); }; }, [codes]);
  return l.length ? <ul className="mc-list">{l.map((e) => {
    const b = boards[e.code], rows = b && live?.code === e.code && live.rows ? b.rows.map((r) => live.rows!.find((x) => x.k === r.k && x.t > r.t) ?? r) : b?.rows, all = rows ? ranked(rows) as (Placed & { r: CupRow })[] : [], mine = all.find((x) => x.r.k === e.k), shut = !!b && over(b.cup), top = all.slice(0, 3), show = mine && !top.includes(mine) ? [...top.slice(0, 2), mine] : top, won = shut && rows ? cupWinners(rows) : [];
    const go = !!b && !shut && !mine?.r.f;
    return <li key={e.code} className={"cup-card" + (go ? " hot" : "")}><div className="mc-h"><h3>{e.name}</h3><button type="button" className={go ? "mc-go" : "mc-lite"} onClick={() => open(e.code)}>{go ? "Play" : "See it"}</button><button type="button" className="mc-x" aria-label={`Remove ${e.name}`} onClick={() => { if (shut || window.confirm("Take this tournament off your list? Your score stays on its leaderboard, and the link gets you back in.")) { dropCup(e.code); redraw((n) => n + 1); } }}>×</button></div>
      {show.length > 0 && <button type="button" className="mc-rows" aria-label={`Open ${e.name}`} onClick={() => open(e.code)}>{show.map((x) => <span key={x.r.k} className={x === mine ? "me" : ""} style={{ background: x.r.b ? bandHex(x.r.b[0]) : x === mine ? "#d81f46" : SPARE[x.i % 2] }}><b>{x.at ? `${x.at}. ` : ""}{x.r.n}</b><em>{x.r.f ? "Done" : x.r.t ? `thru ${x.r.t}` : "not started"}</em><u>{x.r.t ? fmtToPar(x.r.p) : "–"}</u></span>)}</button>}
      <small>{!b ? "Checking…" : won.length ? `${won.map((r) => r.n).join(" and ")} ${won.length > 1 ? "tied" : "won"}` : shut ? "Closed" : `${cupPlace(b.cup)}, ${b.rows.length} ${b.rows.length === 1 ? "player" : "players"}`}</small></li>;
  })}</ul> : null;
}

/** This phone's leagues: the week, who leads, and a way in. */
function LeagueCard({ code, open, gone }: { code: string; open: (code: string) => void; gone: () => void }) {
  const { s, off } = useSeason(code, 60_000), mine = myLeagues().find((m) => m.code === code); if (!mine) return null; const l = mine.l, now = weekNow(l), done = now > l.wk, me = s?.b.members.find((m) => m.k === mine.k), row = s?.boards[now]?.rows.find((r) => r.n.toLowerCase() === me?.n.toLowerCase()), go = !done && now < l.wk && !!s && !row?.f, top = s?.t.slice(0, 3) ?? [], my = s?.t.find((x) => x.m.k === mine.k), show = my && !top.includes(my) ? [...top.slice(0, 2), my] : top;
  return <li className={"cup-card league-card" + (go ? " hot" : "")}><div className="mc-h"><Shield size={30} /><h3>{l.name}</h3><button type="button" className={go ? "mc-go" : "mc-lite"} onClick={() => open(code)}>{go ? "Play" : "See it"}</button><button type="button" className="mc-x" aria-label={`Remove ${l.name}`} onClick={() => { if (done || window.confirm("Take this league off your list? Your results stay in its table, and the link gets you back in.")) { dropLeague(code); gone(); } }}>×</button></div>
    {show.length > 0 && <button type="button" className="mc-rows" aria-label={`Open ${l.name}`} onClick={() => open(code)}>{show.map((x, i) => <span key={x.m.k} className={x === my ? "me" : ""} style={{ background: x.m.b ? bandHex(x.m.b[0]) : x === my ? "#d81f46" : SPARE[i % 2] }}><b>{x.pts ? `${x.tied ? "T" : ""}${x.at}. ` : ""}{x.m.n}</b><em>{x.played ? `${x.played} ${x.played === 1 ? "week" : "weeks"}` : "no weeks yet"}</em><u>{x.pts}</u></span>)}</button>}
    <small>{done ? "Season over" : now === l.wk ? "Championship week" : `Week ${now + 1} of ${l.wk}`}{off ? ". No signal" : s && !done ? `, ${s.b.members.length} ${s.b.members.length === 1 ? "player" : "players"}` : ""}</small></li>;
}
export function LeagueCards({ open }: { open: (code: string) => void }) {
  const [, redraw] = useState(0), l = myLeagues().filter((m) => Date.now() < endOf(m.l, m.l.wk) + 14 * 864e5); return l.length ? <ul className="mc-list">{l.map((m) => <LeagueCard key={m.code} code={m.code} open={open} gone={() => redraw((n) => n + 1)} />)}</ul> : null;
}

/** One line on the main menu: a tournament round still to play, or the result of one that just closed. */
export function CupNudge({ open, skip }: { open: (code: string) => void; /** The one in progress, which has its own button. */ skip: string }) {
  const now = Date.now(), l = myCups().filter((e) => !e.league), next = l.filter((e) => !e.done && e.ends > now && e.code !== skip).sort((a, b) => a.ends - b.ends)[0], ended = l.find((e) => e.ends <= now && e.ends > now - 7 * 864e5 && !e.seen), [b, setB] = useState<CupBoard | null>(null);
  useEffect(() => { if (!ended) return; let live = true; loadCup(ended.code).then((x) => { if (live) setB(x); }).catch(() => { /* next time */ }); return () => { live = false; }; }, [ended?.code]);
  if (ended && b && over(b.cup)) { const w = cupWinners(b.rows), won = w.some((r) => r.k === ended.k); return <button type="button" className="home-turn" onClick={() => { patchCup(ended.code, { seen: true }); open(ended.code); }}><b>{!w.length ? `${ended.name} has closed` : won ? w.length > 1 ? `You tied for the win` : "You won!" : `${w.map((r) => r.n).join(" and ")} won`}</b><small>{ended.name}. Tap for the final board</small></button>; }
  const lg = myLeagues().filter((m) => m.code !== skip).map((m) => ({ m, w: weekNow(m.l) })).filter(({ m, w }) => w < m.l.wk && !myCups().some((e) => e.league === m.code && e.done && e.ends === endOf(m.l, w))).sort((a, b) => endOf(a.m.l, a.w) - endOf(b.m.l, b.w))[0], crown = myLeagues().find((m) => m.code !== skip && (m.seen ?? 0) < (weekNow(m.l) > m.l.wk ? 2 : 1) && weekNow(m.l) >= m.l.wk && now < endOf(m.l, m.l.wk) + 7 * 864e5);
  if (crown && !next && !lg) return <button type="button" className="home-turn" onClick={() => { patchLeague(crown.code, { seen: weekNow(crown.l) > crown.l.wk ? 2 : 1 }); open(crown.code); }}><b>{crown.l.name}</b><small>{weekNow(crown.l) > crown.l.wk ? "Season over. See who won" : "It's championship week"}</small></button>;
  if (lg && (!next || endOf(lg.m.l, lg.w) < next.ends)) { const h = Math.max(1, Math.round((endOf(lg.m.l, lg.w) - now) / 36e5)); return <button type="button" className="home-turn" onClick={() => open(lg.m.code)}><b>{lg.m.l.name}</b><small>Your week {lg.w + 1} round is waiting. {h < 48 ? `${h} hour${h === 1 ? "" : "s"}` : `${Math.round(h / 24)} days`} left</small></button>; }
  if (!next) return null; const h = Math.max(1, Math.round((next.ends - now) / 36e5));
  return <button type="button" className="home-turn" onClick={() => open(next.code)}><b>{next.name}</b><small>Your round is waiting. {h < 48 ? `${h} hour${h === 1 ? "" : "s"}` : `${Math.round(h / 24)} days`} left</small></button>;
}
