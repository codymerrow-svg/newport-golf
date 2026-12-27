// Road to the Tour's own screens, in a TV-broadcast look: Home (what's next), Golfer (skills and bag), Season (schedule and points) and Messages.
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { schools } from "../bonus28";
import { SchoolMark } from "../SchoolMark";
import { awayCourse } from "../away";
import { fmtToPar } from "../game";
import { BRAND_NOTE, BRANDS, type Slot } from "./brands";
import { college, type College } from "./colleges";
import { AMATEUR, boxes, cash, COLLEGE, COMEBACK, dealNow, dealOffers, earned, earnings, EVENTS, gift, goalOf, golfer, HIGH_SCHOOL, item, KEEP, LEVELS, brandLevel, LONG, MATCH, matched, milestones, mine, nextEvent, newRoad, offers, openBox, overall, picks, practice, prepNow, presenter, PRIZE, QSCHOOL, rating, roadBoard, seasonTable, spotOf, TOUR, tourPoints, sideOffers, sign, signDeal, SKILLS, TERM, STEPS, TOP, toSpend, train, versus, wear, YEARS, type Board, type Item, type Result, type Road, type RoadEvent, type Row } from "./rules";
import STORY from "./story.json";
import { colorsOf } from "./colors";
import "./road.css";

const nth = (n: number) => n + (n % 100 > 10 && n % 100 < 14 ? "th" : ["th", "st", "nd", "rd"][n % 10] ?? "th");
const SLOTS: [Slot, string][] = [["driver", "Driver"], ["irons", "Irons"], ["wedges", "Wedges"], ["putter", "Putter"], ["ball", "Ball"], ["shaft", "Shafts"], ["grips", "Grips"], ["shoes", "Shoes"], ["shirt", "Shirt"], ["bag", "Bag"]];
/** The same line every time for the same golfer and event, so nothing changes on a reload. */
const line = (xs: string[], r: Road, salt: number) => xs[(Math.imul((r.seed + salt * 7919) | 0, 48271) >>> 9) % xs.length];
const say = (t: string, r: Road, brand = "") => { const c = college(r.college), w: Record<string, string> = { name: r.name.split(" ")[0], school: c?.name ?? schools[r.school][0], nick: c?.nick ?? "team", brand }; return t.replace(/\{(\w+)\}/g, (_, k: string) => w[k] ?? ""); };
const logo = (key: string) => `./road/${key}.webp`;
const dollars = (n: number) => n >= 1e6 ? `$${(n / 1e6).toFixed(n < 1e7 ? 2 : 1)} million` : `$${n.toLocaleString("en-US")}`;
const points = (n: number) => `${n} ${n === 1 ? "point" : "points"}`;
const last1 = (n: string) => n.split(" ").slice(-1)[0];
const lum = (h: string) => parseInt(h.slice(1, 3), 16) * .3 + parseInt(h.slice(3, 5), 16) * .59 + parseInt(h.slice(5, 7), 16) * .11;
const holesOf = (e: RoadEvent) => e.layout === "tryout" ? 3 : e.layout === "front" ? 9 : awayCourse(e.course)?.holes ?? 18;
const placeOf = (e: RoadEvent) => e.course === "newport" ? "Newport Golf Club" : awayCourse(e.course)?.name ?? "";
type Tab = "home" | "golfer" | "season" | "mail";
type Chapter = { title: string; rows: { e: RoadEvent; res?: Result }[] };
/** The career in chapters: school, amateur events, each Q-School and comeback run, and each PGA Tour season. */
function chapters(r: Road, next: RoadEvent | null): Chapter[] {
  const out: Chapter[] = []; let season = 0, key = "";
  const put = (e: RoadEvent, res?: Result) => { const k = e.year ? "c" + e.year : e.stage ?? "hs"; if (k !== key || e.id === "t1") { key = k; if (k === "tour") season++; out.push({ title: e.year ? `${YEARS[e.year]} year` : k === "hs" ? "High school" : k === "am" ? "Amateur circuit" : k === "q" ? "Q-School" : k === "back" ? "Comeback season" : `PGA Tour, season ${season}`, rows: [] }); } out[out.length - 1].rows.push({ e, res }); };
  for (const x of r.results) put(EVENTS.find((e) => e.id === x.ev)!, x); if (!next) return out;
  const all = next.stage === "tour" ? TOUR : next.stage === "back" ? COMEBACK : next.stage === "q" ? QSCHOOL : next.stage === "am" ? AMATEUR : next.year ? COLLEGE.filter((e) => e.year === next.year) : HIGH_SCHOOL;
  for (const e of all.slice(all.findIndex((e) => e.id === next.id))) put(e.id === next.id ? next : e); return out;
}
const mark = (x?: Result) => x ? x.place === 1 ? "w" : x.place <= TOP ? "t" : "d" : "";
const ICON: Record<Tab, string> = { home: "M4 11L12 4l8 7v9h-5v-6H9v6H4z", golfer: "M12 11a3.500 3.500 0 1 0 0-7a3.500 3.500 0 0 0 0 7M5 20c0-4 3-6.500 7-6.500s7 2.500 7 6.500", season: "M7 21V3l11 4.500L7 12", mail: "M3 6h18v12H3zM3 7l9 7 9-7" };

const GearCard = ({ it, act, label, on }: { it: Item; act: () => void; label: string; on?: boolean }) => <button type="button" className={"gear-card" + (on ? " sel" : "")} aria-pressed={on} onClick={act} style={{ "--g": it.color } as CSSProperties}><i aria-hidden="true" /><span><b>{it.name}</b><small>{it.note}</small></span><em>{label}</em></button>;
const Facts = ({ rows }: { rows: [string, ReactNode][] }) => <dl className="tv-facts">{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>;

/** A map of one hole from the course you play next, drawn by the game itself. */
const Pic = ({ id }: { id: string }) => <img className="tv-pic" src={`./road/hero/${id}.webp`} alt="" width="720" height="960" />;

function Create({ name, make, close }: { name: string; make: (r: Road) => void; close: () => void }) {
  const [n, setN] = useState(name), [s, setS] = useState(0);
  return <><div className="tv-hero short"><Pic id="granitewake" /><header className="tv-top"><button type="button" className="road-x" onClick={close} aria-label="Close">×</button></header><div className="tv-third"><h2>Road to the Tour</h2><p>High school, college, Q-School, PGA Tour</p></div></div>
    <div className="tv-body road-new"><h3>Pick your high school</h3><p>You start as a freshman with hand-me-down clubs and a shaky swing. {LONG} events stand between you and the PGA Tour.</p>
      <div className="road-schools" role="group" aria-label="High school">{schools.map((x, i) => <button key={x[0]} type="button" className={i === s ? "sel" : ""} aria-pressed={i === s} onClick={() => setS(i)}><SchoolMark i={i} /><span>{x[0]}</span></button>)}</div>
      <label className="road-name">Golfer's name<input id="road-name" value={n} maxLength={20} onChange={(e) => setN(e.target.value)} placeholder="Your golfer" /></label>
      <button type="button" className="road-go" onClick={() => make(newRoad(n, s))}>Start your career</button></div></>;
}
const ONE: Record<Slot, string> = { driver: "driver", irons: "set of irons", wedges: "set of wedges", putter: "putter", ball: "ball", shaft: "set of shafts", grips: "set of grips", shoes: "pair of shoes", shirt: "shirt", bag: "bag" };
const STYLE = { L: "They build for distance", C: "They build for control", E: "They build a bit of both" } as const;
const teach = (c: College) => `+${c.stars} ${SKILLS[c.skill].toLowerCase()} when you arrive`;

/** The top of the board, plus you and whoever is just ahead and just behind. */
function Leaders({ b }: { b: Board }) {
  const at = b.rows.findIndex((x) => x.you), show = b.rows.map((x, i) => ({ x, i })).filter(({ i }) => i < 3 || Math.abs(i - at) <= 1);
  const score = (x: Row) => fmtToPar(x.toPar);
  return <ol className="tv-board">{show.map(({ x, i }, k) => <li key={i} className={(x.you ? "me" : "") + (k && show[k - 1].i !== i - 1 ? " gap" : "")}><i>{(x.tied ? "T" : "") + x.place}</i><span>{x.you ? "You" : x.name}</span><b>{score(x)}</b></li>)}</ol>;
}

export default function RoadPage({ road, keep, start, busy, playing, resume, last, name, close }: { road: Road | undefined; keep: (r: Road | undefined) => void; start: (e: RoadEvent) => void; busy: string; playing: boolean; resume: () => void; last: Board | null; name: string; close: () => void }) {
  const [tab, setTab] = useState<Tab>("home"), [slot, setSlot] = useState<Slot | "">(""), [sure, setSure] = useState(false), [all, setAll] = useState(false), [seen, setSeen] = useState<Board | null>(null), top = useRef<HTMLDivElement>(null), n = road?.results.length ?? 0;
  useLayoutEffect(() => { top.current?.scrollTo(0, 0); }, [tab, road?.college, seen, n]);
  useEffect(() => { setSlot(""); }, [tab]);
  if (!road) return <div className="road" ref={top} role="dialog" aria-label="Road to the Tour"><Create name={name} make={keep} close={close} /></div>;
  const r = road, box = boxes(r), mail = offers(r), ev = nextEvent(r), left = toSpend(r), sc = college(r.college), res = r.results[n - 1], spot = spotOf(r.results), sides = r.side ?? [], lastSide = sides[sides.length - 1], deal = dealNow(r), dealBrand = deal && BRANDS.find((b) => b.key === deal.brand), signers = dealOffers(r), full = r.ranks.every((x) => x >= STEPS), ovr = overall(r);
  const { c1, c2 } = colorsOf(r), pale = lum(c1) < 26 ? c2 : c1, team = { "--t": pale, "--ti": lum(pale) > 140 ? "#14181b" : "#fff" } as CSSProperties;
  const stage = !sc ? schools[r.school][0] : ev?.year ? `${sc.nick} ${YEARS[ev.year].toLowerCase()}` : ev?.stage === "tour" ? "PGA Tour player" : "Turning pro";
  const who = <header className="tv-top"><span className="tv-logo">{sc ? <img src={logo(sc.key)} alt="" width="46" height="42" /> : <SchoolMark i={r.school} />}</span><span className="tv-who"><b>{r.name}</b><small>{stage}</small></span><span className="tv-ovr"><b>{ovr}</b><small>Overall</small></span><button type="button" className="road-x" onClick={close} aria-label="Close">×</button></header>;
  const shell = (body: ReactNode, tabs = true) => <div className="road" ref={top} role="dialog" aria-label="Road to the Tour" style={team}>{body}
    {tabs && <nav className="tv-tabs" aria-label="Road to the Tour">{([["home", "Home"], ["golfer", "Golfer"], ["season", "Season"], ["mail", "Messages"]] as [Tab, string][]).map(([k, t]) => { const dot = k === "golfer" ? left : k === "mail" ? mail.length + signers.length : 0; return <button key={k} type="button" className={"tab-" + k + (tab === k ? " sel" : "")} aria-current={tab === k ? "page" : undefined} onClick={() => setTab(k)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={ICON[k]} /></svg>{t}{dot > 0 && <u aria-label={k === "mail" ? `${dot} new` : `${points(dot)} to spend`}>{dot}</u>}</button>; })}</nav>}</div>;
  const hero = (e: RoadEvent | null, bar: string, title: string, sub: string) => <div className="tv-hero"><Pic id={e?.course ?? "newport"} />{who}<div className="tv-third"><span className="tv-bar">{bar}</span><h2>{title}</h2><p>{sub}</p></div></div>;
  const won = last?.ev.host ? lastSide : res, sideBox = sides.find((x) => x.place <= x.of / 2 && !x.got), opened = box.length > 0, toOpen = picks(r) - r.picked + (sideBox ? 1 : 0), showRes = !!last && !!won && last.ev.id === won.ev && last !== seen;

  // ---------- right after a round: how you did, what you earned, and your box ----------
  if (showRes || opened) {
    const b = showRes ? last! : null, side = !!b?.ev.host, fin = won!, before: Road = side ? { ...r, side: sides.slice(0, -1) } : { ...r, results: r.results.slice(0, -1) }, goal = b && !side ? goalOf(before, b.ev) : null, was = b?.ev.stage ? spotOf(before.results) : null, over = b?.ev.id === "t8" && was ? seasonTable(r, r.results.slice(was.from)) : null, gap = b ? b.mate.toPar - b.you.toPar : 0;
    const prize = !!b && !!b.ev.year && fin.place === 1 && r.owned.includes(PRIZE) && r.results.filter((x) => x.ev.startsWith("c") && x.place === 1).length === 1, cut = b?.ev.cut;
    const verdict = !b ? "" : cut ? fin.place > cut ? `You needed the top ${cut}. ${STORY.missed}` : b.ev.id === "q3" ? `You earned your PGA Tour card! ${STORY.card}` : `The top ${cut} move on, and that includes you.` : over ? `You finished ${nth(over.find((x) => x.you)!.place)} in season points. ${spot.lost ? STORY.lost : STORY.kept}` : side ? sideBox ? `You finished in the top half, so ${BRANDS.find((x) => x.key === b.ev.host)!.name} lets you pick a new ${ONE[b.ev.prize!]}.` : fin.place <= fin.of / 2 ? "" : `The top ${fin.of / 2} got to pick a new ${ONE[b.ev.prize!]}. Next time.` : prize ? "You won! LowScore Golf sent you a polo, and only winners get one." : "";
    const facts: [string, ReactNode][] = []; if (b) {
      if (b.ev.stage === "tour") facts.push(["Prize money", dollars(cash(fin.place, fin.ev))], ["Season points", tourPoints(fin.place, fin.ev)]);
      if (!side && res.team) facts.push([sc && b.ev.year ? `The ${sc.nick}` : schools[r.school][0], `${nth(res.team)} of ${b.teams.length}`]);
      facts.push([b.mate.name, gap === 0 ? "You tied" : `${gap > 0 ? "You won" : "You lost"} by ${Math.abs(gap)}`]);
      if (!side && !full) facts.push(["Skill points", `+${res.pts}`]);
      if (goal) facts.push([goal.brand.name, res.goal ? "Goal met, extra box" : "Goal missed"]);
      for (const [k, u] of Object.entries(r.use ?? {})) if (LEVELS.includes(u) && Object.values(r.gear).some((x) => x!.startsWith(k + "."))) facts.push([BRANDS.find((x) => x.key === k)!.name, `Now level ${brandLevel(u)}`]);
      const had = milestones(before); milestones(r).forEach((m, i) => { if (m.now >= m.need && had[i].now < had[i].need) facts.push(["Milestone, extra box", m.name]); });
    }
    return shell(<>{b ? <div className="tv-hero result"><Pic id={b.ev.course} />{who}<div className="tv-third"><span className="tv-bar">{b.ev.name}</span><h2><strong>{b.you.tied ? "T" : ""}{nth(fin.place)}</strong> of {fin.of}</h2><p>You shot {fin.toPar ? fmtToPar(fin.toPar) : "even par"}</p></div></div> : who}
      <div className="tv-body">{b && <div className="road-result">{verdict && <p className="tv-verdict">{verdict}</p>}<Leaders b={b} /><Facts rows={facts} />{!side && <blockquote><p>{say(line(res.place <= res.of * .25 ? STORY.good : res.place <= res.of * .6 ? STORY.ok : STORY.bad, r, n), r)}</p><cite>Coach</cite></blockquote>}</div>}
        {opened ? <><h3>{sideBox ? `Pick your ${ONE[EVENTS.find((e) => e.id === sideBox.ev)!.prize!]}` : toOpen > 1 ? `${toOpen} boxes to open` : "Open your box"}</h3><p>{toOpen > 1 ? "Keep one of these three, then open the next box." : "Keep one. The other two go back."}</p>{box.map((id) => <GearCard key={id} it={mine(r, id)!} label="Keep" act={() => keep(openBox(r, id))} />)}</> : <button type="button" className="road-go" onClick={() => setSeen(last)}>Continue</button>}</div></>, false);
  }

  if (tab === "golfer") { const me = golfer(r), owned = r.owned.map((id) => mine(r, id)).filter((x): x is Item => !!x);
    return shell(<>{who}<div className="tv-body road-skills"><h3>{left ? `${points(left)} to spend` : "Skills"}</h3><p>{left ? `Your driver goes ${me.driver} yards.` : `Your driver goes ${me.driver} yards. ${full ? "Every skill is at its best." : earned(r) ? "Play an event to earn more points." : "Finish an event to earn points."}`}</p>
      {SKILLS.map((s, i) => <div key={s} className="skill"><span>{s}</span><i aria-hidden="true">{Array.from({ length: STEPS }, (_, k) => <u key={k} className={k < r.ranks[i] ? "f" : ""} />)}</i><b>{rating(r.ranks[i])}</b>{left > 0 && <button type="button" disabled={r.ranks[i] >= STEPS} aria-label={`Add a point to ${s}`} onClick={() => keep(train(r, i))}>+</button>}</div>)}
      <h3>In the bag</h3>{!owned.length && <p>You get a box of new gear after every event.</p>}
      <div className="tv-slots">{SLOTS.map(([k, label]) => { const it = r.gear[k] ? mine(r, r.gear[k]!) : null, own = owned.filter((x) => x.slot === k).length; return own ? <button key={k} type="button" className={slot === k ? "sel" : ""} aria-expanded={slot === k} style={{ "--g": it?.color ?? "#5b6670" } as CSSProperties} onClick={() => setSlot(slot === k ? "" : k)}><b>{it?.name ?? `Old ${label.toLowerCase()}`}</b><small>{it?.note ?? "Tap to change"}</small></button> : null; })}</div>
      {slot && <section className="tv-swap"><h4>{SLOTS.find((x) => x[0] === slot)![1]}</h4>{owned.filter((x) => x.slot === slot).map((it) => <GearCard key={it.id} it={it} on={r.gear[slot] === it.id} label={r.gear[slot] === it.id ? "In use" : "Use"} act={() => keep(wear(r, it.id))} />)}</section>}
      {(() => { const m = matched(r.gear), n: Record<string, number> = {}; for (const id of Object.values(r.gear)) { const k = id!.split(".")[0]; n[k] = (n[k] ?? 0) + 1; } const top = Object.entries(n).sort((a, b) => b[1] - a[1])[0], nm = (k: string) => BRANDS.find((b) => b.key === k)!.name; return top && <p>{m ? `Matched bag: ${n[m]} pieces from ${nm(m)}. That's +${MATCH.yards} yd and 3% straighter everything.` : `Carry ${MATCH.need} pieces from one brand for a matched bag: +${MATCH.yards} yd and 3% straighter everything.${top[1] > 1 ? ` You have ${top[1]} from ${nm(top[0])}.` : ""}`}</p>; })()}
      {Object.keys(r.use ?? {}).length > 0 && <><h3>Your brands</h3><p>Play events with a brand in your bag to level it up. Level 2 makes its gear 20% better, and level 3 makes it 40% better.</p><ul className="tv-brands">{Object.entries(r.use!).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, u]) => { const lv = brandLevel(u), a = LEVELS[lv - 1], b = LEVELS[lv]; return <li key={k}><span>{BRANDS.find((x) => x.key === k)!.name}{k === deal?.brand ? <small>Under contract</small> : null}</span><i aria-hidden="true"><u style={{ width: `${b ? (u - a) * 100 / (b - a) : 100}%` }} /></i><b>{b ? `Level ${lv}, ${b - u} to go` : "Level 3, the best"}</b></li>; })}</ul></>}
      <p className="road-note">{BRAND_NOTE}</p></div></>); }

  if (tab === "season") { const now = spot.next[0] === "t" ? seasonTable(r, r.results.slice(spot.from)) : null, wins = r.results.filter((x) => x.place === 1).length, goals = milestones(r), next = goals.filter((m) => m.now < m.need);
    return shell(<>{who}<div className="tv-body"><h3>Your career</h3><Facts rows={[["Events played", n], ["Side events", sides.length], ["Wins", wins + sides.filter((x) => x.place === 1).length], ["Top fives", r.results.filter((x) => x.place <= TOP).length], ...(earnings(r) ? [["Prize money", dollars(earnings(r))] as [string, ReactNode]] : [])]} />
      <section><h4>Milestones, {goals.length - next.length} of {goals.length}</h4><p>Each one is worth a box.</p><ol className="road-past">{(all ? goals : next.slice(0, 5)).map((m) => <li key={m.name} className={m.now >= m.need ? "w" : "todo"}><i aria-hidden="true" /><span>{m.name}</span><b>{m.now >= m.need ? "Done" : m.need > 1 ? `${m.now} of ${m.need}` : ""}</b></li>)}</ol><button type="button" className="road-quiet" onClick={() => setAll(!all)}>{all ? "Show fewer" : `See all ${goals.length}`}</button></section>
      {chapters(r, ev).reverse().map((c, i) => <section key={i}><h4>{c.title}</h4><ol className="road-past">{c.rows.map(({ e, res: x }, k) => <li key={k} className={x ? mark(x) : e === ev ? "next" : "todo"}><i aria-hidden="true" /><span>{e.name}</span><b>{x ? `${nth(x.place)}, ${fmtToPar(x.toPar)}` : e === ev ? "Next" : ""}</b></li>)}</ol>
        {!i && now && spot.n > 0 && <><h4>Season points</h4><p>The top {KEEP} after {TOUR.length} events keep their cards.</p><ol className="tv-board road-table">{now.map((x, k) => <li key={k} className={(x.you ? "me" : "") + (k === KEEP - 1 ? " cut" : "")}><i>{x.place}</i><span>{x.name}</span><b>{x.pts}</b></li>)}</ol></>}</section>)}
      {sure ? <div className="road-sure"><p>This erases {r.name}'s whole career. It can't be undone.</p><div><button type="button" onClick={() => setSure(false)}>Keep it</button><button type="button" className="danger" onClick={() => { setSure(false); setTab("home"); keep(undefined); }}>Erase it</button></div></div> : <button type="button" className="road-quiet" onClick={() => setSure(true)}>Start over with a new golfer</button>}</div></>); }

  const mate = ev ? roadBoard(r, ev, [], []).mate.name : "", rival = ev ? say(line(STORY.rival, r, n), r) : "", moment = ev ? (sc && ev.year && ev.course === sc.course && ev.id !== "c1" ? STORY.home : (STORY.moments as Record<string, string>)[ev.id]) : "";
  if (tab === "mail") return shell(<>{who}<div className="tv-body">
    {mail.length > 0 ? <><h3>{mail.length === 1 ? "A college wants you" : `${mail.length} colleges want you`}</h3><p>Pick one. You play for them for four years, and you can't change your mind.</p>
      {mail.map((c) => <button key={c.key} type="button" className="offer" style={{ "--c1": c.c1, "--c2": c.c2 } as CSSProperties} onClick={() => { keep(sign(r, c.key)); setTab("home"); }}><img src={logo(c.key)} alt="" width="88" height="80" /><b>{c.name}</b><span>{c.nick}</span><q>{say((STORY.offers as Record<string, string>)[c.key] ?? "", r)}</q><small>{"★".repeat(c.stars)}<span className="off">{"★".repeat(3 - c.stars)}</span> {teach(c)}</small></button>)}<p className="road-note">{BRAND_NOTE}</p></>
      : <>{signers.length > 0 && <><h3>{signers.length} brands want to sign you</h3><p>A contract lasts {TERM} events. You get a piece of gear today, one from that brand in every box, and a goal every event that levels the brand up faster.</p>
        {signers.map((b) => { const g = gift(r, b), it = g ? mine(r, g) : null; return <button key={b.key} type="button" className="tv-deal" onClick={() => { keep(signDeal(r, b.key)); setTab("home"); }}><b>{b.name}</b><span>{b.line}.</span><small>{STYLE[b.lean]}: {b.slots.map((x) => SLOTS.find((y) => y[0] === x)![1].toLowerCase()).join(", ")}</small>{it && <em>Today: {it.name}, {it.note}</em>}</button>; })}</>}<h3>Messages</h3>{ev && <blockquote><p>{rival}</p><cite>{mate}, {ev.stage ? "your old teammate" : "your teammate"}</cite></blockquote>}{res && <blockquote><p>{say(line(res.place <= res.of * .25 ? STORY.good : res.place <= res.of * .6 ? STORY.ok : STORY.bad, r, n), r)}</p><cite>Coach, after the {EVENTS.find((e) => e.id === res.ev)!.name}</cite></blockquote>}{res?.goal && (() => { const g = goalOf({ ...r, results: r.results.slice(0, -1) }, EVENTS.find((e) => e.id === res.ev)!); return g && <blockquote><p>{say(line(STORY.sponsor, r, n), r, g.brand.name)}</p><cite>{g.brand.name}</cite></blockquote>; })()}{!res && !ev && <p>Nothing yet.</p>}</>}</div></>);

  // ---------- home ----------
  if (!ev) return shell(<>{hero(null, "High school is over", "You graduated", "Coaches watched you all season")}<div className="tv-body"><button type="button" className="road-go" onClick={() => setTab("mail")}>Read your {mail.length === 1 ? "offer" : `${mail.length} offers`}</button><p>Every offer comes with a home course and a skill they teach better than anyone.</p></div></>);
  const by = presenter(ev), prep = prepNow(r), side = playing ? [] : sideOffers(r);
  const home = !!sc && !!ev.year && ev.course === sc.course, goal = goalOf(r, ev), table = ev.stage === "tour" && spot.n ? seasonTable(r, r.results.slice(spot.from)).find((x) => x.you) : null, [w, l] = versus(r);
  const bar = ev.stage === "q" ? `Q-School, stage ${spot.n + 1} of 3` : ev.stage === "back" ? `Comeback season, event ${spot.n + 1} of 3` : ev.stage === "tour" ? `PGA Tour, event ${spot.n + 1} of ${TOUR.length}` : ev.stage === "am" ? "Amateur circuit" : ev.year ? `${YEARS[ev.year]} year${home ? ", home course" : ""}` : "High school";
  const need = ev.stage === "q" ? `Finish in the top ${ev.cut} to ${ev.id === "q3" ? "earn your PGA Tour card" : "move on"}.` : ev.stage === "back" ? "Three events, then another try at Q-School." : ev.stage === "tour" ? table ? `You're ${nth(table.place)} in points. The top ${KEEP} keep their cards.` : `The top ${KEEP} in season points keep their cards.` : `${ev.about}.`;
  const late = !!ev.stage && ev.stage !== "am", run = late ? chapters(r, ev).slice(-1)[0].rows.map((x) => ({ res: x.res, next: x.e === ev })) : Array.from({ length: LONG }, (_, i) => ({ res: r.results[i], next: i === n })), togo = run.filter((x) => !x.res).length;
  return shell(<>{hero(ev, bar, ev.name, `${placeOf(ev)}, ${holesOf(ev)} holes, ${ev.field} players${by ? `. Presented by ${by.name}` : ""}`)}
    <div className="tv-body road-home">{playing ? <button type="button" className="road-go" onClick={resume}>Keep playing</button> : <button type="button" className="road-go" disabled={!!busy} onClick={() => start(ev)}>{busy || "Play"}</button>}
      <p className="tv-need">{playing ? "Your round is waiting right where you left it." : need}</p>{ev.id === "c7" && <p className="road-note">The swing meter is less forgiving from junior year on.</p>}
      {signers.length > 0 && !playing && <button type="button" className="tv-call" onClick={() => setTab("mail")}><b>{signers.length} brands want to sign you</b><span>Pick one before you tee off</span></button>}
      {!playing && <div className="tv-prep"><h4>Practice this week</h4><div role="group" aria-label="Practice this week">{SKILLS.map((x, i) => <button key={x} type="button" className={prep === i ? "sel" : ""} aria-pressed={prep === i} onClick={() => keep(practice(r, i))}>{x}</button>)}</div><p>{prep < 0 ? "Pick one and you'll be better at it for your next event." : `You're sharper than usual with ${["the driver", "full shots", "wedges", "the putter"][prep]} for your next event.`}</p></div>}
      <Facts rows={[...(ev.stage === "tour" ? [["Win", `${dollars(cash(1, ev.id))}, ${tourPoints(1, ev.id)} points`] as [string, ReactNode]] : []), ...(full ? [] : [["Top five", "Extra skill point"] as [string, ReactNode]]), ...(goal ? [[goal.text, `Box from ${goal.brand.name}`] as [string, ReactNode]] : []), ...(deal && dealBrand ? [["Contract", `${dealBrand.name}, ${deal.at + TERM - n} ${deal.at + TERM - n === 1 ? "event" : "events"} left`] as [string, ReactNode]] : [])]} />
      {side.length > 0 && <div className="tv-side"><h4>Got time for a side event?</h4><p>Play one of these first. Finish in the top 10 and pick your prize.</p>{side.map((x) => <button key={x.id} type="button" disabled={!!busy} onClick={() => start(x)}><b>{x.name}</b><span>{placeOf(x)}, 9 holes. {x.about}.</span><em>Pick a {ONE[x.prize!]} from {presenter(x)!.name} and others</em></button>)}</div>}
      <div className="tv-vs"><div><b>{last1(r.name)}</b><small>{w + l ? `${w} ${w === 1 ? "win" : "wins"}` : "You"}</small></div><em>vs</em><div><b>{last1(mate)}</b><small>{w + l ? `${l} ${l === 1 ? "win" : "wins"}` : ev.stage ? "Old teammate" : "Teammate"}</small></div><p>{rival}</p></div>
      <div className="tv-run" role="img" aria-label={`${run.length - togo} of ${run.length} events played`}><div>{run.map((x, i) => <i key={i} className={x.res ? mark(x.res) : x.next ? "nx" : ""} />)}</div><p><span>{run.length - togo} played</span><span>{late ? `${togo} left` : `PGA Tour card in ${togo} ${togo === 1 ? "event" : "events"}`}</span></p></div>
      {(ev.stage || moment) && <p className="tv-moment">{!last && spot.next === "a1" ? STORY.grad : moment}</p>}<p className="tv-credit">{awayCourse(ev.course)?.short ?? ""}</p></div></>);
}
