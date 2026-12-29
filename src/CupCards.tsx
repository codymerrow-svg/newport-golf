// This phone's group tournaments on the Multiplayer page, each with its leaders in their own colors.
import { useEffect, useState } from "react";
import { bandHex } from "./bands";
import { dropCup, loadCup, myCups, over, type CupBoard, type CupRow } from "./cup";
import { cupPlace, cupWinners } from "./CupPage";
import { fmtToPar } from "./game";
import { ranked, type Placed } from "./weeklyOpen";

const SPARE = ["#3b4654", "#55606d"];
export function CupCards({ open, live }: { open: (code: string) => void; live: { code: string; rows: CupRow[] | null } | null }) {
  const [boards, setBoards] = useState<Record<string, CupBoard>>({}), [, redraw] = useState(0), l = myCups().filter((e) => Date.now() < e.ends + 7 * 864e5).slice(0, 6), codes = l.map((e) => e.code).join();
  useEffect(() => { let on = true; const look = () => { if (document.hidden) return; for (const c of codes.split(",").filter(Boolean)) void loadCup(c).then((b) => { if (on && b) setBoards((x) => ({ ...x, [c]: b })); }).catch(() => { /* the card stays plain */ }); }; look(); const t = window.setInterval(look, 30_000); return () => { on = false; window.clearInterval(t); }; }, [codes]);
  return l.length ? <ul className="mc-list">{l.map((e) => {
    const b = boards[e.code], rows = b && live?.code === e.code && live.rows ? b.rows.map((r) => live.rows!.find((x) => x.k === r.k && x.t > r.t) ?? r) : b?.rows, all = rows ? ranked(rows) as (Placed & { r: CupRow })[] : [], mine = all.find((x) => x.r.k === e.k), shut = !!b && over(b.cup), top = all.slice(0, 3), show = mine && !top.includes(mine) ? [...top.slice(0, 2), mine] : top, won = shut && rows ? cupWinners(rows) : [];
    const go = !!b && !shut && !mine?.r.f;
    return <li key={e.code} className={"cup-card" + (go ? " hot" : "")}><div className="mc-h"><h3>{e.name}</h3><button type="button" className={go ? "mc-go" : "mc-lite"} onClick={() => open(e.code)}>{go ? "Play" : "See it"}</button><button type="button" className="mc-x" aria-label={`Remove ${e.name}`} onClick={() => { if (shut || window.confirm("Take this tournament off your list? Your score stays on its leaderboard, and the link gets you back in.")) { dropCup(e.code); redraw((n) => n + 1); } }}>×</button></div>
      {show.length > 0 && <button type="button" className="mc-rows" aria-label={`Open ${e.name}`} onClick={() => open(e.code)}>{show.map((x) => <span key={x.r.k} className={x === mine ? "me" : ""} style={{ background: x.r.b ? bandHex(x.r.b[0]) : x === mine ? "#d81f46" : SPARE[x.i % 2] }}><b>{x.at ? `${x.at}. ` : ""}{x.r.n}</b><em>{x.r.f ? "Done" : x.r.t ? `thru ${x.r.t}` : "not started"}</em><u>{x.r.t ? fmtToPar(x.r.p) : "–"}</u></span>)}</button>}
      <small>{!b ? "Checking…" : won.length ? `${won.map((r) => r.n).join(" and ")} ${won.length > 1 ? "tied" : "won"}` : shut ? "Closed" : `${cupPlace(b.cup)}, ${b.rows.length} ${b.rows.length === 1 ? "player" : "players"}`}</small></li>;
  })}</ul> : null;
}
