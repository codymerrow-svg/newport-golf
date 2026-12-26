// The locker: your career at a glance. Shirt, bag, clubs, cup and mail all come from what you've earned.
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { schools } from "../bonus28";
import { SchoolMark } from "../SchoolMark";
import { fmtToPar } from "../game";
import { BRAND_NOTE, type Slot } from "./brands";
import { college, type College } from "./colleges";
import { boxes, earned, EVENTS, golfer, HIGH_SCHOOL, item, LONG, nextEvent, newRoad, offers, openBox, sign, SKILLS, STEPS, TOP, toSpend, train, wear, type Board, type Item, type Road, type RoadEvent } from "./rules";
import { colorsOf, shade } from "./colors";
import "./road.css";

const nth = (n: number) => n + (n % 100 > 10 && n % 100 < 14 ? "th" : ["th", "st", "nd", "rd"][n % 10] ?? "th");
const SLOTS: [Slot, string][] = [["driver", "Driver"], ["irons", "Irons"], ["wedges", "Wedges"], ["putter", "Putter"], ["ball", "Ball"], ["shaft", "Shafts"], ["grips", "Grips"], ["shoes", "Shoes"], ["shirt", "Shirt"], ["bag", "Bag"]];

function Scene({ r, mail }: { r: Road; mail: boolean }) {
  const { c1, c2 } = colorsOf(r), of = (s: Slot) => (r.gear[s] ? item(r.gear[s]!) : null), dull = "#8d857d", shirt = of("shirt")?.color ?? c1, bag = of("bag")?.color ?? "#6f675f", drv = of("driver")?.color ?? dull, iron = of("irons")?.color ?? dull, putt = of("putter")?.color ?? dull, shoe = of("shoes")?.color;
  const best = r.results.length ? Math.min(...r.results.filter((x) => x.ev !== "hs1").map((x) => x.place), 99) : 99, cup = best === 1 ? "#e8b93a" : best === 2 ? "#c9d0d6" : best === 3 ? "#c98a55" : "";
  return <svg className="locker-art" viewBox="26 78 338 430" aria-hidden="true">
    <rect x="-400" y="78" width="1200" height="430" fill="#3a2a24" /><rect x="-400" y="78" width="1200" height="8" fill="#261a16" />
    <g fill="#4b3830">{[-142, -30, 82, 194, 306, 418, 530].map((x) => <rect key={x} x={x} y="86" width="4" height="398" />)}</g>
    <rect x="-400" y="182" width="1200" height="12" fill="#b0563f" /><rect x="-400" y="194" width="1200" height="8" fill="#261a16" />
    <g transform="translate(44 112)"><ellipse cx="42" cy="68" rx="46" ry="5" fill="#261a16" /><path d="M4 56C4 22 26 8 48 10C68 12 78 30 78 56Z" fill={c1} /><path d="M48 10C68 12 78 30 78 56H52C56 38 54 22 48 10Z" fill={shade(c1, .78)} /><path d="M2 54C20 48 44 50 60 58C70 63 58 70 44 68C28 66 8 66 2 62Z" fill={c2} /></g>
    {cup ? <g transform="translate(158 122)"><path d="M10 6C-6 4 -4 26 15 26M54 6C70 4 68 26 49 26" fill="none" stroke={cup} strokeWidth="5" /><path d="M10 0H54L50 34C46 48 18 48 14 34Z" fill={cup} /><path d="M32 0H54L50 34C48 41 40 45 32 45Z" fill={shade(cup, .82)} /><rect x="27" y="44" width="10" height="10" fill={shade(cup, .82)} /><rect x="16" y="53" width="32" height="8" fill="#5b4238" /></g>
      : <g transform="translate(150 150)"><ellipse cx="40" cy="31" rx="38" ry="4" fill="#261a16" />{[0, 1, 2].map((i) => <circle key={i} cx={20 + i * 20} cy="21" r="10" fill={["#f4f1ea", "#e7e2d8", "#d9d3c6"][i]} />)}</g>}
    {mail && <g transform="translate(262 118)"><rect y="12" width="78" height="52" rx="3" fill="#f1ead9" /><path d="M0 14L39 44L78 14" fill="none" stroke="#b9ab8c" strokeWidth="3" /><circle cx="39" cy="44" r="9" fill="#c43c2c" /></g>}
    <path d="M-400 226H800" stroke="#c9c2bb" strokeWidth="6" strokeLinecap="round" />
    <g transform="translate(50 224)"><path d="M72 6C72 -4 60 -2 62 6L72 18" fill="none" stroke="#c9c2bb" strokeWidth="4" /><path d="M50 22L72 16L94 22L138 44L126 92L112 86V232H32V86L18 92L6 44Z" fill={shirt} /><path d="M72 16L94 22L138 44L126 92L112 86V232H72Z" fill={shade(shirt, .8)} /><path d="M50 22L72 50L94 22L84 19L72 34L60 19Z" fill="#fff" /><path d="M72 50V232" stroke={shade(shirt, .6)} strokeWidth="3" /><path d="M84 78L92 70L100 78V94L92 102L84 94Z" fill={c2} /><path d="M6 44L18 92L32 86L30 76L16 81Z" fill={c2} opacity=".9" /><path d="M138 44L126 92L112 86L114 76L128 81Z" fill={c2} opacity=".9" /></g>
    {shoe && <g transform="translate(66 462)"><path d="M0 20V6C8 6 14 4 18 0C24 8 38 10 46 14V20Z" fill={shoe} /><path d="M0 20H46V24H0Z" fill="#fff" /><path d="M54 20V6C62 6 68 4 72 0C78 8 92 10 100 14V20Z" fill={shoe} /><path d="M54 20H100V24H54Z" fill="#fff" /></g>}
    <g transform="translate(232 246)"><g stroke="#d9d4ce" strokeWidth="5" strokeLinecap="round"><path d="M30 60V8" /><path d="M48 60V-4" /><path d="M66 60V12" /><path d="M84 60V2" /></g><path d="M18 4H34V16H24C18 16 16 8 18 4Z" fill={iron} /><path d="M34 -12H54C60 -10 58 4 48 4H40C32 4 30 -8 34 -12Z" fill={drv} /><path d="M56 8H70V20H62C56 20 54 12 56 8Z" fill={iron} /><path d="M74 -6H98V4H74Z" fill={putt} /><path d="M14 54H102L94 226H22Z" fill={bag} /><path d="M58 54H102L94 226H58Z" fill={shade(bag, .8)} /><rect x="12" y="48" width="92" height="16" rx="8" fill="#ece8e2" /><rect x="30" y="126" width="56" height="70" rx="8" fill={shade(bag, 1.2)} /><path d="M30 146H86" stroke="#ece8e2" strokeWidth="3" /><path d="M104 80C128 100 122 170 98 190" fill="none" stroke="#ece8e2" strokeWidth="7" /></g>
    <ellipse cx="290" cy="478" rx="58" ry="7" fill="#261a16" /><rect x="-400" y="484" width="1200" height="12" fill="#b0563f" /><rect x="-400" y="496" width="1200" height="12" fill="#261a16" />
  </svg>;
}
const GearCard = ({ it, act, label, on }: { it: Item; act: () => void; label: string; on?: boolean }) => <button type="button" className={"gear-card" + (on ? " on" : "")} aria-pressed={on} onClick={act} style={{ "--g": it.color } as CSSProperties}><i aria-hidden="true" /><span><b>{it.name}</b><small>{it.note}</small></span><em>{label}</em></button>;

function Create({ name, make }: { name: string; make: (r: Road) => void }) {
  const [n, setN] = useState(name), [s, setS] = useState(0);
  return <div className="road-panel road-new"><h3>Pick your high school</h3><p>You start as a freshman with hand-me-down clubs and a shaky swing. {LONG} events stand between you and the PGA Tour.</p>
    <div className="road-schools" role="group" aria-label="High school">{schools.map((x, i) => <button key={x[0]} type="button" className={i === s ? "on" : ""} aria-pressed={i === s} onClick={() => setS(i)}><SchoolMark i={i} /><span>{x[0]}</span></button>)}</div>
    <label className="road-name">Golfer's name<input id="road-name" value={n} maxLength={20} onChange={(e) => setN(e.target.value)} placeholder="Your golfer" /></label>
    <button type="button" className="road-go" onClick={() => make(newRoad(n, s))}>Start the road</button></div>;
}
const teach = (c: College) => `+${c.stars} ${SKILLS[c.skill].toLowerCase()} when you arrive`;

export default function RoadPage({ road, keep, start, busy, playing, resume, last, name, close }: { road: Road | undefined; keep: (r: Road | undefined) => void; start: (e: RoadEvent) => void; busy: string; playing: boolean; resume: () => void; last: Board | null; name: string; close: () => void }) {
  const [view, setView] = useState<"" | "gear" | "mail" | "past">(""), [sure, setSure] = useState(false), top = useRef<HTMLDivElement>(null), skills = useRef<HTMLDivElement>(null);
  useEffect(() => { top.current?.scrollTo(0, 0); }, [view, road?.picked, road?.college]);
  const wrap = (body: React.ReactNode) => <div className="road" ref={top} role="dialog" aria-label="Road to the Tour">{body}</div>;
  if (!road) return wrap(<><header className="road-top"><div className="road-plate"><h2>Road to the Tour</h2><span>High school to the PGA Tour</span></div><button type="button" className="road-x" onClick={close} aria-label="Close">×</button></header><Create name={name} make={keep} /></>);
  const r = road, box = boxes(r), mail = offers(r), ev = nextEvent(r), left = toSpend(r), sc = college(r.college), n = r.results.length, res = r.results[n - 1], me = golfer(r), inBox = box.length > 0;
  const head = <header className="road-top"><div className="road-plate"><h2>{r.name}</h2><span>{sc ? `Signed with ${sc.name}` : schools[r.school][0]}</span></div>{view ? <button type="button" className="road-x back" onClick={() => setView("")}>Locker</button> : <button type="button" className="road-x" onClick={close} aria-label="Close">×</button>}</header>;
  if (view === "gear") return wrap(<>{head}<div className="road-panel"><h3>Your bag</h3>
    {SLOTS.map(([s, label]) => { const xs = r.owned.map((id) => item(id)).filter((x): x is Item => x?.slot === s); return xs.length ? <section key={s}><h4>{label}</h4>{xs.map((it) => <GearCard key={it.id} it={it} on={r.gear[s] === it.id} label={r.gear[s] === it.id ? "In use" : "Use"} act={() => keep(wear(r, it.id))} />)}</section> : null; })}
    {!r.owned.length && <p>Nothing yet. You open a box after every event.</p>}<p className="road-note">Tap something in use to go back to your old one. {BRAND_NOTE}</p></div></>);
  if (view === "mail") return wrap(<>{head}<div className="road-panel"><h3>{mail.length === 1 ? "A college wants you" : `${mail.length} colleges want you`}</h3><p>Pick one. You play for them for four years, and you can't change your mind.</p>
    {mail.map((c) => <button key={c.key} type="button" className="offer" style={{ "--c1": c.c1, "--c2": c.c2 } as CSSProperties} onClick={() => { keep(sign(r, c.key)); setView(""); }}><b>{c.name}</b><span>{c.nick}</span><small>{"★".repeat(c.stars)}<span className="off">{"★".repeat(3 - c.stars)}</span> {teach(c)}</small></button>)}<p className="road-note">{BRAND_NOTE}</p></div></>);
  if (view === "past") return wrap(<>{head}<div className="road-panel"><h3>Your season</h3><ol className="road-past">{EVENTS.map((e, i) => { const x = r.results[i]; return <li key={e.id} className={x ? "" : "todo"}><span>{e.name}</span><b>{x ? `${nth(x.place)}, ${fmtToPar(x.toPar)}` : i === n ? "Next" : ""}</b></li>; })}</ol>
    {sure ? <div className="road-sure"><p>This erases {r.name}'s whole career. It can't be undone.</p><div><button type="button" onClick={() => setSure(false)}>Keep it</button><button type="button" className="danger" onClick={() => { setSure(false); setView(""); keep(undefined); }}>Erase it</button></div></div> : <button type="button" className="road-quiet" onClick={() => setSure(true)}>Start over with a new golfer</button>}</div></>);
  return wrap(<>{head}
    <div className="locker"><Scene r={r} mail={mail.length > 0} /><div className="locker-row"><button type="button" className="tag-past" onClick={() => setView("past")}>Results</button><button type="button" className="tag-bag" onClick={() => setView("gear")}>Your bag</button><button type="button" className={"tag-pts" + (left ? " hot" : "")} onClick={() => skills.current?.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })}>{left ? `Spend ${left}` : "Skills"}</button></div></div>
    <div className="road-panel">
      {last && res && last.ev.id === res.ev && <div className="road-result"><h3>{last.ev.name}: {last.you.tied ? "tied for " : ""}{nth(res.place)} of {res.of}</h3><p>You shot {fmtToPar(res.toPar)} and earned {res.pts === 2 ? "2 points, one for finishing and one for the top five" : "1 point"}.{res.team ? ` ${schools[r.school][0]} came ${nth(res.team)} of ${schools.length}.` : ""}</p></div>}
      {inBox ? <><h3>Open one box</h3><p>Keep one. The other two go back.</p>{box.map((id) => { const it = item(id)!; return <GearCard key={id} it={it} label="Keep" act={() => keep(openBox(r, id))} />; })}</>
        : playing ? <><h3>{ev?.name}</h3><p>Your round is waiting right where you left it.</p><button type="button" className="road-go" onClick={resume}>Keep playing</button></>
        : ev ? <><h3>{ev.name}</h3><p>Event {n + 1} of {LONG}. {ev.about}.</p><p className="road-goal">Finish top five to earn a bonus point</p><button type="button" className="road-go" disabled={!!busy} onClick={() => start(ev)}>{busy || "Play"}</button></>
        : mail.length ? <><h3>You graduated</h3><p>Coaches watched you all season, and there's mail in your locker.</p><button type="button" className="road-go" onClick={() => setView("mail")}>Read your {mail.length === 1 ? "offer" : `${mail.length} offers`}</button></>
        : <><h3>{sc ? `Welcome to the ${sc.nick}` : "What a season"}</h3><p>That's {HIGH_SCHOOL.length} events down and {LONG - HIGH_SCHOOL.length} to go. College golf is being built now, and your golfer will be ready for it.</p></>}
    </div>
    <div className="road-skills" ref={skills}><p>{left ? <b>{left} {left === 1 ? "point" : "points"} to spend</b> : <span>Drives {me.driver} yards. {earned(r) ? "All points spent." : "Finish an event to earn points."}</span>}</p>
      {SKILLS.map((s, i) => <div key={s} className="skill"><span>{s}</span><i><u style={{ width: r.ranks[i] * 100 / STEPS + "%" }} /></i><b>{r.ranks[i]}</b><button type="button" disabled={!left || r.ranks[i] >= STEPS} aria-label={`Add a point to ${s}`} onClick={() => keep(train(r, i))}>+</button></div>)}</div></>);
}
