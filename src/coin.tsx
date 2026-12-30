import { createPortal } from "react-dom";
// The ball marker a player aims with on the green. Drawn from plain shapes, so it stays sharp at any size and nothing loads.
import { useEffect, useRef, useState } from "react";
import { BANDS } from "./bands";
import { FREE, WON as ICONS } from "./coinIcons";
import { LEGENDS, legendSVG, legendURL } from "./legends";
import "./legend.css";

/** Earned in Road to the Tour: 25 icons, then the 25 legend coins, which have no outline because they are full pictures. */
const WON: [string, string, string][] = [...ICONS, ...LEGENDS.map(([n, how]): [string, string, string] => [n, how, ""])];

/** c: face color, r: rim, d: icon, i: icon color, t: up to two letters for the "Initials" design. */
export interface Coin { c: number; r: number; d: number; i?: number; t?: string; }
export const RIMS: [string, string, string][] = [["Gold", "#ffd873", "#a86f0c"], ["Silver", "#ffffff", "#8b97a6"], ["Copper", "#f5b186", "#8a4518"], ["Black", "#4a525c", "#0b0e12"]];
const OWN = ["Initials", "Pine tree", "Flag", "Star", "Shamrock", "Mountain", "Crown", "Lightning", "Heart", "Smiley", "Moose", "Target"];
/** 50 anyone can use, then the 25 icons and the 25 legend coins earned in Road to the Tour. */
export const DESIGNS = [...OWN, ...FREE.map((x) => x[0]), ...WON.map((x) => x[0])], FIRST_WON = OWN.length + FREE.length, FIRST_LEGEND = FIRST_WON + ICONS.length;
/** Which legend coin a design is, or -1. */
export const legendOf = (d: number): number => d >= FIRST_LEGEND ? d - FIRST_LEGEND : -1;
const INKS: [string, string][] = [["Match", ""], ["White", "#ffffff"], ["Black", "#14181d"], ["Gold", "#ffcf4a"], ["Red", "#e0263f"], ["Navy", "#12265e"], ["Green", "#0c5a32"]];
const KEY = "newport-coin", START: Coin = { c: 6, r: 0, d: 1 }, FACES = [...BANDS.map(([n, c]) => [n, c] as const), ["White", "#f4f6f2"] as const, ["Black", "#14181d"] as const, ["Yellow", "#ffd23f"] as const, ["Lime", "#a8d62b"] as const, ["Mint", "#7fe0b4"] as const, ["Sky", "#6cc4f5"] as const, ["Lavender", "#b9a5f2"] as const, ["Pink", "#ff8fbd"] as const, ["Coral", "#ff7a5c"] as const, ["Cream", "#f3e3bd"] as const, ["Navy", "#12265e"] as const, ["Maroon", "#6d1230"] as const];
const int = (x: unknown, n: number) => Number.isInteger(x) && (x as number) >= 0 && (x as number) < n;
export const cleanInitials = (s: string): string => s.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 2);
export function okCoin(x: unknown): x is Coin { const c = x as Coin; return !!c && typeof c === "object" && int(c.c, FACES.length) && int(c.r, RIMS.length) && int(c.d, DESIGNS.length) && (c.i === undefined || int(c.i, INKS.length)) && (c.t === undefined || typeof c.t === "string" && c.t === cleanInitials(c.t)); }
let now: Coin | null = null;
const saved = (): Coin | null => { try { const c = JSON.parse(localStorage.getItem(KEY) || "null") as unknown; return okCoin(c) ? c : null; } catch { return null; } };
export const pickedCoin = (): Coin | undefined => saved() ?? undefined;
export const myCoin = (): Coin => now ??= saved() ?? START;
export function setMyCoin(c: Coin): void { now = c; try { localStorage.setItem(KEY, JSON.stringify(c)); } catch { /* this visit only */ } window.dispatchEvent(new Event("newport-redraw")); }

const EARNED = "newport-coins-won";
export function wonCoins(): number[] { try { const x = JSON.parse(localStorage.getItem(EARNED) || "[]") as unknown; return Array.isArray(x) ? [...new Set(x)].filter((n): n is number => int(n, WON.length)) : []; } catch { return []; } }
/** Keeps newly earned icons for good, even after the golfer retires. Returns the names of the new ones. */
export function keepCoins(got: unknown): string[] { const had = wonCoins(), add = Array.isArray(got) ? [...new Set(got)].filter((n): n is number => int(n, WON.length) && !had.includes(n)) : []; if (add.length) try { localStorage.setItem(EARNED, JSON.stringify([...had, ...add])); } catch { /* this visit only */ } return add.map((n) => WON[n][0]); }
const PATHS: Record<number, string> = {
  1: "M0-8.6L4-3.2H2.1L5.4 1.2H3.2L6.6 5.6H1.3V8.6H-1.3V5.6H-6.6L-3.2 1.2H-5.4L-2.1-3.2H-4Z",
  2: "M-3.8-8.4H-2V-7.6L7-4.2-2-0.6V8.4H-3.8Z",
  3: "M0-8.6L2.3-2.9 8.4-2.6 3.7 1.3 5.3 7.2 0 3.9-5.3 7.2-3.7 1.3-8.4-2.6-2.3-2.9Z",
  5: "M-8.8 5.8L-2.6-6 .4-1 2.6-4 8.8 5.8Z",
  6: "M-7.6 6.4L-8.6-4.4-3.8-.6 0-7.4 3.8-.6 8.6-4.4 7.6 6.4Z",
  7: "M2.6-9L-6 1.6H-.9L-2.8 9 6-2.4H.9Z",
  8: "M0 8C-9.6 1.6-8.8-6.6-4-6.9-1.8-7-.5-5.6 0-4.2 .5-5.6 1.8-7 4-6.9 8.8-6.6 9.6 1.6 0 8Z",
  10: "M-3.2 8.6L-3.6 2.2C-4.4.8-4.4-.8-3.4-1.8-6.4-1.6-9-3.2-9-7.4L-7.4-4.8-6.9-8-5.3-4.6-4.2-7.6-3.4-4.2-2-3H2L3.4-4.2 4.2-7.6 5.3-4.6 6.9-8 7.4-4.8 9-7.4C9-3.2 6.4-1.6 3.4-1.8 4.4-.8 4.4.8 3.6 2.2L3.2 8.6Z",
};
const made = new Map<number, Path2D>(), pathOf = (d: number) => { let p = made.get(d); if (!p) made.set(d, p = new Path2D(PATHS[d] ?? (d < FIRST_WON ? FREE[d - OWN.length][1] : WON[d - FIRST_WON][2]))); return p; };
const light = (hex: string) => { const n = parseInt(hex.slice(1), 16); return (n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11 > 170; };
const shots = new Map<number, HTMLImageElement>();
/** A legend coin ready to draw on the green, or null until its picture is in. */
function legendImage(n: number): HTMLImageElement | null { let im = shots.get(n); if (!im) { im = new Image(); shots.set(n, im); im.onload = () => window.dispatchEvent(new Event("newport-redraw")); im.src = legendURL(n); } return im.complete && im.naturalWidth ? im : null; }
/** Centered on x, y. r is the outside radius. */
export function drawCoin(c: CanvasRenderingContext2D, x: number, y: number, r: number, k: Coin): void {
  const n = legendOf(k.d); if (n >= 0) { const im = legendImage(n), R = r * 1.42; if (im) { c.drawImage(im, x - R, y - R, R * 2, R * 2); return; } k = { c: 11, r: 0, d: 3 }; } // legend coins are a little bigger, so they show
  const face = FACES[k.c][1], [, hi, lo] = RIMS[k.r], ink = INKS[k.i ?? 0][1] || (light(face) ? "#14181d" : "#ffffff"); c.save(); c.translate(x, y); c.setLineDash([]);
  c.beginPath(); c.arc(0, r * .09, r * 1.03, 0, Math.PI * 2); c.fillStyle = "rgba(0,0,0,.42)"; c.fill();
  const g = c.createLinearGradient(-r, -r, r, r); g.addColorStop(0, hi); g.addColorStop(.5, lo); g.addColorStop(.62, hi); g.addColorStop(1, lo); c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fillStyle = g; c.fill();
  c.beginPath(); c.arc(0, 0, r * .84, 0, Math.PI * 2); c.fillStyle = face; c.fill();
  const s = r * .84 / 13; c.scale(s, s); c.fillStyle = c.strokeStyle = ink;
  if (k.d === 0) { const t = k.t || "NG"; c.font = `900 ${t.length > 1 ? 12.5 : 17}px Inter, system-ui, sans-serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(t, 0, 1); }
  else if (k.d === 4) { for (const [a, b] of [[0, -4.4], [-4.3, 1.1], [4.3, 1.1]]) { c.beginPath(); c.arc(a, b, 3.9, 0, Math.PI * 2); c.fill(); } c.lineWidth = 2; c.lineCap = "round"; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(.4, 5, 2.6, 8.6); c.stroke(); }
  else if (k.d === 9) { for (const a of [-3.6, 3.6]) { c.beginPath(); c.ellipse(a, -2.8, 1.6, 2.4, 0, 0, Math.PI * 2); c.fill(); } c.lineWidth = 2; c.lineCap = "round"; c.beginPath(); c.arc(0, 0, 6.4, .35, Math.PI - .35); c.stroke(); }
  else if (k.d === 11) { c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 7.4, 0, Math.PI * 2); c.stroke(); c.beginPath(); c.arc(0, 0, 3, 0, Math.PI * 2); c.fill(); }
  else if (k.d < OWN.length) c.fill(pathOf(k.d));
  else { c.scale(.083, .083); c.translate(-128, -128); c.fill(pathOf(k.d)); }
  c.restore();
}
let pic: { key: string; url: string } | null = null;
/** The player's own coin as a picture, for places drawn as SVG. */
export function myCoinURL(): string { const k = myCoin(), leg = legendOf(k.d); if (leg >= 0) return legendURL(leg); const key = JSON.stringify(k); if (pic?.key === key) return pic.url; const el = document.createElement("canvas"), c = el.getContext("2d"); el.width = el.height = 96; if (!c) return ""; drawCoin(c, 48, 47, 44, k); pic = { key, url: el.toDataURL() }; return pic.url; }
/** One legend coin, moving. */
export const LegendArt = ({ n }: { n: number }) => <span className="legend-art" dangerouslySetInnerHTML={{ __html: legendSVG(n) }} />;
/** The moment you earn one. */
export function LegendWin({ n, use, close }: { n: number; use: () => void; close: () => void }) {
  return createPortal(<div className="legend-win" role="dialog" aria-modal="true" aria-label={`Legend coin earned: ${LEGENDS[n][0]}`}><LegendArt n={n} /><p>Legend coin earned</p><h2>{LEGENDS[n][0]}</h2><small>{LEGENDS[n][1]}</small><div><button type="button" onClick={use}>Use it now</button><button type="button" onClick={close}>Later</button></div></div>, document.body);
}
export function CoinPic({ coin, size }: { coin: Coin; size: number }) { const n = legendOf(coin.d); return n >= 0 ? <img className="legend-pic" src={legendURL(n)} width={size} height={size} alt="" /> : <DrawnCoin coin={coin} size={size} />; }
function DrawnCoin({ coin, size }: { coin: Coin; size: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => { const el = ref.current, c = el?.getContext("2d"); if (!el || !c) return; const d = Math.min(3, window.devicePixelRatio || 1); el.width = el.height = size * d; c.setTransform(d, 0, 0, d, 0, 0); drawCoin(c, size / 2, size / 2 - 1, size / 2 - 3, coin); }, [coin, size]);
  return <canvas ref={ref} style={{ width: size, height: size }} aria-hidden="true" />;
}
export function CoinSheet() {
  const [k, setK] = useState<Coin>(myCoin), [need, setNeed] = useState(-1), won = wonCoins(), set = (x: Partial<Coin>) => { const n = { ...k, ...x }; setK(n); setMyCoin(n); setNeed(-1); };
  const dots = (title: string, list: readonly (readonly [string, string])[], at: number, pick: (i: number) => void) => <><h4>{title}</h4><div className="coin-dots" role="group" aria-label={title}>{list.map(([n, c], i) => <button key={n} type="button" aria-label={n} aria-pressed={at === i} className={at === i ? "sel" : ""} style={c ? { background: c } : { background: "linear-gradient(135deg, #fff 50%, #14181d 50%)" }} onClick={() => pick(i)} />)}</div></>;
  const icon = (d: number) => { const w = d - FIRST_WON, shut = w >= 0 && !won.includes(w); return <button key={d} type="button" className={(k.d === d ? "sel" : "") + (shut ? " shut" : "")} aria-pressed={k.d === d} aria-label={shut ? `${DESIGNS[d]}, locked. ${WON[w][1]}` : DESIGNS[d]} onClick={() => shut ? setNeed(w) : set({ d })}><CoinPic coin={shut ? { c: 11, r: 3, d } : { ...k, d }} size={52} /><small>{DESIGNS[d]}</small></button>; };
  const peek = need >= ICONS.length ? need - ICONS.length : need < 0 ? legendOf(k.d) : -1, leg = legendOf(k.d) >= 0;
  return <div className="coin-page">
    <div className="coin-show">{peek >= 0 ? <span style={{ width: 92, flex: "none" }}><LegendArt n={peek} /></span> : <CoinPic coin={k} size={76} />}<p role="status">{need >= 0 ? <><b>{WON[need][0]}</b><br />{WON[need][1]}</> : leg ? <><b>{DESIGNS[k.d]}</b><br />Legend coins keep their own colors.</> : "The coin you aim with on the green."}</p></div>
    {!leg && <>{dots("Coin color", FACES, k.c, (c) => set({ c }))}{dots("Icon color", INKS, k.i ?? 0, (i) => set({ i: i || undefined }))}
    <h4>Rim</h4><div className="coin-dots rims" role="group" aria-label="Rim">{RIMS.map(([n, hi, lo], i) => <button key={n} type="button" aria-label={n} aria-pressed={k.r === i} className={k.r === i ? "sel" : ""} style={{ background: `linear-gradient(135deg, ${hi}, ${lo})`, color: i === 3 ? "#fff" : "#14181d" }} onClick={() => set({ r: i })}>{n}</button>)}</div></>}
    <h4>Icon</h4>{k.d === 0 && <label className="coin-init">Your initials <input value={k.t ?? ""} maxLength={6} placeholder="NG" autoCapitalize="characters" autoComplete="off" onChange={(e) => set({ t: cleanInitials(e.target.value) || undefined })} /></label>}
    <div className="coin-grid" role="group" aria-label="Icon">{Array.from({ length: FIRST_WON }, (_, d) => icon(d))}</div>
    <h4>Legend coins, {won.filter((x) => x >= ICONS.length).length} of {LEGENDS.length}</h4><p>The hardest things to do in Road to the Tour. Tap one to see it and how to earn it.</p>
    <div className="coin-grid legends" role="group" aria-label="Legend coins">{LEGENDS.map((_, i) => icon(FIRST_LEGEND + i))}</div>
    <h4>Earned in Road to the Tour, {won.filter((x) => x < ICONS.length).length} of {ICONS.length}</h4><p>Tap a locked one to see how to earn it. Once you have it, it's yours for good.</p>
    <div className="coin-grid" role="group" aria-label="Earned icons">{ICONS.map((_, i) => icon(FIRST_WON + i))}</div>
  </div>;
}
/** The way in, wherever equipment or settings are listed. */
export function CoinRow({ open }: { open: () => void }) { const k = myCoin(); return <button type="button" className="coin-row" onClick={open}><CoinPic coin={k} size={52} /><span><b>Change my coin</b><small>Color, rim and 100 designs</small></span></button>; }
