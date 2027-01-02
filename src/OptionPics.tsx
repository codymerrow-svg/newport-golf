// Pictures for the Options page: every choice shows what it does before it's tapped.
import type { ReactNode } from "react";
import type { ScreenLook } from "./knows";
import { DIFFS } from "./game";
import { DIFF_COL } from "./Pickers";
import MeterCircle from "./MeterCircle";
import { NEEDLES, needleEdge, setNeedle, useNeedle } from "./needle";
import { useMeterLook } from "./knows";

const line = { fill: "none", stroke: "currentColor", strokeWidth: 2.2, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const ICONS: Record<string, ReactNode> = {
  big: <><path d="M2.500 26L10.500 6l8 20M5.500 19.500h10" /><path d="M21 26l4-10 4.500 10M22.500 22.500h5.500" /></>,
  tv: <><rect x="3" y="8" width="17" height="15" rx="2.5" /><path d="M20 13l8-4.500v14L20 18" /><circle cx="11.500" cy="15.500" r="3.500" /></>,
  timing: <><circle cx="16" cy="17.500" r="10.500" /><path d="M16 17.500l4.500-5M12.500 3h7M16 3v4" /></>,
  people: <><circle cx="11" cy="11" r="4.500" /><circle cx="22" cy="12.500" r="3.500" /><path d="M3.500 27c0-6 3-9.500 7.500-9.500s7.500 3.500 7.500 9.500M20 18.500c5-1 8.500 2.500 8.500 8.500" /></>,
  film: <><rect x="4" y="12" width="24" height="15" rx="2" /><path d="M4 12L26 5l1.500 4.500L9 12M10 8l3 3M17 6l3 3M14 17v5.500l5-2.700z" /></>,
  slope: <><path d="M2.500 26L29 17.500V26z" /><circle cx="7" cy="20" r="2.200" /><path d="M24 18.500V5l6 3-6 3" /></>,
  mic: <><rect x="11" y="3" width="10" height="16" rx="5" /><path d="M6 15a10 10 0 0 0 20 0M16 25v4M11 29h10" /></>,
  cap: <><path d="M5 20a11 11 0 0 1 22 0" /><path d="M3 20h26c0 3-5 4.500-13 4.500S3 23 3 20z" /><path d="M16 9V6" /></>,
  sound: <><path d="M4 12h5l7-6v20l-7-6H4z" /><path d="M20.500 11.500a6 6 0 0 1 0 9M24 8a11 11 0 0 1 0 16" /></>,
  music: <><circle cx="8.500" cy="24" r="4" /><circle cx="23.500" cy="21" r="4" /><path d="M12.500 24V8l15-3.500V21M12.500 13l15-3.500" /></>,
  crowd: <><path d="M3 27l3-9h20l3 9M6 18V9M26 18V9" /><circle cx="10.500" cy="12.500" r="2.500" /><circle cx="16" cy="9.500" r="2.500" /><circle cx="21.500" cy="12.500" r="2.500" /><path d="M10 23h12" /></>,
  buzz: <><rect x="10" y="4" width="12" height="24" rx="2.500" /><path d="M14.500 24.500h3M6 11v10M2.500 13.500v5M26 11v10M29.500 13.500v5" /></>,
  face: <><path d="M23 3l-5 17" /><path d="M18 20c-5-1-12 1-13 5 3 4 11 4 14 1z" /><path d="M9 24.500h7M10 21.900h7" /></>,
  made: <><path d="M3 11h16a4 4 0 1 0-4-4M3 17h23a4 4 0 1 1-4 4M3 23h11a3 3 0 1 1-3 3" /></>,
  live: <><circle cx="11" cy="11" r="4.500" /><path d="M11 2.500v1.500M2.500 11H4M5 5l1 1M17 5l-1 1" /><path d="M10 26a5 5 0 0 1 .5-9.900A7 7 0 0 1 24 18a4 4 0 0 1 0 8z" /></>,
  calm: <><circle cx="16" cy="13" r="5.500" /><path d="M16 2.500v2M5.500 13h2M24.500 13h2M8.500 5.500L10 7M23.500 5.500L22 7M4 24h24M9 28.500h14" /></>,
};
export const OptIcon = ({ k }: { k: string }) => <svg className="opt-ico" viewBox="0 0 32 32" aria-hidden="true" {...line}>{ICONS[k]}</svg>;

/** An on/off tile: a picture, what it does, and a switch. The whole tile is the button. */
export function Tile({ icon, name, say, on, set, off }: { icon: string; name: string; say: string; on: boolean; set: (on: boolean) => void; off?: boolean }) {
  return <label className={"toggle opt-tile" + (on ? " is-on" : "") + (off ? " is-off" : "")}><input type="checkbox" role="switch" checked={on} disabled={off} onChange={(e) => set(e.target.checked)} /><OptIcon k={icon} /><span><b>{name}</b><small>{say}</small></span><i aria-hidden="true" /></label>;
}

/** The same tile, when it opens a page instead of switching something. */
export function TileLink({ icon, name, say, open }: { icon: string; name: string; say: string; open: () => void }) {
  return <button type="button" className="opt-tile opt-link" onClick={open}><OptIcon k={icon} /><span><b>{name}</b><small>{say}</small></span><em aria-hidden="true">›</em></button>;
}

/** A tiny picture of the game in each set of colors. */
function Shot({ tv, clip }: { tv: boolean; clip?: string }) {
  const c = tv ? { bar: "#090a0c", ink: "#fff", hot: "#ffc531", on: "#171002", r: 0 } : { bar: "#16241b", ink: "#eaf3ec", hot: "#2fbf71", on: "#06210f", r: 4 };
  return <g clipPath={clip}><rect width="100" height="118" fill="#2f6b38" /><path d="M36 118C30 80 66 66 52 22h16c12 44-20 58-6 96z" fill="#57a04e" /><ellipse cx="60" cy="24" rx="15" ry="8" fill="#8ccf74" /><path d="M61 24V11l8 3-8 3" fill="#ff4d43" stroke="#fff" strokeWidth="1.200" />
    <rect x={tv ? 0 : 5} y={tv ? 0 : 5} width={tv ? 100 : 90} height="17" rx={c.r} fill={c.bar} />{tv && <rect y="17" width="100" height="2" fill={c.hot} />}<rect x="11" y="10" width="22" height="6" rx={c.r / 4} fill={c.hot} /><rect x="38" y="11" width="28" height="4" fill={c.ink} opacity=".85" /><rect x="78" y="10" width="9" height="6" fill={c.ink} />
    <rect x="28" y="95" width="44" height="17" rx={c.r * 1.500} fill={c.hot} /><text x="50" y="107.500" textAnchor="middle" fontSize="11" fontWeight="800" fill={c.on} fontFamily="Inter, system-ui, sans-serif">HIT</text><rect x="6" y="97" width="17" height="13" rx={c.r} fill={c.bar} /><rect x="77" y="97" width="17" height="13" rx={c.r} fill={c.bar} /></g>;
}
export function LookPick({ value, set, now }: { value: ScreenLook; set: (x: ScreenLook) => void; /** What Auto gives right now. */ now: "Green" | "TV" }) {
  return <div className="opt-cards" role="group" aria-label="Screen colors">{([["auto", "Auto", `Follows your swing. Now: ${now}`], ["classic", "Green", "Always green, rounded"], ["broadcast", "TV", "Always black and gold"]] as const).map(([k, l, say]) =>
    <button key={k} type="button" className={value === k ? "on" : ""} aria-pressed={value === k} onClick={() => set(k)}><svg viewBox="0 0 100 118" aria-hidden="true">{k === "auto" ? <><clipPath id="look-a"><path d="M0 0H72L28 118H0Z" /></clipPath><clipPath id="look-b"><path d="M72 0H100V118H28Z" /></clipPath><Shot tv={false} clip="url(#look-a)" /><Shot tv clip="url(#look-b)" /><path d="M72 0L28 118" stroke="#fff" strokeWidth="2.500" /></> : <Shot tv={k === "broadcast"} />}</svg><b>{l}</b><small>{say}</small></button>)}</div>;
}
export type Sky = "simulated" | "live" | "calm";
export function SkyPick({ value, set, off }: { value: Sky; set: (x: Sky) => void; off: boolean }) {
  return <div className="opt-cards sky" role="group" aria-label="Weather mode">{([["simulated", "made", "Simulated", "Made-up wind, new each round"], ["live", "live", "Live", "Newport's real forecast"], ["calm", "calm", "Calm", "No wind at all"]] as const).map(([k, i, l, say]) =>
    <button key={k} type="button" className={k + (value === k ? " on" : "")} aria-pressed={value === k} disabled={off} onClick={() => set(k)}><OptIcon k={i} /><b>{l}</b><small>{say}</small></button>)}</div>;
}

/** What changes from level to level, all four side by side. The numbers come from the engine's own tables. */
const ROWS: [string, [string, string, string, string]][] = [
  ["How far shots stray", ["35% less", "15% less", "Normal", "15% more"]],
  ["Time to strike it pure, on the meter", ["¼ sec", "0.15 sec", "0.09 sec", "0.06 sec"]],
  ["Putts drop inside", ["4 feet", "3 feet", "2 feet", "15 inches"]],
  ["Power for uphill and downhill putts", ["A start for you", "A start for you", "Your call", "Your call"]],
  ["Line showing where a putt rolls", ["Always", "Always", "3 peeks", "3 peeks"]],
  ["Slope marks on greens", ["Yes", "Yes", "Yes", "No"]],
  ["Points toward your level", ["Half", "Normal", "1½ times", "Double"]],
];
export function LevelTable({ value, set, off }: { value: number; set: (i: number) => void; off: boolean }) {
  return <div className="levels" role="table" aria-label="What each level changes">{ROWS.map(([h, cells]) => <div key={h} role="row"><small role="rowheader">{h}</small><div>{cells.map((c, i) => <span key={i} role="cell" aria-label={`${DIFFS[i]}: ${c}`} className={i === value ? "sel" : ""} style={{ color: i === value ? "#0c1310" : DIFF_COL[i], background: i === value ? DIFF_COL[i] : undefined }} onClick={off ? undefined : () => set(i)}>{c}</span>)}</div></div>)}</div>;
}

/** Colors for the moving part of the meter, tried on the meter in use. */
export function NeedlePick() {
  const n = useNeedle(), look = useMeterLook(), c = NEEDLES[n][1];
  return <div className="needles"><b>Needle color</b><div className="needle-try">{look === "circle" ? <MeterCircle bare a={-.25} b={.25} target={1} pos={.62} /> : <div className="needle-bar"><div><div className="mz" style={{ left: 0, width: "17%", background: "rgba(255,255,255,.18)" }} /><div className="mz" style={{ left: "17%", width: "69%", background: "rgba(120,200,120,.55)" }} /><div className="mz" style={{ left: "86%", width: "7%", background: "rgba(255,170,40,.85)" }} /><div className="mz" style={{ left: "93%", width: "7%", background: "rgba(235,50,45,.9)" }} /><div className="mz acc" style={{ left: "12%", width: "10%" }} /><div className="mk pos" style={{ left: "58%", background: c, boxShadow: `0 0 0 1.500px ${needleEdge(n)}` }} /></div></div>}</div>
    <div className="needle-grid" role="group" aria-label="Needle color">{NEEDLES.map(([l, h], i) => <button key={l} type="button" className={n === i ? "sel" : ""} aria-pressed={n === i} aria-label={l} onClick={() => setNeedle(i)}><i style={{ background: h }} /></button>)}</div><small>{NEEDLES[n][0]}</small></div>;
}
