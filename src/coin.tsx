// The ball marker a player aims with on the green. Drawn from plain shapes, so it stays sharp at any size and nothing loads.
import { useEffect, useRef, useState } from "react";
import { BANDS } from "./bands";

/** c: face color, r: rim, d: design, t: up to two letters for the "Initials" design. */
export interface Coin { c: number; r: number; d: number; t?: string; }
export const RIMS: [string, string, string][] = [["Gold", "#ffd873", "#a86f0c"], ["Silver", "#ffffff", "#8b97a6"], ["Copper", "#f5b186", "#8a4518"], ["Black", "#4a525c", "#0b0e12"]];
export const DESIGNS = ["Initials", "Pine tree", "Flag", "Star", "Shamrock", "Mountain", "Crown", "Lightning", "Heart", "Smiley", "Moose", "Target"];
const KEY = "newport-coin", START: Coin = { c: 6, r: 0, d: 1 }, FACES = [...BANDS.map(([n, c]) => [n, c] as const), ["White", "#f4f6f2"] as const, ["Black", "#14181d"] as const];
const int = (x: unknown, n: number) => Number.isInteger(x) && (x as number) >= 0 && (x as number) < n;
export const cleanInitials = (s: string): string => s.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 2);
export function okCoin(x: unknown): x is Coin { const c = x as Coin; return !!c && typeof c === "object" && int(c.c, FACES.length) && int(c.r, RIMS.length) && int(c.d, DESIGNS.length) && (c.t === undefined || typeof c.t === "string" && c.t === cleanInitials(c.t)); }
let now: Coin | null = null;
const saved = (): Coin | null => { try { const c = JSON.parse(localStorage.getItem(KEY) || "null") as unknown; return okCoin(c) ? c : null; } catch { return null; } };
export const pickedCoin = (): Coin | undefined => saved() ?? undefined;
export const myCoin = (): Coin => now ??= saved() ?? START;
export function setMyCoin(c: Coin): void { now = c; try { localStorage.setItem(KEY, JSON.stringify(c)); } catch { /* this visit only */ } window.dispatchEvent(new Event("newport-redraw")); }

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
const made = new Map<number, Path2D>(), pathOf = (d: number) => { let p = made.get(d); if (!p) made.set(d, p = new Path2D(PATHS[d])); return p; };
const light = (hex: string) => { const n = parseInt(hex.slice(1), 16); return (n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11 > 170; };
/** Centered on x, y. r is the outside radius. */
export function drawCoin(c: CanvasRenderingContext2D, x: number, y: number, r: number, k: Coin): void {
  const face = FACES[k.c][1], [, hi, lo] = RIMS[k.r], ink = light(face) ? "#14181d" : "#ffffff"; c.save(); c.translate(x, y); c.setLineDash([]);
  c.beginPath(); c.arc(0, r * .09, r * 1.03, 0, Math.PI * 2); c.fillStyle = "rgba(0,0,0,.42)"; c.fill();
  const g = c.createLinearGradient(-r, -r, r, r); g.addColorStop(0, hi); g.addColorStop(.5, lo); g.addColorStop(.62, hi); g.addColorStop(1, lo); c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fillStyle = g; c.fill();
  c.beginPath(); c.arc(0, 0, r * .84, 0, Math.PI * 2); c.fillStyle = face; c.fill();
  const s = r * .84 / 13; c.scale(s, s); c.fillStyle = c.strokeStyle = ink;
  if (k.d === 0) { const t = k.t || "NG"; c.font = `900 ${t.length > 1 ? 12.5 : 17}px Inter, system-ui, sans-serif`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(t, 0, 1); }
  else if (k.d === 4) { for (const [a, b] of [[0, -4.4], [-4.3, 1.1], [4.3, 1.1]]) { c.beginPath(); c.arc(a, b, 3.9, 0, Math.PI * 2); c.fill(); } c.lineWidth = 2; c.lineCap = "round"; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(.4, 5, 2.6, 8.6); c.stroke(); }
  else if (k.d === 9) { for (const a of [-3.6, 3.6]) { c.beginPath(); c.ellipse(a, -2.8, 1.6, 2.4, 0, 0, Math.PI * 2); c.fill(); } c.lineWidth = 2; c.lineCap = "round"; c.beginPath(); c.arc(0, 0, 6.4, .35, Math.PI - .35); c.stroke(); }
  else if (k.d === 11) { c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 7.4, 0, Math.PI * 2); c.stroke(); c.beginPath(); c.arc(0, 0, 3, 0, Math.PI * 2); c.fill(); }
  else c.fill(pathOf(k.d));
  c.restore();
}
export function CoinPic({ coin, size }: { coin: Coin; size: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => { const el = ref.current, c = el?.getContext("2d"); if (!el || !c) return; const d = Math.min(3, window.devicePixelRatio || 1); el.width = el.height = size * d; c.setTransform(d, 0, 0, d, 0, 0); drawCoin(c, size / 2, size / 2 - 1, size / 2 - 3, coin); }, [coin, size]);
  return <canvas ref={ref} style={{ width: size, height: size }} aria-hidden="true" />;
}
export function CoinSheet() {
  const [k, setK] = useState<Coin>(myCoin), set = (x: Partial<Coin>) => { const n = { ...k, ...x }; setK(n); setMyCoin(n); };
  return <div className="coin-page">
    <div className="coin-show"><CoinPic coin={k} size={132} /><p>This is the coin you aim with on the green.</p></div>
    <h4>Design</h4><div className="coin-grid" role="group" aria-label="Design">{DESIGNS.map((n, d) => <button key={n} type="button" className={k.d === d ? "sel" : ""} aria-pressed={k.d === d} onClick={() => set({ d })}><CoinPic coin={{ ...k, d }} size={52} /><small>{n}</small></button>)}</div>
    {k.d === 0 && <label className="coin-init">Your initials <input value={k.t ?? ""} maxLength={6} placeholder="NG" autoCapitalize="characters" autoComplete="off" onChange={(e) => set({ t: cleanInitials(e.target.value) || undefined })} /></label>}
    <h4>Color</h4><div className="coin-dots" role="group" aria-label="Color">{FACES.map(([n, c], i) => <button key={n} type="button" aria-label={n} aria-pressed={k.c === i} className={k.c === i ? "sel" : ""} style={{ background: c }} onClick={() => set({ c: i })} />)}</div>
    <h4>Rim</h4><div className="coin-dots rims" role="group" aria-label="Rim">{RIMS.map(([n, hi, lo], i) => <button key={n} type="button" aria-label={n} aria-pressed={k.r === i} className={k.r === i ? "sel" : ""} style={{ background: `linear-gradient(135deg, ${hi}, ${lo})`, color: i === 3 ? "#fff" : "#14181d" }} onClick={() => set({ r: i })}>{n}</button>)}</div>
  </div>;
}
/** The way in, wherever equipment or settings are listed. */
export function CoinRow({ open }: { open: () => void }) { const k = myCoin(); return <button type="button" className="coin-row" onClick={open}><CoinPic coin={k} size={52} /><span><b>Change my coin</b><small>{DESIGNS[k.d]}, {RIMS[k.r][0].toLowerCase()} rim</small></span></button>; }
