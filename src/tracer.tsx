// The color of the line your ball draws in the air. Classic is the white line (navy on snow). In a match, friends watching see yours too.
import { useState } from "react";

/** Saved by number, so only add to the end. */
export const TRACERS: [string, string][] = [["Classic", ""], ["Yellow", "#ffe03a"], ["Gold", "#ffb81f"], ["Orange", "#ff7a1a"], ["Red", "#ff3040"], ["Hot pink", "#ff4fb0"], ["Purple", "#b06bff"], ["Blue", "#3d8bff"], ["Sky", "#5fd4ff"], ["Teal", "#1fe0c4"], ["Lime", "#b6ff2e"], ["Black", "#14181d"]];
const KEY = "newport-tracer", ok = (n: unknown): n is number => typeof n === "number" && Number.isInteger(n) && n >= 0 && n < TRACERS.length;
export const okTracer = ok;
/** Undefined until they choose. */
export function pickedTracer(): number | undefined { try { const n = JSON.parse(localStorage.getItem(KEY) || "null") as unknown; return ok(n) ? n : undefined; } catch { return undefined; } }
export function setTracer(n: number): void { try { localStorage.setItem(KEY, JSON.stringify(n)); } catch { /* this visit only */ } window.dispatchEvent(new Event("newport-redraw")); }
export const tracerHex = (n: number | undefined): string => ok(n) ? TRACERS[n][1] : "";
/** The soft edge that keeps the line readable: light behind a dark line, dark behind the rest. */
export const tracerEdge = (hex: string): string => hex === "#14181d" ? "rgba(255,255,255,.75)" : "rgba(4,20,16,.6)";

const Shot = ({ n, tall }: { n: number; tall?: boolean }) => { const c = tracerHex(n) || "#fff", d = tall ? "M22 104C70 6 190 -8 262 60" : "M5 38C16 8 34 4 49 26"; return <svg viewBox={tall ? "0 0 300 124" : "0 0 54 46"} className={tall ? "tr-show" : "tr-dot"} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <rect width="300" height="124" fill="#2f5a37" />{tall && <><path d="M0 124C60 74 150 92 300 34V124Z" fill="#4c8a46" /><ellipse cx="258" cy="66" rx="38" ry="15" fill="#7dbb63" /><path d="M266 64V30l15 6-15 6" fill="#ff5a4e" stroke="#fff" strokeWidth="2" /></>}
  <path d={d} fill="none" stroke={tracerEdge(c)} strokeWidth={tall ? 6.4 : 5.4} strokeLinecap="round" /><path d={d} fill="none" stroke={c} strokeWidth={tall ? 3.2 : 2.8} strokeLinecap="round" />{tall && <circle cx="262" cy="60" r="5" fill="#fff" stroke="#0008" />}</svg>; };
export const TracerDot = ({ n }: { n: number }) => <Shot n={n} />;
export function TracerSheet() {
  const [n, setN] = useState(pickedTracer() ?? 0);
  return <div className="coin-page"><Shot n={n} tall /><p>The line behind your ball in the air. Friends in a match see your color when you hit.</p>
    <div className="coin-grid tr-grid" role="group" aria-label="Tracer color">{TRACERS.map(([l], i) => <button key={l} type="button" aria-pressed={n === i} className={n === i ? "sel" : ""} onClick={() => { setN(i); setTracer(i); }}><Shot n={i} /><small>{l}</small></button>)}</div></div>;
}
export function TracerRow({ open }: { open: () => void }) { const n = pickedTracer() ?? 0; return <button type="button" className="coin-row" onClick={open}><Shot n={n} /><span><b>Shot tracer color</b><small>{TRACERS[n][0]}</small></span></button>; }
