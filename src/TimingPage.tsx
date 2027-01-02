// The tap timing check: tap each time the marker reaches the line. It takes about 12 seconds.
import { useEffect, useRef, useState } from "react";
import { keepLag, readTaps, tapLag, TRIES, type Check } from "./timing";

const PASS = 1250, GAP = 250, LINE = .7; // one trip across in ms, the rest between trips, and where the line is
const words = (ms: number) => { const h = Math.max(1, Math.round(Math.abs(ms) / 10)); return `${h === 1 ? "one hundredth" : `${["", "", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"][h]} hundredths`} of a second`; };
export default function TimingPage({ done }: { done: () => void }) {
  const [on, setOn] = useState(false), [got, setGot] = useState(0), [end, setEnd] = useState<Check | null>(null), [now, setNow] = useState(tapLag), late = useRef<number[]>([]), t0 = useRef(0), hit = useRef(-1), dot = useRef<HTMLElement>(null), [flash, setFlash] = useState(0);
  useEffect(() => { if (!on) return; let raf = 0; t0.current = performance.now() + 500;
    const tick = (t: number) => { const k = (t - t0.current) % (PASS + GAP), x = t < t0.current ? 0 : Math.min(1, k / PASS); if (dot.current) { dot.current.style.transform = `translateX(${x * 100}%)`; } raf = requestAnimationFrame(tick); }; raf = requestAnimationFrame(tick); return () => cancelAnimationFrame(raf); }, [on]);
  const tap = (stamp: number) => { if (!on) { late.current = []; hit.current = -1; setGot(0); setEnd(null); setOn(true); return; }
    const clock = performance.now(), at = stamp > 0 && clock - stamp >= 0 && clock - stamp < 1000 ? stamp : clock, t = at - t0.current, n = Math.round((t - LINE * PASS) / (PASS + GAP)), off = t - LINE * PASS - n * (PASS + GAP); if (t < 0 || n <= hit.current || n < 0) return; // one tap a trip
    hit.current = n; late.current.push(off); setGot(late.current.length); setFlash((f) => f + 1); if (late.current.length >= TRIES) { setOn(false); setEnd(readTaps(late.current)); } };
  const say = !end ? "" : !end.steady ? "Those taps were too spread out to measure. Try again, and tap right as the marker touches the line." : end.lag > 0 ? `Your phone shows the meter about ${words(end.lag)} late. The meter can allow for that.` : end.lag < 0 ? `You tap about ${words(end.lag)} early on this phone. The meter can allow for that.` : "Your phone and your timing already match. There's nothing to change.";
  return <div className="timing"><p>{end ? say : on ? "Tap when the marker touches the white line." : "Some phones show things a tiny bit late, so a good tap can count as a late one. This measures it. It takes about 12 seconds."}</p>
    <div className="tm-bar" aria-hidden="true"><div className="tm-run"><i ref={dot} /></div><u style={{ left: LINE * 100 + "%" }} key={flash} className={flash ? "pop" : ""} /></div>
    {!end && <div className="tm-dots" role="img" aria-label={`${got} of ${TRIES} taps`}>{Array.from({ length: TRIES }, (_, i) => <i key={i} className={i < got ? "on" : ""} />)}</div>}
    {end ? <>{end.steady && end.lag !== now && <button type="button" className="primary" onClick={() => { keepLag(end.lag); setNow(end.lag); done(); }}>{end.lag ? "Use this" : "Turn off the old setting"}</button>}<button type="button" className={end.steady && end.lag === now ? "primary" : ""} onClick={() => end.steady && end.lag === now ? done() : setEnd(null)}>{end.steady && end.lag === now ? "Done" : "Try again"}</button></>
      : <button type="button" className="primary tm-tap" onPointerDown={(e) => tap(e.timeStamp)} onClick={(e) => { if (e.detail === 0) tap(0); }}>{on ? "Tap" : "Start"}</button>}
    {!on && !end && now !== 0 && <button type="button" className="tm-off" onClick={() => { keepLag(0); setNow(0); }}>Turn off, the meter is allowing for {words(now)}</button>}</div>;
}
