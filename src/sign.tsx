// Your call sign: a picture card with a phrase, plus the pattern behind your name. Friends see it when a match starts and when you win.
import { useState } from "react";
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
interface Book { t: number; w: number; s: number; /** Skins, by match. */ k: Record<string, number>; got: number[]; }
const FREE = 3, num = (n: unknown): number => Number.isInteger(n) && (n as number) > 0 ? Math.min(n as number, 1e6) : 0;
const clean = (x: unknown): Book => { const b = (x && typeof x === "object" ? x : {}) as Partial<Book>; return { t: num(b.t), w: num(b.w), s: num(b.s), k: b.k && typeof b.k === "object" && !Array.isArray(b.k) ? Object.fromEntries(Object.entries(b.k).filter(([c, n]) => /^[A-Z2-9]{6}$/.test(c) && int(n, 19)).slice(-200)) : {}, got: Array.isArray(b.got) ? [...new Set(b.got)].filter((n): n is number => int(n, CARDS.length) && (n as number) >= FREE) : [] }; };
export const cardBook = (): Book => { try { return clean(JSON.parse(localStorage.getItem(BOOK) || "{}")); } catch { return clean({}); } };
let run = 0; // pure strikes in a row, this visit
const fresh: number[] = []; // earned but not shown yet
export const freshCards = (): number[] => [...fresh];
export const sawCard = (): void => { fresh.shift(); };
/** Adds counts and cards, keeps them for good, and works out what the counts have earned. */
function keep(add: Partial<Pick<Book, "t" | "w" | "s">>, won: number[], skins?: [string, number]): void {
  const b = cardBook(), n: Book = { ...b, t: b.t + (add.t ?? 0), w: b.w + (add.w ?? 0), s: b.s + (add.s ?? 0), k: skins ? { ...b.k, [skins[0]]: skins[1] } : b.k };
  const all = [...won, ...(n.t >= 50 ? [3] : []), ...(n.w >= 100 ? [4] : []), ...(n.s >= 200 ? [5] : []), ...(Object.values(n.k).reduce((x, y) => x + y, 0) >= 25 ? [10] : [])], now = [...new Set(all)].filter((c) => !b.got.includes(c));
  n.got = [...b.got, ...now]; fresh.push(...now); try { localStorage.setItem(BOOK, JSON.stringify(n)); } catch { /* this visit only */ }
}
/** Cards owned: three free, the counted ones, and the three that go with legend coins. */
export function ownedCards(): number[] { const coins = wonCoins(); return [0, 1, 2, ...cardBook().got, ...([[13, 27], [14, 25], [15, 28]].filter(([, k]) => coins.includes(k)).map(([c]) => c))]; }
/** Another copy of the same golfer, from their account. */
export function mergeCards(x: unknown): void { const a = cardBook(), b = clean(x); try { localStorage.setItem(BOOK, JSON.stringify({ t: Math.max(a.t, b.t), w: Math.max(a.w, b.w), s: Math.max(a.s, b.s), k: { ...b.k, ...a.k }, got: [...new Set([...a.got, ...b.got])] })); } catch { /* what's here stays */ } }
/** One of this player's own shots has finished. `pure` is null when no meter was used. */
export function countShot(x: { putt: boolean; tree: boolean; water: boolean; sand: boolean; ace: boolean; pure: boolean | null }): void {
  if (!x.putt && x.pure !== null) run = x.pure ? run + 1 : 0;
  const won = [...(x.ace ? [12] : []), ...(run >= 5 ? [7] : [])]; if (x.putt || !(x.tree || x.water || x.sand || won.length)) return;
  keep({ t: Number(x.tree), w: Number(x.water), s: Number(x.sand) }, won);
}
/** A hole is in. `holes` is the whole card so far, in playing order. */
export function countHole(holes: { score: number | null; putts: number | null; gir: boolean | null }[], pars: number[], at: number): void {
  const won: number[] = [], x = holes[at]?.score, last = holes[at - 1]?.score; if (typeof x === "number" && typeof last === "number" && last >= 8 && x < pars[at]) won.push(6);
  if (holes.length === 18 && holes.every((h) => h.score !== null)) { if (holes.every((h) => typeof h.putts === "number") && holes.reduce((t, h) => t + h.putts!, 0) <= 26) won.push(11); if (holes.filter((h) => h.gir === true).length >= 10) won.push(8); }
  if (won.length) keep({}, won);
}
/** A match with friends is over. `by` is how many strokes this player won by, for stroke play. */
export function countMatch(code: string, by: number, skins: number): void { if (by >= 10 || skins > 0) keep({}, by >= 10 ? [9] : [], skins > 0 ? [code, skins] : undefined); }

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
export function SignSheet({ name }: { name: string }) {
  const [s, setS] = useState<Sign>(mySign), [b, setB] = useState<Band>(myBand() ?? [0, 4]), [need, setNeed] = useState(-1), own = ownedCards(), book = cardBook(), set = (x: Partial<Sign>) => { const n = { ...s, ...x }; setS(n); setMySign(n); setNeed(-1); };
  const left = (c: number): string => { const [had, all] = c === 3 ? [book.t, 50] : c === 4 ? [book.w, 100] : c === 5 ? [book.s, 200] : c === 10 ? [Object.values(book.k).reduce((x, y) => x + y, 0), 25] : [0, 0]; return all ? `. ${had} of ${all} so far` : ""; };
  return <div className="cs-page"><div className="cs-top"><CallCard s={{ ...s, c: need >= 0 ? need : s.c, k: myCoin() }} base={BANDS[b[0]][1]} name={name || "You"} /><p role="status">{need >= 0 ? <><b>Locked.</b> {CARDS[need].how}{left(need)}.</> : "Friends see this when a match starts and when you beat them."}</p></div>
    <h4>Card, {own.length} of {CARDS.length}</h4><div className="cs-grid" role="group" aria-label="Card">{CARDS.map((x, i) => { const shut = !own.includes(i); return <button key={x.t} type="button" aria-pressed={s.c === i} aria-label={shut ? `${x.t}, locked. ${x.how}` : x.t} className={(s.c === i ? "sel" : "") + (shut ? " shut" : "")} onClick={() => shut ? setNeed(i) : set({ c: i })}><CardArt n={i} /></button>; })}</div>
    <h4>Strip pattern</h4><div className="cs-pats" role="group" aria-label="Strip pattern">{PATTERNS.map((l, i) => <button key={l} type="button" aria-pressed={s.p === i} className={s.p === i ? "sel" : ""} style={{ background: strip(BANDS[b[0]][1], { p: i, a: s.a }) }} onClick={() => set({ p: i })}>{l}</button>)}</div>
    {s.p > 0 && <><h4>Pattern color</h4><div className="cs-dots" role="group" aria-label="Pattern color">{ACCENTS.map(([l, c], i) => <button key={l} type="button" aria-label={l} aria-pressed={s.a === i} className={s.a === i ? "sel" : ""} style={{ background: c }} onClick={() => set({ a: i })} />)}</div></>}
    <h4>Strip color</h4><BandPick value={b} name={name} bg={(c) => strip(c, s)} set={(x) => { setB(x); setMyBand(x); }} /></div>;
}
/** The way in from Options. */
export function SignRow({ open }: { open: () => void }) { return <button type="button" className="coin-row" onClick={open}><span className="cs-thumb"><CardArt n={mySign().c} plain crop="330 5 270 140" /></span><span><b>Change my call sign</b><small>Card, colors and pattern friends see</small></span></button>; }
