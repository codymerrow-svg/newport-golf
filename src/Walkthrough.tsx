// How to play, with the switches for each part right where it's explained. Once for someone with an account; every visit for a guest.
import { useEffect, useRef, useState, type ReactNode } from "react";
import { SwingPick, TempoPick } from "./Pickers";
import { BANDS, myBand, setMyBand } from "./bands";
import { CoinPic, DESIGNS, myCoin, setMyCoin, type Coin } from "./coin";
import { pickedTracer, setTracer, TracerDot, TRACERS } from "./tracer";
import { useMeterLook, tempoPref } from "./knows";
import { ShotArt } from "./ShotPick";
import MeterCircle, { clockOf, armAt } from "./MeterCircle";
import { backPos, downPos, HI, LO, tempo } from "./tempo";
import type { PuttReadMode } from "./MapCanvas";

const SEEN = "newport-walk-seen", VISIT = "newport-walk-visit", NEWS = "newport-news-seen", ISSUE = "89";
export function wantsWalk(signedIn: boolean, played: boolean): boolean {
  try { if (navigator.webdriver && localStorage.getItem("newport-walk-test") !== "1") return false; return signedIn ? !played && !localStorage.getItem(SEEN) : !sessionStorage.getItem(VISIT); } catch { return false; }
}
export function walkSeen(): void { try { localStorage.setItem(SEEN, "1"); sessionStorage.setItem(VISIT, "1"); newsSeen(); } catch { /* nothing to remember it with */ } }
/** One line on the main menu, one time, for people who were already playing before these settings came in. */
export function wantsNews(played: boolean): boolean { try { if (navigator.webdriver && localStorage.getItem("newport-walk-test") !== "1") return false; return played && localStorage.getItem(NEWS) !== ISSUE; } catch { return false; } }
export function newsSeen(): void { try { localStorage.setItem(NEWS, ISSUE); } catch { /* nothing to remember it with */ } }
type Flip = { on: boolean; set: (on: boolean) => void; off?: boolean };
export interface WalkSet { swing: "Tap" | "Meter"; setSwing: (m: "Tap" | "Meter") => void; lockSwing: boolean; face: Flip; advice: Flip; weather: "simulated" | "live" | "calm"; setWeather: (w: "simulated" | "live" | "calm") => void; lockWeather: boolean; read: PuttReadMode; setRead: (r: PuttReadMode) => void; gimme: Flip; tv: Flip; diff: string; fly: Flip; calls: Flip; sound: Flip; buzz: Flip; crowd: Flip; }
const Sw = ({ f, children }: { f: Flip; children: ReactNode }) => <label className="toggle"><input type="checkbox" checked={f.on} disabled={f.off} onChange={(e) => f.set(e.target.checked)} /> {children}</label>;
const Seg = <T extends string>({ v, set, of, label, off }: { v: T; set: (v: T) => void; of: readonly (readonly [T, string])[]; label: string; off?: boolean }) => <div className="seg" role="group" aria-label={label}>{of.map(([k, l]) => <button key={k} type="button" className={k === v ? "on" : ""} disabled={off} onClick={() => set(k)}>{l}</button>)}</div>;

const calm = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
/** The meter they picked, swinging by itself at the speed they picked. */
function SwingDemo({ diff }: { diff: string }) {
  const look = useMeterLook(), [t, setT] = useState(calm() ? .9 : 0); useEffect(() => { if (calm()) return; let id = 0; const t0 = performance.now(), go = (n: number) => { setT((n - t0) / 1000); id = requestAnimationFrame(go); }; id = requestAnimationFrame(go); return () => cancelAnimationFrame(id); }, []);
  const { back, down } = tempo(diff, "full", tempoPref()), x = t % (back + down + 1.9) - .5, pos = x < 0 ? 0 : x < back ? backPos(x, back, 1) : x < back + down ? downPos(x - back, down, 1) : x < back + down + .3 ? downPos(x - back, down, 1) : 0, on = x < 0 ? 0 : x < back ? 1 : x < back + down + .3 ? 2 : -1, at = (p: number) => (p - LO) / (HI - LO) * 100;
  return <div className="walk-demo" role="img" aria-label="The swing meter in motion: start, power, strike">{look === "circle" ? <MeterCircle bare a={-.16} b={.16} target={1} pos={pos} /> : <div className="wd-bar"><i style={{ left: `${at(-.16)}%`, width: `${at(.16) - at(-.16)}%` }} className="y" /><i style={{ left: `${at(1)}%`, right: 0 }} className="o" /><i style={{ left: `${at(1.1)}%`, right: 0 }} className="r" /><i className="w" style={{ left: `${at(1)}%` }} /><i className="m" style={{ left: `${at(pos)}%` }} /></div>}
    <ol>{["Start", "Power", "Strike"].map((l, i) => <li key={l} className={on === i ? "on" : ""}><b>{i + 1}</b>{l}</li>)}</ol></div>;
}
/** Tracer, ball marker and scoreboard color, a few of each. The rest are in Options. */
function Looks() {
  const [tr, setTr] = useState(pickedTracer() ?? 0), [c, setC] = useState<Coin>(myCoin), [b, setB] = useState(myBand()?.[0] ?? 0), coin = (x: Partial<Coin>) => { const n = { ...c, ...x }; setC(n); setMyCoin(n); };
  return <><h4>Shot tracer</h4><p className="small">The line your ball leaves in the air. Friends see it too.</p><div className="look-row" role="group" aria-label="Shot tracer">{TRACERS.map(([l], i) => <button key={l} type="button" aria-label={l} aria-pressed={tr === i} className={tr === i ? "on" : ""} onClick={() => { setTr(i); setTracer(i); }}><TracerDot n={i} /></button>)}</div>
    <h4>Ball marker</h4><p className="small">The coin you aim with on the green. There are 75, and 25 of them are earned in Road to the Tour.</p><div className="look-row" role="group" aria-label="Ball marker">{[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 0].map((d) => <button key={d} type="button" aria-label={DESIGNS[d]} aria-pressed={c.d === d} className={c.d === d ? "on" : ""} onClick={() => coin({ d })}><CoinPic coin={{ ...c, d }} size={44} /></button>)}</div>
    <h4>Your color</h4><p className="small">Goes behind your name when you play friends.</p><div className="look-row" role="group" aria-label="Your color">{BANDS.map(([l, h], i) => <button key={l} type="button" aria-label={l} aria-pressed={b === i} className={b === i ? "on" : ""} onClick={() => { setB(i); const old = myBand()?.[1] ?? 4; setMyBand([i, old === i ? (i + 4) % BANDS.length : old]); }}><i style={{ background: h }} /></button>)}</div></>;
}

export function Walkthrough({ s, guest, account, done, replay }: { s: WalkSet; guest: boolean; account: () => void; done: () => void; replay: boolean }) {
  const [at, setAt] = useState(0), look = useMeterLook(), [, again] = useState(0), top = useRef<HTMLDivElement>(null); useEffect(() => { top.current?.scrollTo(0, 0); }, [at]);
  const pic = (n: string, alt: string) => <img src={`./walk/${n}.webp`} alt={alt} />, meter = s.swing === "Meter";
  const pages: [string, ReactNode][] = [
    ["Your swing", <><p>Pick how you want to swing. You can switch any time.</p>{s.lockSwing && <p className="small">This mode always uses the swing meter.</p>}<SwingPick value={s.swing} set={s.setSwing} only={s.lockSwing} />
      {!meter ? <p>Aim, set your power and tap HIT once. The game makes the swing for you, so all you think about is where to hit it.</p> : <><SwingDemo diff={s.diff} />
        <p><b>1.</b> Tap HIT to start. <b>2.</b> Tap at the white line for power. <b>3.</b> Tap in the yellow to strike it.</p>
        {look === "circle" ? <p>The circle is your swing as you see it, right-handed, with the ball at the bottom. Teachers call it the clock system: how far back you go sets how far it goes. {clockOf(armAt(.5))} is about half, {clockOf(armAt(.75))} is about 75%, and 12:00 is full.</p> : <p>The bar is the same swing laid out flat. How far back you go sets how far the ball goes.</p>}
        <p>Why the last tap matters: it's when the club meets the ball. Early, the clubface is still open and the ball goes right. Late, it has closed and the ball goes left. That's for a right-handed golfer.</p><Sw f={s.face}>Show the clubface after each swing</Sw></>}</>],
    ...(meter ? [["Your tempo", <><SwingDemo diff={s.diff} /><div onClick={() => again((n) => n + 1)}><TempoPick /></div><p className="small">New to this? Stay on My level. On Beginner and Amateur it's the slowest one.</p>
      <h4>Why these speeds</h4><p>On film, most tour pros take about three times as long going back as coming down. Some are quick and some are smooth, but that 3 to 1 stays the same, so every speed here keeps it. Short shots and putts run 2 to 1.</p></>] as [string, ReactNode]] : []),
    ["Aim and shots", <>{pic("aim", "The aim circle with a line to it")}
      <p>Drag the circle to where you want the ball. The shaded area around it is where most shots land.</p><p>Use <b>−</b> and <b>+</b> for power. Past 100% the ball goes farther, but the swing gets harder and misses get bigger.</p>
      <h4>Shot types</h4><p>Tap the gold <b>Shot</b> tab to change how the ball flies.</p><div className="walk-shots">{[["Straight", "No curve"], ["Draw", "Right to left"], ["Fade", "Left to right"], ["Punch", "Low"], ["High", "Lands soft"], ["Power", "10% longer"]].map(([k, l]) => <span key={k}><ShotArt k={k} size={30} /><b>{k}</b><small>{l}</small></span>)}</div></>],
    ["Wind and hills", <>{pic("wind", "The yardage card and the wind dial")}
      <p>The arrow shows which way the wind pushes your ball. "Plays" is the real distance once wind and hills are added in, so trust that number.</p><p>Tap the cap to ask your caddie.</p><Sw f={s.advice}>Caddie adjusts for my usual miss</Sw>
      <h4>Weather</h4><Seg label="Weather" v={s.weather} set={s.setWeather} off={s.lockWeather} of={[["simulated", "Simulated"], ["live", "Live"], ["calm", "Calm"]]} /></>],
    ["Putting", <>{pic("putt", "A putt lined up on the green")}
      <p>Drag your ball marker to choose the line. Slide the bar to choose how hard. The moving marks run downhill, and orange is steeper than yellow.</p><p>The line turns green when that putt drops. Pro and Tour hide the line and give you 3 putt previews a round instead.</p>
      <h4>Slope marks</h4><Seg label="Slope marks" v={s.read} set={s.setRead} of={[["flow", "Moving"], ["contours", "Lines"], ["off", "Off"]]} /><Sw f={s.gimme}>Gimmes inside 3 feet</Sw></>],
    ["Camera and sound", <>{pic("look", "The hole from above")}
      <p>Pinch with two fingers to zoom. Drag with two fingers to move the map. On a green, the <b>2.5×</b> button gets you closer.</p><p>Turn off anything you don't want:</p>
      <Sw f={s.tv}>TV camera on longer shots</Sw><Sw f={s.fly}>Play each hole's flyover</Sw><Sw f={s.calls}>Commentary</Sw><Sw f={s.sound}>Sound</Sw><Sw f={s.crowd}>Crowd on big shots</Sw><Sw f={s.buzz}>Vibration{s.buzz.off ? " (not on this phone)" : ""}</Sw></>],
    ["Your look", <><Looks /><p className="walk-where">All of this is under the <b>gear</b>, in Options, whenever you want to change it. You can play this walkthrough again there too.</p></>],
    ...(guest ? [["Save your golfer", <section className="walk-join"><b>Make a free account</b><p>All it takes is a name and a PIN. It keeps your golfer, rounds and stats on any phone. Until you sign in, this walkthrough plays each time you visit.</p><button type="button" className="primary" onClick={account}>Create an account or sign in</button></section>] as [string, ReactNode]] : [])];
  const now = Math.min(at, pages.length - 1), [title, body] = pages[now], end = now === pages.length - 1;
  return <div className="walk" role="dialog" aria-modal="true" aria-label="How to play"><header><div><h2>{title}</h2><div className="walk-dots" role="img" aria-label={`Page ${now + 1} of ${pages.length}`}>{pages.map(([t], i) => <i key={t} className={i === now ? "on" : i < now ? "was" : ""} />)}</div></div><button type="button" onClick={done}>{replay ? "Close" : "Skip"}</button></header>
    <div className="walk-in" ref={top}>{body}</div>
    <footer>{now > 0 && <button type="button" onClick={() => setAt(now - 1)}>Back</button>}<button type="button" className="primary" onClick={() => end ? done() : setAt(now + 1)}>{end ? replay ? "Done" : guest ? "Play as a guest" : "Start playing" : "Next"}</button></footer></div>;
}
