// Classic 3-tap swing meter: tap 1 starts the backswing, tap 2 sets power, tap 3 on the yellow strip sets accuracy.
import { useEffect, useRef, useState } from "react";
import { METER_T, METER_TOL, PUTT_SCALE } from "./engine/engine";

const LO = -0.25, HI = 1.1;
const pct = (p: number) => ((p - LO) / (HI - LO)) * 100;

export default function SwingMeter({ taps, diff, target, putt, onDone }: {
  taps: number; diff: string; target: number; putt: boolean; onDone: (pPos: number, acc: number) => void;
}) {
  const m = useRef({ phase: 0, t0: 0, t1: 0, pPos: 0 });
  const [, force] = useState(0);
  const T = METER_T[diff] ?? 1; const tol = METER_TOL[diff] ?? 0.03;
  const done = useRef(onDone); done.current = onDone;

  const last = useRef(taps);
  useEffect(() => {
    if (taps === last.current) return; last.current = taps;
    const now = performance.now(); const s = m.current;
    if (s.phase === 0) m.current = { phase: 1, t0: now, t1: 0, pPos: 0 };
    else if (s.phase === 1) { s.pPos = Math.min(HI, (now - s.t0) / 1000 / T); s.phase = 2; s.t1 = now; }
    else if (s.phase === 2) { const acc = s.pPos - (now - s.t1) / 1000 / T; m.current = { phase: 0, t0: 0, t1: 0, pPos: 0 }; done.current(s.pPos, acc); }
    force((n) => n + 1);
  }, [taps]);

  useEffect(() => {
    let raf = 0;
    const tick = () => {
      const s = m.current; const now = performance.now();
      if (s.phase === 1 && (now - s.t0) / 1000 / T >= HI) { s.pPos = HI; s.phase = 2; s.t1 = now; }
      if (s.phase === 2 && s.pPos - (now - s.t1) / 1000 / T < LO) { const p = s.pPos; m.current = { phase: 0, t0: 0, t1: 0, pPos: 0 }; done.current(p, LO); }
      force((n) => n + 1); raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick); return () => cancelAnimationFrame(raf);
  }, [T]);

  const s = m.current; const now = performance.now();
  const pos = s.phase === 1 ? (now - s.t0) / 1000 / T : s.phase === 2 ? s.pPos - (now - s.t1) / 1000 / T : 0;
  const tgt = putt ? PUTT_SCALE : target;
  const hint = s.phase === 0 ? "Tap HIT to start your swing" : s.phase === 1 ? "Tap at the white line for power" : "Tap on the yellow strip!";
  return (
    <div className="meter" aria-live="polite">
      <div className="meter-bar">
        <div className="mz" style={{ left: pct(LO) + "%", width: pct(0) - pct(LO) + "%", background: "rgba(255,255,255,.18)" }} />
        <div className="mz" style={{ left: pct(0) + "%", width: pct(1) - pct(0) + "%", background: "rgba(120,200,120,.55)" }} />
        <div className="mz" style={{ left: pct(1) + "%", width: pct(HI) - pct(1) + "%", background: "rgba(235,70,60,.8)" }} />
        <div className="mz acc" style={{ left: pct(-tol) + "%", width: Math.max(0.6, pct(tol) - pct(-tol)) + "%" }} />
        <div className="mk tgt" style={{ left: pct(tgt) + "%" }} />
        {s.phase === 2 && <div className="mk set" style={{ left: pct(s.pPos) + "%" }} />}
        {s.phase > 0 && <div className="mk pos" style={{ left: pct(pos) + "%" }} />}
      </div>
      <small>{hint}</small>
    </div>
  );
}
