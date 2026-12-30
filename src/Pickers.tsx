import MeterCircle, { EndPic } from "./MeterCircle";
import { setMeterLook, setTempoPref, tempoPref, ENDS, setMeterEnd, useMeterEnd, useMeterLook } from "./knows";
import { PACES, type Pace } from "./tempo";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { DIFFS, fmtToPar } from "./game";
import { TEES } from "./engine/engine";
import { fetchEarlier, fetchTop } from "./leaderboard";
import { fmtDate } from "./season";

/** A menu section with its own color. Everything selected inside it takes that color. */
export function Sec({ title, color, ink = "#0d1512", children, note, id }: { title: string; color: string; ink?: string; children: ReactNode; note?: string; id?: string }) {
  return <section className="sec" id={id} style={{ "--accent": color, "--on-ink": ink } as CSSProperties}><h3>{title}</h3>{children}{note && <p className="muted small">{note}</p>}</section>;
}

export const DIFF_COL = ["#35c46f", "#3aa0ff", "#ff9d2e", "#ff4d57"];
const DIFF_SAY = ["Easiest. Putts drop inside 4 feet.", "Friendly. Putts drop inside 3 feet.", "Tough. Putts drop inside 2 feet.", "Hardest. Putts drop inside 15 inches. No gimmes."];
/** Difficulty as an upward ramp. Tap a step or drag along it. */
export function Ramp({ value, set, disabled, small }: { value: number; set: (i: number) => void; disabled?: boolean; small?: boolean }) {
  const ref = useRef<HTMLDivElement>(null), at = (x: number) => { const r = ref.current!.getBoundingClientRect(); return Math.max(0, Math.min(3, Math.floor(((x - r.left) / r.width) * 4))); };
  const lo = small ? 40 : 46, step = small ? 5 : 15, h = lo + step * 4;
  return <div className={"ramp-wrap" + (small ? " sm" : "")}>
    <div className="ramp" ref={ref} role="group" aria-label="Difficulty" style={{ height: h }} onPointerMove={(e) => { if (!disabled && e.buttons) { const i = at(e.clientX); if (i !== value) set(i); } }}>
      {DIFFS.map((d, i) => { const a = (step * 3) / 4; void a; const w = lo + step * (i + 1);
        return <button key={d} type="button" className={i === value ? "sel" : i < value ? "under" : ""} aria-pressed={i === value} disabled={disabled} onClick={() => set(i)}
          style={{ "--rc": DIFF_COL[i], height: w, clipPath: `polygon(0 ${step}px, 100% 0, 100% 100%, 0 100%)` } as CSSProperties}>{d}</button>; })}
    </div>
    {!small && <p className="ramp-say" style={{ color: DIFF_COL[value] }}><b>{DIFFS[value]}.</b> {DIFF_SAY[value]}</p>}
  </div>;
}

const TEE_COL = ["#2f7bff", "#f4f6f3", "#e9b91e", "#ff7eb6"];
/** Tee buttons in the colors of the real markers. */
export function TeePick({ value, set, disabled, ladies }: { value: number; set: (i: number, ladies: boolean) => void; disabled?: boolean; ladies?: boolean }) {
  const names = ladies === undefined ? TEES : [...TEES, "Ladies"], cur = ladies && value === 2 ? 3 : value;
  return <div className="seg tee-seg" role="group" aria-label="Tees">{names.map((t, i) => <button key={t} type="button" className={i === cur ? "on" : ""} aria-pressed={i === cur} disabled={disabled} style={{ "--tc": TEE_COL[i] } as CSSProperties}
    aria-label={i === 3 ? "Ladies tees (plays from Gold, Newport's women's tee)" : undefined} onClick={() => set(Math.min(2, i), i === 3)}><i aria-hidden="true" />{t}</button>)}</div>;
}

/** Swing style, picked by picture. */
export function SwingPick({ value, set, only }: { value: "Tap" | "Meter"; set: (m: "Tap" | "Meter") => void; /** The mode is locked to the meter: pick only how it looks. */ only?: boolean }) {
  const look = useMeterLook(), meter = value === "Meter" || only, pick = (x: "bar" | "circle") => { setMeterLook(x); if (!only) set("Meter"); };
  return <div className={"swing-pick" + (only ? "" : " three")} role="group" aria-label="Swing style">
    {!only && <button type="button" className={value === "Tap" ? "on" : ""} aria-pressed={value === "Tap"} onClick={() => set("Tap")}>
      <svg viewBox="0 0 150 90" aria-hidden="true"><rect x="22" y="14" width="106" height="40" rx="12" fill="#2fbf71" /><text x="75" y="40" textAnchor="middle" fontSize="18" fontWeight="800" fill="#06210f">HIT</text>
        <circle cx="92" cy="46" r="15" fill="none" stroke="#fff" strokeWidth="2" opacity=".5" /><path d="M88 46c0-6 8-6 8 0v14l13 3c4 1 6 4 5 8l-2 13H93L80 68c-3-4 2-8 5-5l3 3z" fill="#ffe0c2" stroke="#5a3416" strokeWidth="1.500" /></svg>
      <b>One tap</b><small>Tap HIT and it goes</small></button>}
    <button type="button" className={meter && look === "bar" ? "on" : ""} aria-pressed={meter && look === "bar"} onClick={() => pick("bar")}>
      <svg viewBox="0 0 150 90" aria-hidden="true"><rect x="8" y="34" width="134" height="24" rx="5" fill="#3f5a48" /><rect x="22" y="31" width="30" height="30" rx="2" fill="#ffe63c" /><rect x="124" y="34" width="18" height="24" rx="3" fill="#c94a40" /><rect x="118" y="29" width="4" height="34" fill="#fff" /><rect x="36" y="29" width="3" height="34" fill="#7a4b00" />
        {[[14, "1"], [120, "2"], [37, "3"]].map(([x, n]) => <g key={n}><circle cx={x} cy="15" r="10" fill="#fff" /><text x={x} y="20" textAnchor="middle" fontSize="13" fontWeight="800" fill="#14201a">{n}</text></g>)}<path d="M26 74h84m0 0l-7-5m7 5l-7 5" stroke="#cfe9d4" strokeWidth="2.500" fill="none" strokeLinecap="round" /></svg>
      <b>Swing meter</b><small>Start, power, strike</small></button>
    <button type="button" className={meter && look === "circle" ? "on" : ""} aria-pressed={meter && look === "circle"} onClick={() => pick("circle")}>
      <span className="mc-pic"><MeterCircle bare a={-.25} b={.25} target={1} pos={.7} /></span><b>Swing circle</b><small>The same three taps</small></button>
  </div>;
}

/** What rides on the end of the swing circle. Looks only: the swing and its timing never change. */
export function EndPick() {
  const now = useMeterEnd();
  return <div className="ends"><b>End of the circle</b><div className="ends-grid" role="group" aria-label="End of the circle">{ENDS.map(([k, l]) => <button key={k} type="button" className={now === k ? "on" : ""} aria-pressed={now === k} onClick={() => setMeterEnd(k)}><EndPic k={k} /><small>{l}</small></button>)}</div></div>;
}
/** How fast the meter swings. */
export function TempoPick({ simple }: { /** Plain words in the walkthrough, frame counts everywhere else. */ simple?: boolean }) {
  const [at, set] = useState<Pace>(tempoPref), pick = (x: Pace) => { set(x); setTempoPref(x); }, name = { quick: "Quick", medium: "Medium", smooth: "Smooth" };
  return <div className="tempo"><b>Swing tempo</b><small>Tour pros swing back three times longer than they swing down. These are their three most common speeds, in frames of video. How much room you get on the last tap still depends on your level.</small>
    <div className="tempo-grid" role="group" aria-label="Swing tempo"><button type="button" className={at === "level" ? "on" : ""} aria-pressed={at === "level"} onClick={() => pick("level")}><b>My level</b><small>{simple ? "Fits your level" : "Set by difficulty"}</small></button>
      {(Object.keys(PACES) as (keyof typeof PACES)[]).map((k) => <button key={k} type="button" className={at === k ? "on" : ""} aria-pressed={at === k} onClick={() => pick(k)}><b>{name[k]}</b><small>{simple ? { quick: "The fastest", medium: "In the middle", smooth: "The slowest pro speed" }[k] : `${PACES[k].join(" and ")}, ${((PACES[k][0] + PACES[k][1]) / 30).toFixed(2)} sec`}</small></button>)}</div></div>;
}

interface Card { name: string; toPar: number; total: number; tee: number; diff: number; date: string; }
let players: Promise<Map<string, Card[]>> | null = null;
/** Everyone on any board, once per visit. */
const loadPlayers = () => (players ??= (async () => {
  const jobs: Promise<Card[]>[] = []; for (let t = 0; t < 3; t++) for (let d = 0; d < 4; d++) jobs.push(fetchTop(t, d).then((r) => r.map((x) => ({ ...x, diff: d }))));
  jobs.push(fetchEarlier().then((r) => r.map((x) => ({ ...x, diff: -1 }))));
  const by = new Map<string, Card[]>(), got = await Promise.allSettled(jobs); if (got.every((g) => g.status === "rejected")) { players = null; throw new Error("offline"); }
  for (const g of got) if (g.status === "fulfilled") for (const c of g.value) { const k = c.name.trim(); if (!k) continue; const same = [...by.keys()].find((n) => n.toLowerCase() === k.toLowerCase()) ?? k; by.set(same, [...(by.get(same) ?? []), c]); }
  for (const v of by.values()) v.sort((a, b) => a.toPar - b.toPar || (a.date < b.date ? 1 : -1));
  return new Map([...by].sort((a, b) => a[0].localeCompare(b[0], undefined, { sensitivity: "base" })));
})());
export function PlayerLookup() {
  const [open, setOpen] = useState(false), [all, setAll] = useState<Map<string, Card[]> | null | "err">(null), [who, setWho] = useState<string | null>(null);
  useEffect(() => { if (!open || (all && all !== "err")) return; let live = true; loadPlayers().then((m) => live && setAll(m)).catch(() => live && setAll("err")); return () => { live = false; }; }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
  const rows = who && all && all !== "err" ? all.get(who) ?? [] : [];
  return <div className="lookup">
    <button type="button" className="lookup-btn" aria-expanded={open} aria-haspopup="listbox" onClick={() => setOpen(!open)}><span>{who ?? "Choose a player"}</span><i aria-hidden="true">{open ? "▴" : "▾"}</i></button>
    {open && <div className="lookup-list" role="listbox" aria-label="Players">{all === null ? <p className="muted small">Loading players…</p> : all === "err" ? <p className="muted small">Couldn't load the players (offline?).</p> : all.size ? [...all].map(([n, r]) =>
      <button key={n} type="button" role="option" aria-selected={n === who} onClick={() => { setWho(n); setOpen(false); }}><b>{n}</b><small>Best {fmtToPar(r[0].toPar)} · {r.length} round{r.length > 1 ? "s" : ""}</small></button>) : <p className="muted small">Nobody has posted a round yet.</p>}</div>}
    {rows.length > 0 && !open && <ol className="lb">{rows.slice(0, 8).map((c, i) => <li key={i}><b>{fmtToPar(c.toPar)}</b> ({c.total}) · {TEES[c.tee] ?? ""}{c.diff >= 0 ? ` · ${DIFFS[c.diff]}` : ""} · {fmtDate(c.date)}</li>)}</ol>}
  </div>;
}
