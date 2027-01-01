// Your call sign: a picture card with a phrase, plus the pattern behind your name. Friends see it when a match starts and when you win.
import { Fragment, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { CARDS, cardSVG } from "./cardArt";
import { BANDS, BandPick, bandsOf, myBand, setMyBand, type Band } from "./bands";
import { CoinPic, myCoin, okCoin, wonCoins, type Coin } from "./coin";
import type { Duel, DuelPlayer } from "./duel";
import "./sign.css";

/** c: card. p: pattern. a: pattern color. */
export interface Sign { c: number; p: number; a: number; }
/** What friends get: the sign and the coin. */
export interface SignSent extends Sign { k: Coin; }
export const PATTERNS = ["Plain", "Fade", "Slant", "Pinstripe", "Checks", "Arrows", "Hoops", "Dots"];
const ACCENTS: [string, string][] = [...BANDS, ["Bright gold", "#ffc531"], ["White", "#ffffff"], ["Black", "#101216"]];
const KEY = "newport-sign", BOOK = "newport-cards", START: Sign = { c: 0, p: 0, a: 4 };
const int = (n: unknown, max: number): n is number => Number.isInteger(n) && (n as number) >= 0 && (n as number) < max;
export const okSign = (x: unknown): x is Sign => { const s = x as Sign; return !!s && typeof s === "object" && int(s.c, CARDS.length) && int(s.p, PATTERNS.length) && int(s.a, ACCENTS.length); };
export const okSent = (x: unknown): x is SignSent => okSign(x) && okCoin((x as SignSent).k);
export function pickedSign(): Sign | undefined { try { const x = JSON.parse(localStorage.getItem(KEY) || "null") as unknown; return okSign(x) ? { c: x.c, p: x.p, a: x.a } : undefined; } catch { return undefined; } }
export const mySign = (): Sign => pickedSign() ?? START;
export function setMySign(s: Sign): void { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* this visit only */ } }
export const sentSign = (): SignSent => ({ ...mySign(), k: myCoin() });

/** The background behind a name, as CSS. Dark on the left so the name always reads. */
export function strip(base: string, s?: Pick<Sign, "p" | "a">): string {
  if (!s?.p) return base; const a = ACCENTS[s.a][1], shade = "linear-gradient(90deg, rgba(0,0,0,.6), rgba(0,0,0,0) 66%)";
  const look = [`linear-gradient(100deg, ${base} 20%, ${a})`, `repeating-linear-gradient(115deg, ${a} 0 12px, transparent 12px 28px)`, `repeating-linear-gradient(90deg, ${a} 0 2px, transparent 2px 14px)`, `conic-gradient(${a} 25%, transparent 0 50%, ${a} 0 75%, transparent 0) 0 0 / 22px 22px`, `linear-gradient(135deg, ${a} 25%, transparent 25.5%) 0 0 / 22px 22px, linear-gradient(45deg, ${a} 25%, transparent 25.5%) 0 0 / 22px 22px`, `repeating-linear-gradient(0deg, ${a} 0 5px, transparent 5px 12px)`, `radial-gradient(circle, ${a} 3px, transparent 3.6px) 0 0 / 13px 13px`][s.p - 1];
  return `${shade}, ${look}, ${base}`;
}
/** One background per seat. */
export const stripsOf = (d: Pick<Duel, "players">): string[] => { const c = bandsOf(d); return d.players.map((p, i) => strip(c[i], okSign(p.sg) ? p.sg : undefined)); };

// ---------- earning ----------
interface Book { t: number; w: number; s: number; /** Skins, by match. */ k: Record<string, number>; got: number[]; /** Everything else that is counted, by short name. */ n: Record<string, number>; /** Away courses finished, and worlds played. */ v: string[]; x: string[]; /** Old rounds have been counted. */ old?: boolean; }
const FREE = 3, num = (n: unknown): number => Number.isInteger(n) && (n as number) > 0 ? Math.min(n as number, 1e6) : 0;
const names = (x: unknown): string[] => Array.isArray(x) ? [...new Set(x)].filter((s): s is string => typeof s === "string" && s.length > 0 && s.length < 30).slice(0, 200) : [];
const clean = (x: unknown): Book => { const b = (x && typeof x === "object" ? x : {}) as Partial<Book>; return { t: num(b.t), w: num(b.w), s: num(b.s), k: b.k && typeof b.k === "object" && !Array.isArray(b.k) ? Object.fromEntries(Object.entries(b.k).filter(([c, n]) => /^[A-Z2-9]{6}$/.test(c) && int(n, 19)).slice(-200)) : {}, got: Array.isArray(b.got) ? [...new Set(b.got)].filter((n): n is number => int(n, CARDS.length) && (n as number) >= FREE) : [], n: b.n && typeof b.n === "object" && !Array.isArray(b.n) ? Object.fromEntries(Object.entries(b.n).filter(([c, v]) => /^[a-z0-9]{1,5}$/.test(c) && num(v)).map(([c, v]) => [c, num(v)])) : {}, v: names(b.v), x: names(b.x), ...(b.old === true ? { old: true } : {}) }; };
export const cardBook = (): Book => { try { return clean(JSON.parse(localStorage.getItem(BOOK) || "{}")); } catch { return clean({}); } };
let run = 0; // pure strikes in a row, this visit
const fresh: number[] = []; // earned but not shown yet
export const freshCards = (): number[] => [...fresh];
export const sawCard = (): void => { fresh.shift(); };
export const sawAll = (): void => { fresh.length = 0; };
/** How far along a count is. "#v" and "#x" are how many different courses and worlds. */
const countOf = (b: Book, k: string): number => k === "#v" ? b.v.length : k === "#x" ? b.x.length : k === "t" ? b.t : k === "s" ? b.s : b.n[k] ?? 0;
type Add = { t?: number; w?: number; s?: number; /** Added to the counts. */ n?: Record<string, number>; /** Raises a count to at least this. */ top?: Record<string, number>; v?: string; x?: string; old?: boolean };
/** Adds counts and cards, keeps them for good, and works out what the counts have earned. */
function keep(add: Add, won: number[], skins?: [string, number]): void {
  const b = cardBook(), n: Book = { ...b, t: b.t + (add.t ?? 0), w: b.w + (add.w ?? 0), s: b.s + (add.s ?? 0), k: skins ? { ...b.k, [skins[0]]: skins[1] } : b.k, n: { ...b.n }, v: add.v ? names([...b.v, add.v]) : b.v, x: add.x ? names([...b.x, add.x]) : b.x, ...(add.old || b.old ? { old: true } : {}) };
  for (const [k, v] of Object.entries(add.n ?? {})) if (v > 0) n.n[k] = (n.n[k] ?? 0) + v; for (const [k, v] of Object.entries(add.top ?? {})) if (v > (n.n[k] ?? 0)) n.n[k] = v;
  const all = [...won, ...(n.t >= 50 ? [3] : []), ...(n.w >= 100 ? [4] : []), ...(n.s >= 200 ? [5] : []), ...(Object.values(n.k).reduce((x, y) => x + y, 0) >= 25 ? [10] : []), ...CARDS.flatMap((c, i) => c.k && countOf(n, c.k[0]) >= c.k[1] ? [i] : [])], now = [...new Set(all)].filter((c) => !b.got.includes(c));
  n.got = [...b.got, ...now]; fresh.push(...now); try { localStorage.setItem(BOOK, JSON.stringify(n)); } catch { /* this visit only */ }
}
/** Cards owned: three free, the counted ones, and the three that go with legend coins. */
export function ownedCards(): number[] { const coins = wonCoins(); return [0, 1, 2, ...cardBook().got, ...([[13, 27], [14, 25], [15, 28]].filter(([, k]) => coins.includes(k)).map(([c]) => c))]; }
/** Another copy of the same golfer, from their account. */
export function mergeCards(x: unknown): void { const a = cardBook(), b = clean(x), top: Record<string, number> = { ...b.n }; for (const [k, v] of Object.entries(a.n)) top[k] = Math.max(v, top[k] ?? 0); try { localStorage.setItem(BOOK, JSON.stringify({ t: Math.max(a.t, b.t), w: Math.max(a.w, b.w), s: Math.max(a.s, b.s), k: { ...b.k, ...a.k }, got: [...new Set([...a.got, ...b.got])], n: top, v: names([...a.v, ...b.v]), x: names([...a.x, ...b.x]), ...(a.old || b.old ? { old: true } : {}) })); } catch { /* what's here stays */ } }
export interface ShotSeen { putt: boolean; tree: boolean; water: boolean; ob: boolean; sand: boolean; ace: boolean; pure: boolean | null; /** In the hole, and how far away it was, in yards. */ holed: boolean; from: number; /** Off the tee on a par 4 or 5: how far it went. */ drive: number; /** A par 3 tee shot on the green: feet left. */ close: number | null; /** The first shot of the hole. */ tee?: boolean; }
let trouble = { tree: false, wet: false, sand: false }; // what this hole has thrown at the player so far
/** One of this player's own shots has finished. `pure` is null when no meter was used. */
export function countShot(x: ShotSeen): void {
  if (!x.putt && x.pure !== null) run = x.pure ? run + 1 : 0; if (x.tee) trouble = { tree: false, wet: false, sand: false }; trouble = { tree: trouble.tree || x.tree, wet: trouble.wet || x.water, sand: trouble.sand || x.sand };
  const n: Record<string, number> = {}; if (x.water || x.ob) n.lb = 1; if (x.ob) n.ob = 1; if (!x.putt && x.pure) n.pu = 1; if (x.drive >= 300) n.d300 = 1; if (x.drive >= 320) n.d320 = 1; if (x.close !== null && x.close <= 3) n.ct = 1;
  if (x.holed && x.putt && x.from * 3 >= 40) n.p40 = 1; if (x.holed && !x.putt && !x.ace) { if (x.from >= 100) n.dt = 1; else if (x.from <= 40) n.ch = 1; }
  const won = [...(x.ace ? [12] : []), ...(run >= 5 ? [7] : [])]; if (!(!x.putt && (x.tree || x.water || x.sand) || won.length || Object.keys(n).length)) return;
  keep(x.putt ? { n } : { t: Number(x.tree), w: Number(x.water), s: Number(x.sand), n }, won);
}
export interface HoleSeen { score: number | null; putts: number | null; gir: boolean | null; fir?: boolean | null; }
/** Where the round is being played, for the cards that care. */
export interface Spot { /** Holes in this round. */ n: number; /** Which hole of the course each one is. */ nos: number[]; mph: number; night: boolean; frozen: boolean; away: string; world: string; }
/** What a run of finished holes adds up to. */
function sums(hs: HoleSeen[], pars: number[]): Record<string, number> { const n: Record<string, number> = {}, up = (k: string, v = 1) => { n[k] = (n[k] ?? 0) + v; }; hs.forEach((h, i) => { if (h.score === null) return; const d = h.score - pars[i]; up("hl"); if (d === -1 || d <= -2) up("bd"); if (d === -2 || d < -2) up("eg"); if (d === -3) up("al"); if (h.score >= 8) up("e8"); if (h.score >= 10) up("x10"); if (h.gir) up("gr"); if (h.fir && pars[i] > 3) up("fw"); if (h.putts === 1) up("op"); if (h.putts !== null && h.putts >= 3) up("p3"); }); return n; }
/** What a whole round is worth. */
function whole(hs: HoleSeen[], pars: number[], nos: number[]): Record<string, number> {
  const n: Record<string, number> = { rd: 1 }, d = hs.map((h, i) => (h.score as number) - pars[i]), tot = hs.reduce((t, h) => t + (h.score as number), 0), to = d.reduce((a, b) => a + b, 0); if (hs.length < 9) return {};
  if (hs.length === 18) { if (d.every((x) => x <= 0)) n.bf = 1; if (to < 0) n.up = 1; if (to <= -5) n.u5 = 1; const par = tot - to; if (par >= 68) { if (tot < 70) n.s69 = 1; if (tot >= 100) n.c100 = 1; } }
  if (d[d.length - 1] < 0) n.lh = 1; if (d[0] < 0) n.fs = 1; const back = d.filter((_, i) => nos[i] >= 10); if (back.length === 9 && back.reduce((a, b) => a + b, 0) <= -3) n.b9 = 1;
  let p = 0, b = 0; for (const x of d) { p = x === 0 ? p + 1 : 0; b = x < 0 ? b + 1 : 0; if (p >= 9) n.pt = 1; if (b >= 3) n.tk = 1; } return n;
}
const merge = (a: Record<string, number>, b: Record<string, number>): Record<string, number> => { const n = { ...a }; for (const [k, v] of Object.entries(b)) n[k] = (n[k] ?? 0) + v; return n; };
/** A hole is in. `holes` is the whole card so far, in playing order. */
export function countHole(holes: HoleSeen[], pars: number[], at: number, spot: Spot): void {
  const won: number[] = [], h = holes[at], x = h?.score, last = holes[at - 1]?.score, was = trouble; trouble = { tree: false, wet: false, sand: false }; if (typeof x !== "number") return;
  if (typeof last === "number" && last >= 8 && x < pars[at]) won.push(6);
  let n = sums([h], [pars[at]]); const d = x - pars[at]; if (d < 0 && spot.mph >= 20) n.wb = 1; if (d < 0 && was.tree) n.tb = 1; if (d <= 0 && was.wet) n.wp = 1; if (d <= 0 && was.sand) n.ss = 1; if (spot.world === "Ember Reach" && d <= 0) n.lw = 1; if (spot.world === "The Rotlands" && d < 0) n.gd = 1;
  if (d < 0 && at >= 2 && [1, 2].every((k) => { const s = holes[at - k]?.score; return typeof s === "number" && s < pars[at - k]; })) n.tk = 1;
  const all = holes.slice(0, spot.n), done = all.length === spot.n && all.every((q) => q.score !== null); let v = "";
  if (done && all.length >= 9) { n = merge(n, whole(all, pars, spot.nos)); if (spot.night) n.nr = 1; if (spot.frozen) n.fz = 1; v = spot.away; if (spot.away === "patchwork" && all.length === 18 && all.reduce((t, q, i) => t + (q.score as number) - pars[i], 0) <= 0) n.pc = 1; }
  if (done && all.length === 18) { if (all.every((q) => typeof q.putts === "number") && all.reduce((t, q) => t + q.putts!, 0) <= 26) won.push(11); if (all.filter((q) => q.gir === true).length >= 10) won.push(8); }
  keep({ n, x: spot.world, v }, won);
}
/** Counts the rounds saved before there were call signs, once. */
export function countOld(rounds: { holes: HoleSeen[]; pars: number[]; nos: number[] }[]): void {
  if (cardBook().old) return; let n: Record<string, number> = {}; const won: number[] = []; for (const r of rounds) { n = merge(n, merge(sums(r.holes, r.pars), whole(r.holes, r.pars, r.nos))); if (r.holes.length === 18) { if (r.holes.every((h) => typeof h.putts === "number") && r.holes.reduce((t, h) => t + h.putts!, 0) <= 26) won.push(11); if (r.holes.filter((h) => h.gir === true).length >= 10) won.push(8); } } keep({ n, old: true }, won);
}
/** A match with friends is over. `by` is how many strokes this player won by, for stroke play. The records are all matches so far. */
export function countMatch(code: string, by: number, skins: number, close = false, rec: { w: number; l: number; t: number }[] = []): void { const sum = (k: "w" | "l") => rec.reduce((t, r) => t + r[k], 0); keep({ top: { mw: sum("w"), ml: sum("l"), gm: Math.max(0, ...rec.map((r) => r.w + r.l + r.t)), ...(close ? { nb: 1 } : {}) } }, by >= 10 ? [9] : [], skins > 0 ? [code, skins] : undefined); }
/** Career totals from Road to the Tour. */
export function countRoad(t: { wins: number; majors: number; money: number; cups: number }, no1: number): void { const top = { rw: t.wins, rm: t.majors, rq: Math.floor(t.money / 1e6), rc: t.cups, r1: no1 }, had = cardBook().n; if (Object.entries(top).some(([k, v]) => v > (had[k] ?? 0))) keep({ top }, []); }
const MET = "newport-vs-seen";
const metList = (): string[] => { try { const x = JSON.parse(localStorage.getItem(MET) || "[]") as unknown; return Array.isArray(x) ? x.filter((c): c is string => typeof c === "string") : []; } catch { return []; } };
/** Has this match's opening card been shown on this phone? */
export const met = (code: string): boolean => metList().includes(code);
export const meet = (code: string): void => { try { localStorage.setItem(MET, JSON.stringify([...metList(), code].slice(-40))); } catch { /* it may show again */ } };
/** Off while other tests drive the game. */
export const signsOn = (): boolean => !navigator.webdriver || localStorage.getItem("newport-sign-test") === "1";

// ---------- what you see ----------
export const CardArt = ({ n, plain, crop }: { n: number; plain?: boolean; crop?: string }) => <span className="cs-art" dangerouslySetInnerHTML={{ __html: cardSVG(n, { plain, crop }) }} />;
/** The whole call sign: picture and phrase, then the name on its strip. */
export function CallCard({ s, base, name, right }: { s: SignSent; base: string; name: string; right?: string }) {
  return <div className={"cs-card" + (CARDS[s.c].tier === "legend" ? " gold" : "")}><CardArt n={s.c} /><div className="cs-plate" style={{ background: strip(base, s) }}><CoinPic coin={s.k} size={44} /><b>{name}</b>{right && <em>{right}</em>}</div></div>;
}
/** Someone on an older version of the game gets one of the free cards. */
export const signOf = (p: DuelPlayer, i: number): SignSent => okSent(p.sg) ? p.sg : { c: i % FREE, p: 0, a: 4, k: { c: [0, 7, 3, 9][i] ?? 0, r: 0, d: 1 + i } };
/** The same free card every time for a name whose own card isn't known yet. */
export const starterSign = (key: string): SignSent => { let h = 0; for (const c of key) h = (h * 31 + c.charCodeAt(0)) >>> 0; return { c: h % FREE, p: 0, a: 4, k: { c: [0, 7, 3, 9][h % 4], r: 0, d: 1 + h % 6 } }; };
/** The two sides, before the first shot. */
export function MatchIntro({ d, wins, go }: { d: Duel; /** Matches won against each other: this player's, then theirs. */ wins: (name: string) => [number, number]; go: () => void }) {
  const won = (n: number) => `${n} ${n === 1 ? "win" : "wins"}`, c = bandsOf(d), on = d.players.map((p, i) => ({ p, i })).filter((x) => x.p.name).sort((a, b) => Number(b.i === d.seat) - Number(a.i === d.seat)), tab = on.length === 2 ? wins(on[1].p.name) : null;
  return <div className={"cs-vs" + (on.length > 2 ? " many" : "")} role="dialog" aria-modal="true" aria-label={`Match between ${on.map((x) => x.p.name).join(" and ")}`}><h2>Your match</h2><div className="cs-sides">{on.map(({ p, i }, k) => <div key={i} style={{ animationDelay: `${k * .18}s` }}>{k > 0 && on.length === 2 && <i>VS</i>}<CallCard s={signOf(p, i)} base={c[i]} name={p.name} right={tab && tab[0] + tab[1] > 0 ? won(tab[k]) : undefined} /></div>)}</div><button type="button" onClick={go}>Tee off</button></div>;
}
/** The winner's card on the result. */
export const WinnerCard = ({ d, i }: { d: Duel; i: number }) => <div className="cs-winner"><CallCard s={signOf(d.players[i], i)} base={bandsOf(d)[i]} name={d.players[i].name} right={i === d.seat ? "You win" : "Winner"} /></div>;
/** The moment you earn a card. */
export function CardWin({ n, use, close }: { n: number; use: () => void; close: () => void }) {
  return createPortal(<div className="legend-win cs-win" role="dialog" aria-modal="true" aria-label={`Calling card earned: ${CARDS[n].t}`}><div className="cs-card"><CardArt n={n} /></div><p>Calling card earned</p><small>{CARDS[n].how}</small><div><button type="button" onClick={use}>Use it now</button><button type="button" onClick={close}>Later</button></div></div>, document.body);
}
const find = (t: string) => CARDS.findIndex((c) => c.t === t), span = (a: string, b?: string) => { const f = find(a), to = b ? find(b) : CARDS.length; return Array.from({ length: to - f }, (_, i) => f + i); };
const GROUPS: [string, number[]][] = [["Yours from the start", [0, 1, 2]], ["Great golf", [7, 8, 11, 12, ...span("Birdie machine", "Reload!")]], ["Disasters", [3, 4, 5, 6, ...span("Reload!", "The regular")]], ["Getting around", span("The regular", "Bragging rights")], ["Against friends", [9, 10, ...span("Bragging rights", "Rookie card")]], ["Road to the Tour", [13, 14, 15, ...span("Rookie card")]]];
/** Art that waits until it's near the screen, since there are a lot of these on one page. */
function LazyArt({ n }: { n: number }) {
  const ref = useRef<HTMLSpanElement>(null), [on, setOn] = useState(false);
  useEffect(() => { const e = ref.current; if (!e || on) return; if (typeof IntersectionObserver !== "function") { setOn(true); return; } const o = new IntersectionObserver((x) => { if (x.some((q) => q.isIntersecting)) setOn(true); }, { rootMargin: "300px" }); o.observe(e); return () => o.disconnect(); }, [on]);
  return on ? <CardArt n={n} /> : <span ref={ref} className="cs-art" />;
}
/** Several at once, so nobody has to tap through a stack of them. */
export function CardsWon({ ids, see, close }: { ids: number[]; see: () => void; close: () => void }) {
  return createPortal(<div className="legend-win cs-win many" role="dialog" aria-modal="true" aria-label={`${ids.length} calling cards earned`}><h2>{ids.length} new cards</h2><div className="cs-stack">{ids.slice(0, 6).map((n) => <CardArt key={n} n={n} />)}</div>{ids.length > 6 && <small>And {ids.length - 6} more</small>}<div><button type="button" onClick={see}>See them</button><button type="button" onClick={close}>Later</button></div></div>, document.body);
}
export function SignSheet({ name }: { name: string }) {
  const [s, setS] = useState<Sign>(mySign), [b, setB] = useState<Band>(myBand() ?? [0, 4]), [need, setNeed] = useState(-1), own = ownedCards(), book = cardBook(), set = (x: Partial<Sign>) => { const n = { ...s, ...x }; setS(n); setMySign(n); setNeed(-1); };
  const left = (c: number): string => { const k = CARDS[c].k, [had, all] = k ? [countOf(book, k[0]), k[1]] : c === 3 ? [book.t, 50] : c === 4 ? [book.w, 100] : c === 5 ? [book.s, 200] : c === 10 ? [Object.values(book.k).reduce((x, y) => x + y, 0), 25] : [0, 0]; return all > 1 ? `. ${had} of ${all} so far` : ""; };
  return <div className="cs-page"><div className="cs-top"><CallCard s={{ ...s, c: need >= 0 ? need : s.c, k: myCoin() }} base={BANDS[b[0]][1]} name={name || "You"} /><p role="status">{need >= 0 ? <><b>Locked.</b> {CARDS[need].how}{left(need)}.</> : "Friends see this when a match starts and when you beat them."}</p></div>
    <h4>Cards, {own.length} of {CARDS.length}</h4>{GROUPS.map(([title, ids]) => <Fragment key={title}><h5>{title}<span>{ids.filter((c) => own.includes(c)).length} of {ids.length}</span></h5><div className="cs-grid" role="group" aria-label={title}>{ids.map((i) => { const x = CARDS[i], shut = !own.includes(i); return <button key={x.t} type="button" aria-pressed={s.c === i} aria-label={shut ? `${x.t}, locked. ${x.how}` : x.t} className={(s.c === i ? "sel" : "") + (shut ? " shut" : "")} onClick={() => shut ? setNeed(i) : set({ c: i })}><LazyArt n={i} /></button>; })}</div></Fragment>)}
    <h4>Strip pattern</h4><div className="cs-pats" role="group" aria-label="Strip pattern">{PATTERNS.map((l, i) => <button key={l} type="button" aria-pressed={s.p === i} className={s.p === i ? "sel" : ""} style={{ background: strip(BANDS[b[0]][1], { p: i, a: s.a }) }} onClick={() => set({ p: i })}>{l}</button>)}</div>
    {s.p > 0 && <><h4>Pattern color</h4><div className="cs-dots" role="group" aria-label="Pattern color">{ACCENTS.map(([l, c], i) => <button key={l} type="button" aria-label={l} aria-pressed={s.a === i} className={s.a === i ? "sel" : ""} style={{ background: c }} onClick={() => set({ a: i })} />)}</div></>}
    <h4>Strip color</h4><BandPick value={b} name={name} bg={(c) => strip(c, s)} set={(x) => { setB(x); setMyBand(x); }} /></div>;
}
/** The way in from Options. */
export function SignRow({ open }: { open: () => void }) { return <button type="button" className="coin-row" onClick={open}><span className="cs-thumb"><CardArt n={mySign().c} plain crop="330 5 270 140" /></span><span><b>Change my call sign</b><small>Card, colors and pattern friends see</small></span></button>; }
