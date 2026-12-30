// How to play, with the switches for each part right where it's explained. Once for someone with an account; every visit for a guest.
import { useEffect, useRef, useState, type ReactNode } from "react";
import { SwingPick } from "./Pickers";
import type { PuttReadMode } from "./MapCanvas";

const SEEN = "newport-walk-seen", VISIT = "newport-walk-visit";
export function wantsWalk(signedIn: boolean, played: boolean): boolean {
  try { if (navigator.webdriver && localStorage.getItem("newport-walk-test") !== "1") return false; return signedIn ? !played && !localStorage.getItem(SEEN) : !sessionStorage.getItem(VISIT); } catch { return false; }
}
export function walkSeen(): void { try { localStorage.setItem(SEEN, "1"); sessionStorage.setItem(VISIT, "1"); } catch { /* nothing to remember it with */ } }
type Flip = { on: boolean; set: (on: boolean) => void; off?: boolean };
export interface WalkSet { swing: "Tap" | "Meter"; setSwing: (m: "Tap" | "Meter") => void; lockSwing: boolean; face: Flip; advice: Flip; weather: "simulated" | "live" | "calm"; setWeather: (w: "simulated" | "live" | "calm") => void; lockWeather: boolean; read: PuttReadMode; setRead: (r: PuttReadMode) => void; gimme: Flip; fly: Flip; calls: Flip; sound: Flip; buzz: Flip; crowd: Flip; }
const Sw = ({ f, children }: { f: Flip; children: ReactNode }) => <label className="toggle"><input type="checkbox" checked={f.on} disabled={f.off} onChange={(e) => f.set(e.target.checked)} /> {children}</label>;
const Seg = <T extends string>({ v, set, of, label, off }: { v: T; set: (v: T) => void; of: readonly (readonly [T, string])[]; label: string; off?: boolean }) => <div className="seg" role="group" aria-label={label}>{of.map(([k, l]) => <button key={k} type="button" className={k === v ? "on" : ""} disabled={off} onClick={() => set(k)}>{l}</button>)}</div>;

export function Walkthrough({ s, guest, account, done, replay }: { s: WalkSet; guest: boolean; account: () => void; done: () => void; replay: boolean }) {
  const [at, setAt] = useState(0), top = useRef<HTMLDivElement>(null); useEffect(() => { top.current?.scrollTo(0, 0); }, [at]);
  const pic = (n: string, alt: string) => <img src={`./walk/${n}.webp`} alt={alt} />;
  const pages: [string, ReactNode][] = [
    ["Your swing", <>{pic("swing", "The swing meter, with the marker at the white line")}
      <p>Pick how you want to swing.</p>{s.lockSwing && <p className="small">This mode always uses the swing meter.</p>}<SwingPick value={s.swing} set={s.setSwing} only={s.lockSwing} />
      {s.swing === "Meter" ? <><p><b>1.</b> Tap HIT to start. <b>2.</b> Tap at the white line for power. <b>3.</b> Tap in the yellow to strike it.</p><p>Tap 3 early and the clubface is still open, so the ball goes right. Late, and it has closed, so it goes left. That's for a right-handed golfer.</p><Sw f={s.face}>Show the clubface after each swing</Sw></> : <p>Aim, set your power and tap HIT once. The game makes the swing for you.</p>}</>],
    ["Aim and power", <>{pic("aim", "The aim circle with a yellow line to it")}
      <p>Drag the circle to where you want the ball. The shaded area around it is where most shots land.</p><p>Use <b>−</b> and <b>+</b> for power. Past 100% the line turns yellow, then red. The ball goes farther, but the swing gets harder and misses get bigger.</p><p>Tap your club to change it. Tap the shot button to hit a draw, a fade, a low punch or a high one.</p></>],
    ["Wind and hills", <>{pic("wind", "The yardage card and the wind dial")}
      <p>The arrow shows which way the wind pushes your ball. "Plays" is the real distance once wind and hills are added in, so trust that number.</p><p>Tap the cap to ask your caddie.</p><Sw f={s.advice}>Caddie adjusts for my usual miss</Sw>
      <h4>Weather</h4><Seg label="Weather" v={s.weather} set={s.setWeather} off={s.lockWeather} of={[["simulated", "Simulated"], ["live", "Live"], ["calm", "Calm"]]} /></>],
    ["Putting", <>{pic("putt", "A putt locked in, with a green line into the hole")}
      <p>Drag your ball marker to choose the line. Slide the bar to choose how hard. The moving marks run downhill, and orange is steeper than yellow.</p><p>The line turns green when that putt drops. Pro and Tour hide the line and give you 3 putt previews a round instead.</p>
      <h4>Slope marks</h4><Seg label="Slope marks" v={s.read} set={s.setRead} of={[["flow", "Moving"], ["contours", "Lines"], ["off", "Off"]]} /><Sw f={s.gimme}>Gimmes inside 3 feet</Sw></>],
    ["Look around", <>{pic("look", "The hole from above")}
      <p>Pinch with two fingers to zoom in or out. Drag with two fingers to move the map. On a green, the <b>2.5×</b> button gets you closer.</p><p>Tap <b>☰</b> for your scorecard, hole maps and settings.</p>
      <Sw f={s.fly}>Play each hole's flyover</Sw><Sw f={s.calls}>Commentary</Sw><Sw f={s.sound}>Sound</Sw><Sw f={s.crowd}>Crowd on big shots</Sw><Sw f={s.buzz}>Vibration{s.buzz.off ? " (not on this phone)" : ""}</Sw></>],
    [guest ? "Save your golfer" : "Make it yours", <>
      <p>Everything here is in <b>Options</b>, along with your tees, level, ball marker, shot tracer and colors. You can play this walkthrough again from there too.</p>
      {guest && <section className="walk-join"><b>Make a free account</b><p>All it takes is a name and a PIN. It keeps your golfer, rounds and stats on any phone. Until you sign in, this walkthrough plays each time you visit.</p><button type="button" className="primary" onClick={account}>Create an account or sign in</button></section>}</>]];
  const [title, body] = pages[at], end = at === pages.length - 1;
  return <div className="walk" role="dialog" aria-modal="true" aria-label="How to play"><header><div><small>{at + 1} of {pages.length}</small><h2>{title}</h2></div><button type="button" onClick={done}>{replay ? "Close" : "Skip"}</button></header>
    <div className="walk-in" ref={top}>{body}</div>
    <footer>{at > 0 && <button type="button" onClick={() => setAt(at - 1)}>Back</button>}<button type="button" className="primary" onClick={() => end ? done() : setAt(at + 1)}>{end ? replay ? "Done" : guest ? "Play as a guest" : "Start playing" : "Next"}</button></footer></div>;
}
