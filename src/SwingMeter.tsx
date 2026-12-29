// Classic 3-tap swing meter, timed to a real swing: tap 1 starts the backswing, tap 2 is the top, tap 3 on the yellow strip is impact.
import { useEffect, useRef, useState } from "react";
import { METER_TOL, PUTT_SCALE, strain } from "./engine/engine";
import { backPos, downPos, HI, LO, tempo, tempoText, WINDOW, type Shot } from "./tempo";
import { playBeat } from "./audio";

const pct = (p: number) => ((p - LO) / (HI - LO)) * 100;
const REST = 0.9; // pause between practice swings, seconds
const calm = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function SwingMeter({ taps, tapAt, diff, target, shot, sound, steps, onDone }: {
  taps: number; tapAt: { current: number }; diff: string; target: number; shot: Shot; sound: boolean; /** Say what each tap does: only until the player knows it. */ steps: boolean; onDone: (pPos: number, acc: number, tempo: string, aimed: number) => void;
}) {
  const m = useRef({ phase: 0, t0: 0, t1: 0, pPos: 0, beat: 0 });
  const [, force] = useState(0);
  const { back, down } = tempo(diff, shot), win = (WINDOW[diff] ?? 0.042) / (shot === "putt" ? 1 : strain(Math.round(Math.max(target, m.current.pPos) * 100))), tol = METER_TOL[diff] ?? 0.03;
  const tgt = shot === "putt" ? PUTT_SCALE : target;
  const live = useRef({ onDone, back, down, tgt, win, tol, sound }); live.current = { onDone, back, down, tgt, win, tol, sound };
  const born = useRef(performance.now());
  const beat = (n: number) => { if (live.current.sound) playBeat(n); };
  const finish = (acc: number, at: number) => { const p = m.current.pPos, read = tempoText((m.current.t1 - m.current.t0) / 1000, Math.max(0, (at - m.current.t1) / 1000), { back: live.current.back, down: live.current.down, ratio: 0 }); m.current = { phase: 0, t0: 0, t1: 0, pPos: 0, beat: 0 }; born.current = performance.now(); live.current.onDone(p, acc, read, live.current.tgt); };

  const last = useRef(taps);
  useEffect(() => {
    if (taps === last.current) return; last.current = taps;
    const clock = performance.now(), late = clock - tapAt.current, now = late > 0 && late < 250 ? tapAt.current : clock; // the moment of the touch, not of this redraw
    const s = m.current, L = live.current;
    if (s.phase === 1 && now - s.t0 < 150 || s.phase === 2 && now - s.t1 < 60) return; // a bounced finger, not a swing
    if (s.phase === 0) { m.current = { phase: 1, t0: now, t1: 0, pPos: 0, beat: 0 }; beat(0); }
    else if (s.phase === 1) { s.pPos = backPos((now - s.t0) / 1000, L.back, L.tgt); s.phase = 2; s.t1 = now; if (!s.beat) beat(1); s.beat = 1; }
    else if (s.phase === 2) finish(Math.max(LO, (L.down - (now - s.t1) / 1000) / L.win * L.tol), now); // seconds early (+) or late (-), in meter units
    force((n) => n + 1);
  }, [taps]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const s = m.current, L = live.current, now = performance.now();
      if (s.phase === 1) {
        const t = (now - s.t0) / 1000;
        if (!s.beat && t >= L.back) { s.beat = 1; beat(1); }
        if (backPos(t, L.back, L.tgt) >= HI) { s.pPos = HI; s.phase = 2; s.t1 = now; }
      } else if (s.phase === 2) {
        const t = (now - s.t1) / 1000;
        if (s.beat < 2 && t >= L.down) { s.beat = 2; beat(2); }
        if ((L.down - t) / L.win * L.tol < LO) finish(LO, now);
      }
      force((n) => n + 1); raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick); return () => cancelAnimationFrame(raf);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const s = m.current, now = performance.now(), t = (now - (s.phase === 2 ? s.t1 : s.t0)) / 1000;
  const top = s.phase === 2 ? s.pPos : tgt;
  const pos = s.phase === 1 ? backPos(t, back, tgt) : s.phase === 2 ? downPos(t, down, s.pPos) : 0;
  // Waiting to swing: a yellow dot keeps making the ideal swing on its own thin track above the bar, so it can't be mistaken for the real marker.
  const g = ((now - born.current) / 1000) % (back + down + 0.35 + REST), ghost = s.phase || calm() ? null : g < back ? backPos(g, back, tgt) : g < back + down + 0.35 ? downPos(g - back, down, tgt) : null;
  const a = downPos(down + win, down, top), b = downPos(Math.max(0, down - win), down, top);
  const hint = ["Tap HIT to start", "Stop at the white line", "Tap in the yellow"][s.phase];
  return (
    <div className={"meter" + (s.phase ? "" : " resting")} aria-live="polite">
      {!calm() && <div className="practice" aria-hidden="true"><small>Practice</small><div className="practice-line">{ghost !== null && <i style={{ left: Math.max(0, Math.min(1, ghost / Math.max(.05, tgt))) * 100 + "%" }} />}</div></div>}
      <div className="meter-bar">
        <div className="mz" style={{ left: pct(LO) + "%", width: pct(0) - pct(LO) + "%", background: "rgba(255,255,255,.18)" }} />
        <div className="mz" style={{ left: pct(0) + "%", width: pct(1) - pct(0) + "%", background: "rgba(120,200,120,.55)" }} />
        <div className="mz" style={{ left: pct(1) + "%", width: pct(1.1) - pct(1) + "%", background: "rgba(255,170,40,.85)" }} />
        <div className="mz" style={{ left: pct(1.1) + "%", width: pct(HI) - pct(1.1) + "%", background: "rgba(235,50,45,.9)" }} />
        <div className="mz acc" style={{ left: pct(a) + "%", width: Math.max(0.6, pct(b) - pct(a)) + "%" }} />
        <div className="mk imp" style={{ left: pct(0) + "%" }} />
        <div className="mk tgt" style={{ left: pct(tgt) + "%" }} />
        {s.phase === 2 && <div className="mk set" style={{ left: pct(s.pPos) + "%" }} />}
        {s.phase > 0 && <div className="mk pos" style={{ left: pct(pos) + "%" }} />}
      </div>
      {steps && <p className="meter-say"><b>{s.phase + 1}</b>{hint}</p>}
    </div>
  );
}

export interface Read { /** Where the power stopped, against where it was aimed (1 is right on). */ power: number; /** Early (+) or late (-), where 1 is the edge of the yellow. */ off: number; tempo: string; putt: boolean; }
export const verdict = (off: number): string => { const a = Math.abs(off); return a <= .5 ? "Perfect strike" : a <= 1 ? "Good strike" : off > 0 ? `${a <= 2 ? "A little early" : "Way early"}. Goes right` : `${a <= 2 ? "A little late" : "Way late"}. Goes left`; };
/** What the last tap did: the marker stays frozen on a close-up of the hitting zone while the ball flies. */
export function MeterResult({ r }: { r: Read }) {
  const p = Math.round((r.power - 1) * 100), good = Math.abs(r.off) <= 1, x = 50 + Math.max(-1, Math.min(1, r.off / 2)) * 31, word = r.tempo.split(", ")[1] ?? "";
  return <div className={"meter meter-result" + (good ? " good" : "")} role="status"><b>{verdict(r.off)}</b>
    <div className="mr-track" aria-hidden="true"><span>Left</span><span>Right</span><div className="mr-zone" /><div className="mr-line" /><div className="mr-hit" style={{ left: x + "%" }} /></div>
    <small>{r.putt ? "Pace" : "Power"} {Math.abs(p) <= 2 ? "right on" : p < 0 ? `${-p}% short` : `${p}% too much`}{word && word !== "on tempo" && <span className="mr-tempo">, {word}</span>}</small></div>;
}
