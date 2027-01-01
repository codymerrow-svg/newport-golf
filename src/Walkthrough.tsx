// How to play, with the switches for each part right where it's explained. Once for someone with an account; every visit for a guest.
import { useEffect, useRef, useState, type ReactNode } from "react";
import { EndPick, SwingPick, TempoPick } from "./Pickers";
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
/** What to do, in order. */
const Steps = ({ of }: { of: [string, string][] }) => <ol className="walk-steps">{of.map(([a, b]) => <li key={a}><span><b>{a}</b> {b}</span></li>)}</ol>;
/** The reason behind something, for anyone who wants it. */
const Why = ({ q, children }: { q: string; children: ReactNode }) => <details className="walk-why"><summary>{q}</summary>{children}</details>;
/** Tracer, ball marker and scoreboard color, a few of each. The rest are in Options. */
function Looks() {
  const [tr, setTr] = useState(pickedTracer() ?? 0), [c, setC] = useState<Coin>(myCoin), [b, setB] = useState(myBand()?.[0] ?? 0), coin = (x: Partial<Coin>) => { const n = { ...c, ...x }; setC(n); setMyCoin(n); };
  return <><h4>Ball trail</h4><p className="small">The line behind your ball when it flies.</p><div className="look-row" role="group" aria-label="Shot tracer">{TRACERS.map(([l], i) => <button key={l} type="button" aria-label={l} aria-pressed={tr === i} className={tr === i ? "on" : ""} onClick={() => { setTr(i); setTracer(i); }}><TracerDot n={i} /></button>)}</div>
    <h4>Your coin</h4><p className="small">The coin you aim with when you putt. You can win more in Road to the Tour.</p><div className="look-row" role="group" aria-label="Ball marker">{[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 0].map((d) => <button key={d} type="button" aria-label={DESIGNS[d]} aria-pressed={c.d === d} className={c.d === d ? "on" : ""} onClick={() => coin({ d })}><CoinPic coin={{ ...c, d }} size={44} /></button>)}</div>
    <h4>Your color</h4><p className="small">Goes behind your name when you play friends.</p><div className="look-row" role="group" aria-label="Your color">{BANDS.map(([l, h], i) => <button key={l} type="button" aria-label={l} aria-pressed={b === i} className={b === i ? "on" : ""} onClick={() => { setB(i); const old = myBand()?.[1] ?? 4; setMyBand([i, old === i ? (i + 4) % BANDS.length : old]); }}><i style={{ background: h }} /></button>)}</div></>;
}

export function Walkthrough({ s, guest, account, done, replay }: { s: WalkSet; guest: boolean; account: () => void; done: () => void; replay: boolean }) {
  const [at, setAt] = useState(0), look = useMeterLook(), [, again] = useState(0), top = useRef<HTMLDivElement>(null); useEffect(() => { top.current?.scrollTo(0, 0); }, [at]);
  const pic = (n: string, alt: string) => <img src={`./walk/${n}.webp`} alt={alt} />, meter = s.swing === "Meter";
  const pages: [string, ReactNode][] = [
    ["Your swing", <><p>How do you want to hit the ball? Pick one. You can change it later.</p>{s.lockSwing && <p className="small">This mode always uses the swing meter.</p>}<SwingPick value={s.swing} set={s.setSwing} only={s.lockSwing} />
      {!meter ? <p className="walk-big">Point at your target, then tap HIT. That's it.</p> : <><SwingDemo diff={s.diff} />
        <Steps of={[["Tap HIT.", "Your swing starts."], ["Tap at the white line.", "This sets how far the ball goes."], ["Tap in the yellow.", "This hits it clean."]]} />
        {look === "circle" && <EndPick />}<p>Miss the yellow? Too early goes right. Too late goes left.</p><Sw f={s.face}>Show me what my club did after each swing</Sw>
        <Why q="Why three taps?"><p>A real swing has three parts too. You swing back, you stop at the top, and you hit the ball. The farther back you go, the farther the ball goes.</p><p>The club turns on its way down. Hit the ball too soon or too late and the club points the wrong way, so the ball goes sideways. Left and right here are for a right-handed golfer.</p>
          {look === "circle" && <p>On full shots the circle works like a clock, with the ball at 6:00. Swing back to {clockOf(armAt(.5))} for about half power, {clockOf(armAt(.75))} for about 75%, and 12:00 for full power. Golf teachers use this trick with real players. Putts go by feet instead.</p>}</Why></>}</>],
    ...(meter ? [["Your speed", <><p>How fast should your swing move? Tap one and watch.</p><SwingDemo diff={s.diff} /><div onClick={() => again((n) => n + 1)}><TempoPick simple /></div><p>New to this? Stay on <b>My level</b>.</p>
      <Why q="Why these speeds?"><p>They come from real pros. Some swing fast and some swing slow, but most take about 3 times as long going back as coming down. Every speed here does the same.</p><p>Putts and short shots are a little different: 2 times as long going back.</p></Why></>] as [string, ReactNode]] : []),
    ["Aim", <>{pic("aim", "The aim circle with a line to it")}
      <Steps of={[["Drag the circle.", "Put it where you want the ball to land."], ["Tap + or −.", "More power or less. Over 100% goes farther, but it's harder to hit well."], ["Tap the gold Shot tab.", "Pick how the ball flies:"]]} />
      <div className="walk-shots">{[["Straight", "No curve"], ["Draw", "Curves left"], ["Fade", "Curves right"], ["Punch", "Stays low"], ["High", "Goes high, stops fast"], ["Power", "Goes farther"]].map(([k, l]) => <span key={k}><ShotArt k={k} size={30} /><b>{k}</b><small>{l}</small></span>)}</div></>],
    ["Wind", <>{pic("wind", "The yardage card and the wind dial")}
      <p className="walk-big">The arrow shows where the wind pushes your ball.</p><p>See the number after <b>"plays"</b>? Trust that one. It already counts the wind and the hills.</p><p>Not sure what to do? Tap the blue cap. That's your caddie, your helper on the course.</p><Sw f={s.advice}>Let my caddie learn how I usually miss</Sw>
      <h4>Weather</h4><Seg label="Weather" v={s.weather} set={s.setWeather} off={s.lockWeather} of={[["simulated", "Made up"], ["live", "Live"], ["calm", "No wind"]]} /></>],
    ["Putting", <>{pic("putt", "A putt lined up on the green")}
      <p>You're close to the hole now, so you roll the ball instead of hitting it in the air.</p><Steps of={[["Drag your coin.", "The ball starts out toward it."], ["Slide the bar.", "Up is harder, down is softer."], ["Watch the little marks.", "They move downhill, and your ball will curve that way. Orange is steeper than yellow."]]} />
      <p className="walk-big">Green line? It's going in!</p><p>On Pro and Tour the line is hidden, but you get 3 peeks each round.</p>
      <h4>Hill marks</h4><Seg label="Hill marks" v={s.read} set={s.setRead} of={[["flow", "Moving"], ["contours", "Lines"], ["off", "Off"]]} /><Sw f={s.gimme}>Putts inside 3 feet count as in</Sw></>],
    ["Camera and sound", <>{pic("look", "The hole from above")}
      <p>Pinch with two fingers to zoom. Drag with two fingers to look around.</p><p>Turn off anything you don't like:</p>
      <Sw f={s.tv}>TV camera: moves in on long shots</Sw><Sw f={s.fly}>Fly over each hole before I play it</Sw><Sw f={s.calls}>Announcer</Sw><Sw f={s.sound}>Sound</Sw><Sw f={s.crowd}>Crowd cheers</Sw><Sw f={s.buzz}>Phone buzzes{s.buzz.off ? " (not on this phone)" : ""}</Sw></>],
    ["Your look", <><Looks /><p className="walk-where">Change your mind? Tap the <b>gear</b> any time. All of this is in there, and you can watch these tips again too.</p></>],
    ...(guest ? [["Save your golfer", <section className="walk-join"><b>Want to keep your scores?</b><p>Make a free account. You just need a name and a PIN. Then your golfer and scores show up on any phone.</p><p>You can play without one, but you'll see these tips again next time.</p><button type="button" className="primary" onClick={account}>Create an account or sign in</button></section>] as [string, ReactNode]] : [])];
  const now = Math.min(at, pages.length - 1), [title, body] = pages[now], end = now === pages.length - 1;
  return <div className="walk" role="dialog" aria-modal="true" aria-label="How to play"><header><div><h2>{title}</h2><div className="walk-dots" role="img" aria-label={`Page ${now + 1} of ${pages.length}`}>{pages.map(([t], i) => <i key={t} className={i === now ? "on" : i < now ? "was" : ""} />)}</div></div><button type="button" onClick={done}>{replay ? "Close" : "Skip"}</button></header>
    <div className="walk-in" ref={top}>{body}</div>
    <footer>{now > 0 && <button type="button" onClick={() => setAt(now - 1)}>Back</button>}<button type="button" className="primary" onClick={() => end ? done() : setAt(now + 1)}>{end ? replay ? "Done" : guest ? "Play as a guest" : "Start playing" : "Next"}</button></footer></div>;
}
