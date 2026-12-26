import { useMemo, useState } from "react";
import type { CSSProperties } from "react";
import { TEES, type RoundRec } from "./engine/engine";
import { Award, Crest, EV_ART } from "./Emblems";
import { doneWithMedals, medalFor, medalScores, nth, placeOf, type Place } from "./field";
import { fmtToPar } from "./game";
import { bestIn, EVENTS, trophies, unlocked, type Event } from "./season";
import { TOURS } from "./tours";
import { BADGES, GROUPS } from "./badges";

export interface CareerView { done: string[]; medals: Map<string, Place>; count: number; }
/** Medals for all 155 events, worked out once per change. */
export function useCareer(done: string[], rounds: RoundRec[], pars: number[]): CareerView {
  return useMemo(() => { const all = doneWithMedals(done, rounds, pars), medals = new Map<string, Place>(); for (const e of EVENTS) { const m = medalFor(e, all, rounds, pars); if (m) medals.set(e.id, m); } return { done: all, medals, count: medals.size }; }, [done, rounds.length]); // eslint-disable-line react-hooks/exhaustive-deps
}
interface EvProps { v: CareerView; rounds: RoundRec[]; pars: number[]; playing: string | undefined; start: (e: Event) => void; }
export function EventCard({ ev, v, rounds, pars, playing, start }: EvProps & { ev: Event }) {
  const i = EVENTS.indexOf(ev), open = unlocked(i, v.done), medal = v.medals.get(ev.id), best = bestIn(ev, rounds, pars), art = EV_ART[ev.id];
  const lock = ev.tour !== undefined && trophies(v.done) < TOURS[ev.tour].need ? `Opens with this tour at ${TOURS[ev.tour].need} trophies` : ev.tour !== undefined ? `Win ${ev.step! - 1} ${ev.step === 2 ? "trophy" : "trophies"} in this tour to unlock` : `Finish top three in ${ev.requires ? EVENTS.find((e) => e.id === ev.requires)!.name : EVENTS.slice(0, i).reverse().find((e) => !e.requires)?.name} to unlock`;
  return <div className={"ev career-ev" + (medal ? " won" : "") + (open ? "" : " locked")} style={{ "--c1": art.c1, "--c2": art.c2 } as CSSProperties}>
    <Crest id={ev.id} size={50} dim={!open} />
    <div className="ev-main"><b>{ev.name}</b><small>{ev.blurb}</small><small>{ev.start ? "Back nine" : ev.holes === 9 ? "Front nine" : "18 holes"} · {TEES[ev.tee]} tees · {ev.diff} · +{ev.xp} XP</small>
      {open ? <small className="ev-need"><span>Medals</span>{medalScores(ev).map((x, k) => <i key={k} className={"m" + (k + 1)}>{fmtToPar(x)}</i>)}{best !== null ? <span>Your best {fmtToPar(best)}, {nth(placeOf(ev, best))}</span> : null}</small> : <small className="ev-lock">{lock}</small>}</div>
    <Award id={ev.id} place={medal ?? 0} size={58} />
    {open && <button onClick={() => start(ev)} disabled={playing === ev.id}>{playing === ev.id ? "Playing now" : medal ? "Play again" : "Play"}</button>}
  </div>;
}
export function TourList(p: EvProps) {
  const [open, setOpen] = useState(-1), have = trophies(p.v.done);
  return <div className="tours">{TOURS.map((t, i) => { const evs = EVENTS.filter((e) => e.tour === i), n = evs.filter((e) => p.v.medals.has(e.id)).length, locked = have < t.need, on = open === i;
    return <div key={t.id} className={"tour-box" + (locked ? " locked" : "") + (n === 10 ? " swept" : "")} style={{ "--c1": t.c1, "--c2": t.c2 } as CSSProperties}>
      <button type="button" className="tour-top" aria-expanded={on} onClick={() => setOpen(on ? -1 : i)}><span><b>{t.name}</b><small>{locked ? `Opens at ${t.need} trophies. You have ${have}.` : t.line}</small></span><strong>{n}/10</strong></button>
      <div className="tour-bar" aria-hidden="true"><i style={{ width: n * 10 + "%" }} /></div>
      {on && <div className="season">{evs.map((ev) => <EventCard key={ev.id} ev={ev} {...p} />)}</div>}
    </div>; })}</div>;
}
export function TrophyCase({ v }: { v: CareerView }) {
  const [all, setAll] = useState(false), won = EVENTS.filter((e) => v.medals.has(e.id)), show = (es: Event[]) => <div className="case">{es.map((e) => <div key={e.id} className={v.medals.has(e.id) ? "has" : ""}><Award id={e.id} place={v.medals.get(e.id) ?? 0} size={66} /><small>{EV_ART[e.id].award}</small></div>)}</div>;
  return <>{won.length ? show(won) : <p className="small">Empty for now. Finish top three in any Local Legend event to win its trophy.</p>}
    <button type="button" className="see-all" aria-expanded={all} onClick={() => setAll(!all)}>{all ? "Hide the ones you haven't won" : `See all ${EVENTS.length} trophies`}</button>
    {all && [["The original fifteen", EVENTS.filter((e) => e.tour === undefined)] as const, ...TOURS.map((t, i) => [t.name, EVENTS.filter((e) => e.tour === i)] as const)].map(([n, es]) => <div key={n}><h4>{n} · {es.filter((e) => v.medals.has(e.id)).length} of {es.length}</h4>{show(es)}</div>)}</>;
}
export function BadgeWall({ got }: { got: string[] }) {
  const g = new Set(got), card = (b: typeof BADGES[number]) => <div key={b.id} className={g.has(b.id) ? "badge got" : "badge"}><b>{b.name}</b><small>{b.how}</small></div>;
  return <><p className="muted small">{got.length} of {BADGES.length} earned</p>
    {got.length > 0 ? <div className="badges">{BADGES.filter((b) => g.has(b.id)).slice(-6).map(card)}</div> : <p className="small">Finish a round and the first ones show up here.</p>}
    {GROUPS.map((x) => { const bs = BADGES.filter((b) => b.group === x); return <details key={x} className="badge-group"><summary><span>{x}</span><b>{bs.filter((b) => g.has(b.id)).length}/{bs.length}</b></summary><div className="badges">{bs.slice().sort((a, b) => +g.has(b.id) - +g.has(a.id)).map(card)}</div></details>; })}</>;
}
