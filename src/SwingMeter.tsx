// Classic 3-tap swing meter, timed to a real swing: tap 1 starts the backswing, tap 2 is the top, tap 3 on the yellow strip is impact.
import { useEffect, useRef, useState } from "react";
import { METER_TOL, MISS_START, headOf, PUTT_SCALE, strain, type HeadKind } from "./engine/engine";
import { backPos, downPos, HI, LO, tempo, tempoText, atTop, TOP, WINDOW, type Shot } from "./tempo";
import { playBeat } from "./audio";
import { NEEDLES, needleEdge, useNeedle } from "./needle";
import { meterLook, tempoPref, useMeterLook } from "./knows";
import MeterCircle, { armAt, clockOf, type Dial } from "./MeterCircle";
import { tapLag } from "./timing";
import { myDriver, myPutter } from "./heads";
import { HEADS, socket, WoodHead } from "./woods";

const pct = (p: number) => ((p - LO) / (HI - LO)) * 100;
const REST = 0.9; // pause between practice swings, seconds
const calm = () => typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function SwingMeter({ taps, tapAt, diff, target, shot, feet, sound, steps, coach, onSkip, onDone }: {
  taps: number; tapAt: { current: number }; diff: string; target: number; shot: Shot; /** How long the putt is. */ feet?: number; sound: boolean; /** Say what each tap does: only until the player knows it. */ steps: boolean; /** A first swing: slow, with a pointer at the spot to tap. */ coach?: boolean; onSkip?: () => void; onDone: (pPos: number, acc: number, tempo: string, aimed: number, dial: Dial) => void;
}) {
  const m = useRef({ phase: 0, t0: 0, t1: 0, pPos: 0, beat: 0 });
  const [, force] = useState(0);
  const look = useMeterLook(), nd = useNeedle();
  const slow = coach ? 2 : 1, beatOf = tempo(diff, shot, tempoPref()), back = beatOf.back * slow, down = beatOf.down * slow, win = slow * (WINDOW[diff] ?? 0.042) / (shot === "putt" ? 1 : strain(Math.round(Math.max(target, m.current.pPos) * 100))), tol = METER_TOL[diff] ?? 0.03;
  const tgt = shot === "putt" ? PUTT_SCALE : target;
  const band = shot === "putt" ? 0 : tgt * (TOP[diff] ?? 0.018); // the sweet spot at the top
  const live = useRef({ onDone, back, down, tgt, win, tol, sound }); live.current = { onDone, back, down, tgt, win, tol, sound };
  const born = useRef(performance.now());
  const beat = (n: number) => { if (live.current.sound) playBeat(n); };
  const finish = (acc: number, at: number) => { const m1 = Math.max(0, at - m.current.t1), p = m.current.pPos, read = tempoText((m.current.t1 - m.current.t0) / 1000, Math.max(0, (at - m.current.t1) / 1000), { back: live.current.back, down: live.current.down, ratio: 0 }); m.current = { phase: 0, t0: 0, t1: 0, pPos: 0, beat: 0 }; born.current = performance.now(); const L = live.current, t = m1 / 1000; live.current.onDone(shot === "putt" ? p : atTop(p, L.tgt, diff), acc, read, L.tgt, { a: downPos(L.down + L.win, L.down, p), b: downPos(Math.max(0, L.down - L.win), L.down, p), target: L.tgt, band, top: p, pos: downPos(t, L.down, p), ...(shot === "putt" ? { putt: feet ?? 20, scale: PUTT_SCALE } : {}) }); };

  const last = useRef(taps);
  useEffect(() => {
    if (taps === last.current) return; last.current = taps;
    const clock = performance.now(), late = clock - tapAt.current, raw = late > 0 && late < 1000 ? tapAt.current : clock; // the moment of the touch, not of this redraw
    const s = m.current, L = live.current, now = raw - (s.phase ? tapLag() : 0); // what this phone shows late comes off the two taps that are aimed
    if (s.phase === 1 && now - s.t0 < 150 || s.phase === 2 && now - s.t1 < 90) return; // a bounced finger, not a swing
    if (s.phase === 0) { m.current = { phase: 1, t0: now, t1: 0, pPos: 0, beat: 0 }; beat(0); }
    else if (s.phase === 1) { s.pPos = backPos((now - s.t0) / 1000, L.back, L.tgt); s.phase = 2; s.t1 = now; if (!s.beat) beat(1); s.beat = 1; }
    else if (s.phase === 2) finish(Math.max(LO, (L.down - (now - s.t1) / 1000) / L.win * L.tol), now); // seconds early (+) or late (-), in meter units
    force((n) => n + 1);
  }, [taps]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    let raf = 0, was = performance.now(), waited = false;
    const tick = () => {
      const s = m.current, L = live.current, now = performance.now(), froze = now - was > 100 && !waited; was = now; waited = froze; // after a freeze, a tap may still be waiting its turn
      if (froze) { raf = requestAnimationFrame(tick); return; }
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
  // the coach's words, and the spot on the bar they point at
  const at = s.phase === 2 ? 0 : tgt, near = s.phase === 1 ? pos >= tgt - .07 : s.phase === 2 && pos <= b, spot = pct(at);
  if (look === "circle") return <div className={"meter meter-circle" + (coach ? " coached" : "") + (coach && near ? " tap-now" : "") + (s.phase ? " swinging-now" : " resting") + (steps ? " taught" : "")} aria-live="polite">
    {coach && <div className="coach">{s.phase === 0 ? <p>First swing? Tap HIT<button type="button" onClick={onSkip}>Skip</button></p> : <p>{near ? "Tap now!" : s.phase === 1 ? "Wait for the white line…" : "Wait for the yellow…"}</p>}</div>}
    <MeterCircle {...(shot === "putt" ? { putt: feet ?? 20, scale: PUTT_SCALE } : {})} a={a} b={b} band={band} target={tgt} top={s.phase === 2 ? s.pPos : undefined} pos={s.phase ? pos : undefined} ghost={ghost} />
    {steps && !coach && s.phase > 0 && <p className="meter-say"><b>{s.phase + 1}</b>{s.phase === 1 ? shot === "putt" ? hint : `Stop at ${clockOf(armAt(tgt))}, the white line` : hint}</p>}
  </div>;
  return (
    <div className={"meter" + (coach ? " coached" : "") + (coach && near ? " tap-now" : "") + (s.phase ? "" : " resting")} aria-live="polite">
      {coach && <div className="coach">{s.phase === 0 ? <p>First swing? Tap HIT<button type="button" onClick={onSkip}>Skip</button></p>
        : <><p className={spot > 50 ? "far" : ""}>{near ? "Tap now!" : s.phase === 1 ? "Wait for the white line…" : "Wait for the yellow…"}</p><i style={{ left: `calc(12px + (100% - 24px) * ${spot / 100})` }} /></>}</div>}
      {!calm() && <div className="practice" aria-hidden="true"><small>Practice</small><div className="practice-line">{ghost !== null && <i style={{ left: Math.max(0, Math.min(1, ghost / Math.max(.05, tgt))) * 100 + "%" }} />}</div></div>}
      <div className="meter-bar">
        <div className="mz" style={{ left: pct(LO) + "%", width: pct(0) - pct(LO) + "%", background: "rgba(255,255,255,.18)" }} />
        <div className="mz" style={{ left: pct(0) + "%", width: pct(1) - pct(0) + "%", background: "rgba(120,200,120,.55)" }} />
        <div className="mz" style={{ left: pct(1) + "%", width: pct(1.1) - pct(1) + "%", background: "rgba(255,170,40,.85)" }} />
        <div className="mz" style={{ left: pct(1.1) + "%", width: pct(HI) - pct(1.1) + "%", background: "rgba(235,50,45,.9)" }} />
        <div className="mz acc" style={{ left: pct(a) + "%", width: Math.max(0.6, pct(b) - pct(a)) + "%" }} />
        <div className="mk imp" style={{ left: pct(0) + "%" }} />
        {band > 0 && <div className="mz top" style={{ left: pct(tgt - band) + "%", width: pct(tgt + band) - pct(tgt - band) + "%" }} />}
        <div className="mk tgt" style={{ left: pct(tgt) + "%" }} />
        {s.phase === 2 && <div className="mk set" style={{ left: pct(s.pPos) + "%" }} />}
        {s.phase > 0 && <div className="mk pos" style={{ left: pct(pos) + "%", background: NEEDLES[nd][1], boxShadow: `0 0 0 1.500px ${needleEdge(nd)}` }} />}
      </div>
      {steps && <p className="meter-say"><b>{s.phase + 1}</b>{hint}</p>}
    </div>
  );
}

export interface Read { /** Where the power stopped, against where it was aimed (1 is right on). */ power: number; /** Early (+) or late (-), where 1 is the edge of the yellow. */ off: number; tempo: string; putt: boolean; /** The club that was hit, by id. */ club?: string; /** The circle, as it was at the last tap. */ dial?: Dial; }
/** The club head looking down at the ball, right-handed: the face is the colored edge, the shaft comes in at the heel. */
function Head({ kind, col }: { kind: HeadKind; col: string }) {
  const steel = { fill: "#c3cbc7", stroke: "#eef2ef", strokeWidth: 1.6 }, face = (x1: number, x2: number, y = 77) => <path d={`M${x1} ${y}H${x2}`} stroke={col} strokeWidth="4" strokeLinecap="round" />;
  const groove = (y: number, a: number, b: number) => <path key={y} d={`M${a} ${y}H${b}`} stroke="#5d6863" strokeWidth="1.3" />;
  return <g data-head={kind}>{kind === "driver" ? myDriver().art(col)
    : kind === "wood" ? <WoodHead c={HEADS.fairway} col={col} /> : kind === "hybrid" ? <WoodHead c={HEADS.hybrid} col={col} />
    : kind === "iron" ? <><path d="M38 76H78Q83 77 83 83L82 87H40L36 82Z" {...steel} />{[80, 83.5].map((y) => groove(y, 46, 76))}{face(40, 79)}</>
    : kind === "wedge" ? <><path d="M38 76H74Q86 78 87 89Q86 97 78 97L41 88L36 82Z" {...steel} />{[80, 83.5, 87].map((y) => groove(y, 47, 78))}{face(40, 77)}</>
    : myPutter().art(col)}</g>;
}
export const verdict = (off: number): string => { const a = Math.abs(off); return a <= .5 ? "Perfect strike" : a <= 1 ? "Good strike" : off > 0 ? `${a <= 2 ? "A little early" : "Way early"}. Goes right` : `${a <= 2 ? "A little late" : "Way late"}. Goes left`; };
// Impact from above, for a right-hander. [heel x, how far the hands lead the ball, share of the start line set by the face, start line as a share of where it lands]
// The ball starts mostly where the face points, then curves the same way. Low loft curves most, so the driver bends far more than a wedge.
const IMPACT: Record<HeadKind, [number, number, number, number]> = { driver: [33, 0, .85, MISS_START.driver], wood: [socket(HEADS.fairway.w)[0], 2, .83, MISS_START.wood], hybrid: [socket(HEADS.hybrid.w)[0], 4, .8, MISS_START.hybrid], iron: [38, 7, .75, MISS_START.iron], wedge: [38, 6, .72, MISS_START.wedge], putter: [38, 2, .92, 1] };
function FaceView({ r, good }: { r: Read; good: boolean }) {
  // striking before the face has turned back (a late release) leaves it open; after, it has turned past square
  const kind = headOf(r.club, r.putt), [heel0, lead0, share, start] = IMPACT[kind], look = kind === "driver" ? myDriver() : kind === "putter" ? myPutter() : null, [heel, hosel] = look ? look.at : [heel0, 81], lead = look ? look.lead : lead0, deg = good ? 0 : Math.sign(r.off) * Math.min(16, 6 + Math.abs(r.off) * 3), col = good ? "#6dff5a" : "#ff9d8c", D = Math.PI / 180;
  const a = deg * share * D, b = Math.max(-42 * D, Math.min(42 * D, a / start)), mid = [60 + 27 * Math.sin(a), 60 - 27 * Math.cos(a)], end = [60 + 50 * Math.sin(b), 60 - 50 * Math.cos(b)], tip = Math.atan2(end[0] - mid[0], mid[1] - end[1]) / D;
  const hx = 60 + (heel - 60) * Math.cos(deg * D) - (hosel - 76) * Math.sin(deg * D), hy = 76 + (heel - 60) * Math.sin(deg * D) + (hosel - 76) * Math.cos(deg * D), hands = hy - lead - deg * .55; // late release: hands well ahead. Flipped: the head has passed them
  return <svg viewBox="0 0 120 122" aria-hidden="true"><path d="M60 62V6" stroke="#7d8a82" strokeWidth="2" strokeDasharray="4 4" /><path d={`M60 60Q${mid[0].toFixed(1)} ${mid[1].toFixed(1)} ${end[0].toFixed(1)} ${end[1].toFixed(1)}`} fill="none" stroke={col} strokeWidth="4" /><path d="M0-6L7 6H-7z" fill={col} transform={`translate(${end[0].toFixed(1)} ${end[1].toFixed(1)}) rotate(${tip.toFixed(1)})`} />
    <g transform={`rotate(${deg.toFixed(1)} 60 76)`}><Head kind={kind} col={col} /></g><path d={`M${hx.toFixed(1)} ${hy.toFixed(1)}L2 ${hands.toFixed(1)}`} stroke="#dfe5e1" strokeWidth={kind === "putter" ? 4.5 : 3.4} strokeLinecap="round" /><circle cx="60" cy="66" r="7.5" fill="#fff" stroke="#111" strokeWidth="1.5" /></svg>;
}
/** What the last tap did: the marker stays frozen on a close-up of the hitting zone while the ball flies. */
export function MeterResult({ r, face }: { r: Read; /** Show the clubface from above: open, square or closed. */ face?: boolean }) {
  const p = Math.round((r.power - 1) * 100), good = Math.abs(r.off) <= 1, x = 50 + Math.max(-1, Math.min(1, r.off / 2)) * 31, word = r.tempo.split(", ")[1] ?? "";
  if (r.dial && meterLook() === "circle" && !face) return <div className={"meter meter-circle meter-result mc-result" + (good ? " good" : "")} role="status"><MeterCircle {...r.dial} good={good} />
    <div><b>{verdict(r.off).split(". ")[0]}</b><small>{good ? "" : r.off > 0 ? "Goes right. " : "Goes left. "}{r.putt ? "Pace" : "Power"} {Math.abs(p) <= 2 ? "right on" : p < 0 ? `${-p}% short` : `${p}% too much`}</small></div></div>;
  if (face) return <div className={"meter meter-result mr-face" + (good ? " good" : "")} role="status"><FaceView r={r} good={good} />
    <div><b>{Math.abs(r.off) <= .5 ? "Perfect strike" : good ? "Good strike" : r.off > 0 ? "Tapped early" : "Tapped late"}</b><div className="mr-track" aria-hidden="true"><div className="mr-zone" /><div className="mr-line" /><div className="mr-hit" style={{ left: x + "%" }} /></div>
      <small>{good ? "Face square" : r.off > 0 ? "Late release, open" : "Hands flipped, closed"}</small></div></div>;
  return <div className={"meter meter-result" + (good ? " good" : "")} role="status"><b>{verdict(r.off)}</b>
    <div className="mr-track" aria-hidden="true"><span>Left</span><span>Right</span><div className="mr-zone" /><div className="mr-line" /><div className="mr-hit" style={{ left: x + "%" }} /></div>
    <small>{r.putt ? "Pace" : "Power"} {Math.abs(p) <= 2 ? "right on" : p < 0 ? `${-p}% short` : `${p}% too much`}{word && word !== "on tempo" && (Math.abs(p) <= 2 || p < 0 && word === "quick going back" || p > 0 && word === "slow going back") /* the reason it was short or long */ && <span className="mr-tempo">, {word}</span>}</small></div>;
}
