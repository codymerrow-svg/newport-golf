// Your golf company's screens: naming it, the workshop where you design something, the ad when it comes out, the pro shop, and the news.
// TO ADD A PRODUCT: make the pictures (plain, "-c" for the parts that take your color, "-line" for the workshop), then add it to PIC in CoMark.tsx.
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { playHit } from "../audio";
import { fmtToPar } from "../game";
import type { Lean } from "./brands";
import { bank } from "./money";
import { byId, spotOf, wear, type Road } from "./rules";
import { canDesign, COLORS, designCost, current, gearId, gone, launch, MAKE, MAKES, MODEL, NAME, newsNow, OPEN, openCo, wants, type Make, type News, type Product } from "./firm";
import { ENDS, PITCH } from "./pitch";
import { Gear, LOGOS, Mark, pale, picOf } from "./CoMark";
import "./company.css";

const money = (n: number) => `$${n >= 1e6 ? `${+(n / 1e6).toFixed(2)} million` : n.toLocaleString("en-US")}`, many = (n: number) => n.toLocaleString("en-US");
type View = "shop" | "design" | "ad" | "news";
const Close = ({ act }: { act: () => void }) => <button type="button" className="co-x" onClick={act} aria-label="Close">×</button>;

/** Pick a name, a logo and a color. */
function Start({ r, done, close }: { r: Road; done: (r: Road) => void; close: () => void }) {
  const [name, setName] = useState(`${r.name.split(" ").pop()} Golf`.slice(0, NAME)), [logo, setLogo] = useState(1), [color, setColor] = useState(0), c = COLORS[color][1], next = openCo(r, name, logo, color);
  return <div className="co-page co-start"><header><div><h2>Start your own golf company</h2><p>You have {money(bank(r))}. It takes {money(OPEN)} to open, and your first design is included.</p></div><Close act={close} /></header>
    <div className="co-show"><Gear pic="cover" c={{ logo }} color={c} /><Gear pic="ball" c={{ logo }} color={c} name={name} /></div>
    <label className="co-name">Name<input value={name} maxLength={NAME} onChange={(e) => setName(e.target.value)} autoComplete="off" /></label>
    <div className="co-logos" role="radiogroup" aria-label="Logo">{LOGOS.map(([n], i) => <button key={n} type="button" role="radio" aria-checked={i === logo} aria-label={n} className={i === logo ? "sel" : ""} onClick={() => setLogo(i)}><Mark n={i} color={i === logo ? pale(c) ? "#20252b" : c : c} size={62} /></button>)}</div>
    <div className="co-colors" role="radiogroup" aria-label="Color">{COLORS.map(([n, x], i) => <button key={n} type="button" role="radio" aria-checked={i === color} aria-label={n} className={i === color ? "sel" : ""} style={{ "--c": x } as CSSProperties} onClick={() => setColor(i)} />)}</div>
    <div className="co-foot"><button type="button" className="road-go" disabled={next === r} onClick={() => done(next)}>Open for {money(OPEN)}</button></div></div>;
}

const WANT: Record<Lean, string> = { L: "This season everybody wants more distance.", C: "This season everybody wants more control.", E: "This season people want a bit of both." };
/** Draw it up: what to make, what to call it, and how it plays. */
function Design({ r, done, back }: { r: Road; done: (r: Road, k: Make) => void; back: () => void }) {
  const c = r.co!, have = bank(r), made = current(c), first = MAKE.find((k) => !made.some((p) => p.k === k)) ?? [...made].sort((a, b) => a.s - b.s)[0].k, [k, setK] = useState<Make>(first), [l, setL] = useState<Lean>("E"), m = MAKES[k];
  const fresh = (x: Make) => MAKES[x].names.find((n) => !c.line.some((p) => p.n === n)) ?? MAKES[x].names[0], [name, setName] = useState(() => fresh(first)), cost = designCost(r, k), next = launch(r, k, name, l), ends = ENDS(k), at = ["L", "E", "C"].indexOf(l), old = made.find((p) => p.k === k);
  return <div className="co-page co-design"><div className="co-blue"><header><div><h2>{name || m.one}</h2><p>{c.name}, design {c.line.length + 1}</p></div><Close act={back} /></header><img key={k} src={`./road/gear/${picOf(k)}-line.webp`} alt="" /></div>
    <div className="co-body"><div className="co-kinds" role="radiogroup" aria-label="What to make">{MAKE.map((x) => <button key={x} type="button" role="radio" aria-checked={x === k} className={x === k ? "sel" : ""} onClick={() => { setK(x); setName(fresh(x)); }}>{MAKES[x].one[0].toUpperCase() + MAKES[x].one.slice(1)}</button>)}</div>
      <label className="co-name">Name<input value={name} maxLength={MODEL} onChange={(e) => setName(e.target.value)} autoComplete="off" /></label>
      <div className="co-lean"><div aria-hidden="true"><b>{ends[0]}</b><b>{ends[1]}</b></div><input type="range" min="0" max="2" step="1" value={at} aria-label={`${ends[0]} or ${ends[1].toLowerCase()}`} aria-valuetext={at === 1 ? "A bit of both" : ends[at ? 1 : 0]} style={{ "--p": `${at * 50}%` } as CSSProperties} onChange={(e) => setL((["L", "E", "C"] as const)[Number(e.target.value)])} /></div>
      <p className="co-test" role="status">Testers say: {PITCH[k][l][1]}</p><p className="co-want">{k === "putter" ? "Your putter plays the same either way. This is about who buys it. " : ""}{WANT[wants(r)].replace("distance", k === "putter" ? "forgiveness" : "distance").replace("control", k === "putter" ? "feel" : "control")}{old ? ` It replaces the ${old.n}.` : ""}</p>
      <dl className="tv-facts"><div><dt>Cost to design it</dt><dd>{cost ? money(cost) : "Included"}</dd></div>{cost > 0 && <div><dt>In the bank</dt><dd>{money(have)}</dd></div>}</dl></div>
    <div className="co-foot"><button type="button" className="road-go" disabled={next === r} onClick={() => done(next, k)}>{cost > have ? "Not enough money yet" : `Build the ${m.one}`}</button></div></div>;
}

/** The big ad on the day it comes out. */
function Ad({ r, p, bag, next }: { r: Road; p: Product; bag: () => void; next: () => void }) {
  const c = r.co!, color = COLORS[c.color][1], on = r.gear[p.k] === gearId(p);
  return <div className="co-page co-ad"><img className="co-bg" src="./road/gear/launch.webp" alt="" /><header><Mark n={c.logo} color={color} size={64} /><h3>{c.name}</h3></header>
    <div className={"co-hero is-" + p.k} aria-hidden="true"><Gear pic={picOf(p.k, true)} c={c} color={color} name={p.n} /></div>
    <div className="co-words"><h2>{PITCH[p.k][p.l][0]}</h2><p>The {p.n} {MAKES[p.k].one}, out today.</p><button type="button" className="road-go" onClick={next}>Open the shop</button><button type="button" className="co-quiet" onClick={bag} disabled={on}>{on ? "It's in your bag" : "Put it in your bag"}</button></div></div>;
}

/** The pro shop: what you make, on the shelves, and how it's going. */
function Shop({ r, design, close }: { r: Road; design: () => void; close: () => void }) {
  const c = r.co!, now = current(c), get = (k: Make) => now.find((p) => p.k === k), color = COLORS[c.color][1], sold = gone(r), G = (k: Make) => { const p = get(k); return p && <Gear pic={picOf(k)} c={c} color={color} name={p.n} />; }, s = spotOf(r).season, yr = c.yr.s === s ? c.yr : { sold: 0, paid: 0 }, ball = get("ball");
  return <div className="co-page co-shop"><div className="co-wall"><header><div><h2>{c.name}</h2><p>{sold ? "You sold it. They kept the name." : `Your company, year ${s - c.s + 1}`}</p></div><Close act={close} /></header>
      <div className="co-shelf">{get("driver") ? <><Gear pic="cover" c={c} color={color} />{G("driver")}</> : <span className="co-sign"><Mark n={c.logo} color={color} size={92} /></span>}</div>
      <div className="co-shelf">{G("putter")}{G("wedges")}{ball ? <span className="co-balls">{[0, 1, 2].map((i) => <Gear key={i} pic="ball" c={c} color={color} name={ball.n} />)}</span> : get("driver") ? <Gear pic="cover" c={c} color={color} className="sm" /> : null}</div></div>
    <div className="co-body">{canDesign(r) && <button type="button" className="road-go" onClick={design}>{c.line.length ? "Design something new" : "Design your first club"}</button>}
      <dl className="tv-facts"><div><dt>Sold this season</dt><dd>{many(yr.sold)}</dd></div><div><dt>Paid to you this season</dt><dd>{money(yr.paid)}</dd></div><div><dt>Tour players using it</dt><dd>{c.pros.length}</dd></div><div><dt>Since you opened</dt><dd>{money(c.paid)}</dd></div></dl>
      {!sold && !canDesign(r) && <p>You can design one new thing every season. The next one waits for season {s + 1}.</p>}
      {c.line.length > 0 && <><h3>What you've made</h3><ol className="co-list">{[...c.line].reverse().map((p) => <li key={p.s} className={now.includes(p) ? "" : "old"}><b>{p.n}</b><span>{many(p.sold)}</span><small>{MAKES[p.k].one[0].toUpperCase() + MAKES[p.k].one.slice(1)}, season {p.s}{now.includes(p) ? "" : ", replaced"}</small><small>sold</small></li>)}</ol></>}
      {c.pros.length > 0 && <><h3>Playing it on Tour</h3><p>{c.pros.join(", ")}</p></>}<p className="road-note">Your gear is as good as any other brand's. It gets better for you the same way, by playing with it.</p></div></div>;
}

/** Somebody won with it, and it wasn't you. */
function NewsPage({ r, n, done }: { r: Road; n: News; done: () => void }) {
  const c = r.co!, color = COLORS[c.color][1], who = n.who.split(" ").pop()!, mine = new Set(c.pros.map((x) => x.split(" ").pop())), one = MAKES[n.k].one;
  return <div className="co-page co-news"><img className="co-bg" src="./road/gear/win.webp" alt="" /><div className="co-words"><h2>Your {one} won without you</h2><p>{who} plays the {n.n}, and just won the {byId(n.ev).name} with it. You {n.you[0][0] === "T" ? "tied for" : "finished"} {nth(Number(n.you[0].replace("T", "")))}.</p>
    <ol className="tv-tower">{[...n.top, ["You", n.you[1], n.you[0]] as [string, number, string]].map(([name, par, place], i) => <li key={i} className={i === 3 ? "me gap" : ""}><i>{place}</i><span>{name}{(i === 3 ? Object.values(r.gear).some((x) => x!.startsWith("own-")) : mine.has(name)) && <Mark n={c.logo} color={color} size={28} label={`plays ${c.name}`} />}</span><b>{fmtToPar(par)}</b></li>)}</ol>
    <dl className="tv-facts"><div><dt>Sold that week</dt><dd>{many(n.orders)}</dd></div></dl><button type="button" className="road-go" onClick={done}>Call {who}</button></div></div>;
}
const nth = (n: number) => n + (n % 100 > 10 && n % 100 < 14 ? "th" : ["th", "st", "nd", "rd"][n % 10] ?? "th");

export default function CompanyPage({ r, keep, close, sound }: { r: Road; keep: (r: Road) => void; close: () => void; sound: boolean }) {
  const news = newsNow(r), [view, setView] = useState<View>(news ? "news" : "shop"), [kind, setKind] = useState<Make>("driver"), box = useRef<HTMLDivElement>(null), v: View = view === "news" && !news ? "shop" : view, p = r.co && current(r.co).find((x) => x.k === kind);
  useLayoutEffect(() => { box.current?.scrollTo(0, 0); }, [v, !r.co]); useEffect(() => { box.current?.focus({ preventScroll: true }); }, [v]);
  return <div className="co" ref={box} tabIndex={-1} role="dialog" aria-modal="true" aria-label={r.co?.name ?? "Start your own golf company"}>{!r.co ? <Start r={r} close={close} done={(x) => { if (sound) playHit(); keep(x); setView("design"); }} />
    : v === "news" ? <NewsPage r={r} n={news!} done={() => { keep({ ...r, co: { ...r.co!, saw: news!.at } }); close(); }} />
    : v === "design" && canDesign(r) ? <Design r={r} back={() => setView("shop")} done={(x, k) => { if (sound) playHit(); keep(x); setKind(k); setView("ad"); }} />
    : v === "ad" && p ? <Ad r={r} p={p} bag={() => keep(wear(r, gearId(p)))} next={() => setView("shop")} />
    : <Shop r={r} close={close} design={() => setView("design")} />}</div>;
}
